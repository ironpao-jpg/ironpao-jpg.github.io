// Rebuild the static pages from the shelf, editorial links and approved episode HTML.
// Run from the repository root. Only local files are produced.
'use strict'
const fs=require('fs'),assert=require('node:assert/strict'),sharp=require('sharp')
const gate=require('./_integrity.cjs')
const plan=gate.start()
const {books,routes,shelfHead,searchHead}=require('./_shelf.cjs')
const read=f=>fs.readFileSync(f,'utf8').replace(/\r/g,'')
const lines=f=>read(f).trim().split('\n').map(s=>s.split('|'))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const root='https://ironpao-jpg.github.io/', canonical=f=>root+f.replace(/index\.html$/,'')
const pad=n=>String(n).padStart(2,'0'), clean=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()
const teacher=require('./_teacher.cjs')
teacher.verifyFiles()
const {banner,pierStyle,pier,farewell,brand}=require('./_ferry.cjs')
const meta=lines('_stories.txt'),edges=lines('_links.txt'),story={},list=[],pages=new Map(),cards=[]
assert(new Set(books.map(b=>b[0])).size===books.length && new Set(books.map(b=>b[1])).size===books.length,'duplicate volume')
assert(meta.every(r=>r.length===3 && r.every(v=>v.trim()&&!/[<>]/.test(v))) && new Set(meta.map(r=>r[0])).size===meta.length,'story metadata')
const ferryLink='<a class="go ferry-next" href="play/">跟船夫聊聊 →</a>'
const edition=b=>b.dir==='time'&&b.total===14?'十三回＋番外篇':'全 '+b.total+' 回'
const feature=x=>x.id==='Y14'
for(const [letter,dir,name,short,cover,category,blurb,last,invite] of books){
  assert(/^[A-Z]$/.test(letter)&&/^[a-z0-9-]+$/.test(dir))
  const total=meta.filter(([k])=>k[0]===letter).length
  const b={letter,dir,name,short,cover,category,blurb,last,invite,total,items:[],file:dir+'/index.html'}
  assert(total>0 && fs.existsSync(dir+'/'+cover))
  list.push(b)
  for(let i=1;i<=total;i++){
    const id=letter+i,n=pad(i),file=total===1?b.file:dir+'/'+n+'.html'
    const [,tag,desc]=meta.find(row=>row[0]===id)
    const src=read(file),post=src.match(/<details open id="post">[\s\S]*?(?=<div class="turn")/)[0].trim()
    const title=clean(post.match(/<h2>(.*?)<\/h2>/)[1])
    const panels=gate.panels(src)
    const art=panels.map(p=>gate.attr(p.split('>')[0],'href'))
    const articleId=src.match(/<section [^>]*data-article-id="([^"]+)"/)?.[1]
    if(articleId)assert(/^[\w-]+$/.test(articleId))
    assert(art.length>0 && art.every(f=>/^[\w.-]+$/.test(f)&&fs.existsSync(dir+'/'+f)))
    const turn=src.match(/<div class="turn">[\s\S]*?<\/div>(?:<p class="credit">[\s\S]*?<\/p>)?/)[0]
    const mins=Math.max(1,Math.ceil(clean(post).length/380+panels.length*.18))
    const it=story[id]={id,n,i,b,file,title,tag,desc,panels,art,post,turn,mins,articleId,related:[]}
    b.items.push(it)
  }
}
assert.equal(meta.length,Object.keys(story).length)
for(const [q,desc,ids] of routes){
  const path=ids.split(' ')
  assert(q&&desc&&path.every(id=>story[id])&&new Set(path.map(id=>id[0])).size>=2&&new Set(path).size===path.length,q)
}
const seen=new Set()
for(const [pair,why,reverse=why,...extra] of edges){
  assert(!extra.length && /^[A-Z]\d+ [A-Z]\d+$/.test(pair) && [why,reverse].every(v=>v?.trim().length>0&&!/[<>]/.test(v)),pair)
  const [a,b]=pair.split(' '),key=[a,b].sort().join('-')
  assert(!seen.has(key)&&a[0]!==b[0]&&why?.length>14,pair)
  seen.add(key)
  story[a].related.push([story[b],why]); story[b].related.push([story[a],reverse])
}
for(const x of Object.values(story)) assert(x.related.length>=2,x.id)
const link=(url,label,cls='')=>`<a class="${cls}" href="${esc(url)}">${label}</a>`
const label=x=>x.b.short+(x.b.total>1?' · '+(feature(x)?'番外':x.n):'')
const artfile=b=>b.dir+'/'+b.cover
const social=(file,title,sub,art)=>{const out=file.replace('.html','-og.jpg');cards.push({out,title,sub,art});return out}
const shelfLink=(x,pre='')=>link(pre+x.file,`<small>${label(x)}</small><strong>${x.title}</strong>`,'story-link')
const selector=(name,note)=>`<div class="shelf-label"><h2>${name}</h2><span aria-hidden="true"></span><small>${note}</small></div>`
const footer=p=>`<footer><span>© IronyogAI　小鋼炮</span><a href="${p}library.html">我的書籤</a><a href="${p}classes.html">舒緩瑜珈</a><a href="#top">回到頂端 ↑</a></footer>`
function nav(p,file,reader){
  const home=file==='index.html'?'':p+'index.html'
  const menu=`<button class="menu" hidden aria-label="選單" aria-expanded="false" aria-controls="site-links"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 5h20M2 12h20M2 19h20"/></svg></button>
    <div id="site-links"><a href="${home}#books">故事書櫃</a><a href="${p}about.html"${file==="about.html"?' aria-current="page"':""}>認識老師</a><a href="${p}classes.html">一起練習</a></div>
    <a href="${p}library.html" class="saves" aria-label="我的書籤"><svg width="19" height="24" viewBox="0 0 20 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 2h14v19l-7-5-7 5z"/></svg></a>`
  return `<header><nav class="${reader?'reader-nav':'main-nav'}" aria-label="主導覽"><a class="brand" aria-label="IronyogAI 首頁" href="${home||'#top'}">${brand(p)}</a>${reader||menu}</nav><i id="progress"></i></header>`
}
function page(file,title,description,body,opt={}){
  const readerVersion='iy-1231c'
  const uiVersion=['index.html','explore.html','library.html'].includes(file)?'iy-shelf-0101a':readerVersion
  const p=file.includes('/')?'../':'', url=canonical(file), full=title+'｜IronyogAI'
  const time=file.startsWith('time/')
  let image=root+(time?opt.art:opt.image||social(file,opt.card||title,opt.sub||'瑜珈故事館',opt.art||'moonlake.svg'))
  if(file.startsWith('first-class/')) image+='?v=iy-shelf-0101a'
  else if(/\/(?:index|all)\.html$/.test(file)&&!time||file==='index.html') image+='?v='+readerVersion
  const schema={'@context':'https://schema.org','@type':opt.type||'WebPage',identifier:opt.articleId,headline:title,name:title,url,description,image,inLanguage:'zh-Hant-TW',author:{'@type':'Person',name:'林品翰',alternateName:'小鋼炮',url:root+(!file.includes('/')||file.endsWith('/index.html')&&opt.type==='CollectionPage'?'about.html':'#about')},isPartOf:{'@type':'WebSite',name:'IronyogAI 瑜珈故事館',url:root}}
  let head=`<!doctype html><html lang="zh-Hant-TW"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${file==="index.html"?teacher.redirect+"\n":""}<title>${esc(full)}</title><meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">${opt.hidden?'<meta name="robots" content="noindex,follow">':''}
<meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="${opt.type==='Article'?'article':'website'}"><meta property="og:locale" content="zh_TW">
<meta property="og:site_name" content="IronyogAI 瑜珈故事館"><meta property="og:url" content="${url}">
<meta property="og:image" content="${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(title)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${image}">
<script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>
<meta name="theme-color" content="#091e33"><link rel="icon" type="image/webp" href="${p}boatman.webp">
<link rel="stylesheet" href="${p}site.css?v=boat1"><link rel="stylesheet" href="${p}reading.css?v=${uiVersion}">
<script defer src="${p}reading.js?v=${uiVersion}"></script>${file==="index.html"?pierStyle+"\n"+shelfHead(list):file==="explore.html"?searchHead(list):file==="about.html"?teacher.head:""}</head>`
  if(time){
    const j={'@context':'https://schema.org','@type':opt.type,headline:title,description,url,inLanguage:'zh-Hant-TW',image,author:{'@type':'Person',name:'林品翰（小鋼炮）'}}
    const json=JSON.stringify(j,null,1).replace(/\n +"/g,(m,i,s)=>s[i-1]===','?' "':'"').replace(/\n *}/g,'}').replace(/</g,'\\u003c')
    const pick=name=>head.match(new RegExp('<meta (?:property|name)="'+name+'"[^>]*>'))[0]
    head=head.slice(0,head.indexOf('<title>'))+head.slice(head.indexOf('<title>'),head.indexOf('<meta property="og:title"')).replaceAll('\n','')+
      '<meta property="og:title" content="'+esc(title)+'">'+['og:description','og:type','og:url','og:image','og:image:alt','og:locale','og:site_name','twitter:card','twitter:image'].map(pick).join('')+
      '<script type="application/ld+json">'+json+'</script>'+head.slice(head.indexOf('<link rel="icon"')).replaceAll('\n','')
  }
  assert(!pages.has(file)); pages.set(file,{hidden:opt.hidden,description,html:head+`\n<body id="top" data-root="${p}">${nav(p,file,opt.nav)}\n${body}\n${file==='index.html'?farewell:footer(p)}<div id="note" role="status"></div></body></html>\n`})
}
const smallImg=f=>f.replace(/\.(webp|jpg)$/,'-sm.webp')
const variants=new Map()
function variantsFor(file,cover=false){
  if(/^(mat|first-class|time)\//.test(file))return ''
  const low=smallImg(file), w=cover&&!/^(gita|church)\//.test(file)?520:816
  if(!cover&&fs.statSync(file).size<220000)return ''
  if(!cover&&/^(wednesday|simple|triangle)\//.test(file)&&!fs.existsSync(low))return ''
  variants.set(file,[low,w])
  const local=cover?'':file.slice(file.indexOf('/')+1)
  return ` srcset="${cover?low:low.split('/')[1]} ${w}w, ${cover?file:local} ${file.startsWith('wednesday/')?1008:file.startsWith('simple/')?792:1080}w" sizes="${cover?'(max-width:720px) 88vw, 350px':'(max-width:680px) 100vw, 680px'}"`
}
function coverHTML(b){
  const over={W:'星期三晚上七點',T:'一招三角式，<br>一段江湖事。',S:'越練越簡單'}[b.letter]
  const f=artfile(b)
  if(b.dir==='time')return `<div class="art mat"><img src="${f}" width="900" height="1200" alt="${b.name}"></div>`
  return `<div class="art ${b.dir}"><img src="${f}"${variantsFor(f,true)} loading="lazy" width="810" height="1080" alt="${b.name}封面">${over?'<div>'+over+'</div>':''}</div>`
}
function bookcard(b){
  return `<a class="book" data-volume="${b.dir}" href="${b.file}">${coverHTML(b)}<div class="caption"><strong>${b.letter==='T'?b.category:b.short}</strong><span>${b.total===1?'單篇':edition(b)}</span><b>↗</b></div><p>${b.blurb}</p><div class="meter" hidden></div></a>`
}
const home=`<main class="gallery">
${banner}
<div class="home"><div id="continue" hidden></div>
<section id="books" aria-label="故事書櫃">${selector('故事書櫃',list.length+' 部作品　·　'+meta.length+' 篇')}
<div class="book-grid">${list.map(bookcard).join('\n')}
</div><aside class="pick" style="margin:42px auto 0;padding:8px 24px"><small>小鋼炮選讀</small><h2>老師說休息，誰還在出力？</h2><p>從下犬式的手掌，到三角式裡的磚，再看看躺下以後還在偷看的眼睛。</p><a href="explore.html#path8">讀這四篇　→</a></aside></section>
${pier}
${teacher.legacy}</div></main>`
page('index.html','瑜珈故事館','人生是一次渡河，我們竟在這麼小的一艘船上相遇。和林品翰（小鋼炮）一起讀瑜珈故事，從三角式、呼吸和師生對話，讀到《博伽梵歌》。',home,{sub:'一個瑜珈行者的 AI',type:'CollectionPage',art:'crossing.webp'})
// Manual catalog order is independent of the homepage bookshelf.
const catalogOrder=['F','Y','A','W','T','S','G','C']
const rank=b=>catalogOrder.includes(b.letter)?catalogOrder.indexOf(b.letter):catalogOrder.length
const catalog=[...list].sort((a,b)=>rank(a)-rank(b)).flatMap(b=>b.items)
const explore=`<main class="wide"><div class="lead"><small>主題閱讀</small><h1>今天，想從哪個問題開始？</h1><p>每條路線選了幾篇不同系列的故事。從感興趣的那一篇讀起就好。</p><a class="go quick-find" href="#index">已有想讀的題目？搜尋全部故事 ↓</a></div>
<div class="trails">${routes.map(([q,desc,ids],i)=>`<section id="path${i+1}"><div><small>選讀　${pad(i+1)}</small><h2>${q}</h2><p>${desc}</p></div><div class="stops">${ids.split(' ').map(id=>shelfLink(story[id])).join('')}</div></section>`).join('')}</div>
<section id="index">${selector('找一篇故事',meta.length+' 篇')}<label for="find">搜尋主題、篇名或故事摘要</label><input type="search" id="find" placeholder="例如　前彎、倒立、呼吸、師資班"><p id="count" role="status"></p><div class="catalog">${catalog.map(x=>`<details data-series="${x.b.dir}"><summary><small>${feature(x)?x.b.short+' · '+x.n:label(x)}　／　${x.tag}</small>${x.title}</summary><p>${x.desc}</p>${x.b.dir==='time'?`<a href="${x.file}" class="go">閱讀這篇 →</a>`:link(x.file,'閱讀這篇 →','go')}<h3>換個角度讀</h3>${x.related.map(([y,why])=>`<a href="${y.file}">${label(y)}　${y.title}<span>${why}</span></a>`).join('')}</details>`).join('')}</div></section></main>`
pages.set('about.html',{description:teacher.description,html:teacher.html})
page('explore.html','探索主題','想練倒立、剛開始教課，還是想讓心安靜一點？用問題找瑜珈漫畫，沿著課堂故事與經典之間的連結閱讀。',explore,{art:'triangle/cover.jpg',type:'CollectionPage'})

const {classes}=require('./_classes.cjs')
page('classes.html','Funspace 舒緩瑜珈｜每週二晚上 7:40','林品翰（小鋼炮）目前唯一的公開課在 Funspace，每週二晚上 7:40 練習舒緩瑜珈。報名、名額與費用請私訊 Funspace 的 Instagram @funspace202009。',classes(),{card:'Funspace 舒緩瑜珈',sub:'每週二晚上 7:40',art:'andy-lake.webp'})
const lib=`<main class="wide"><div class="lead"><small>這台裝置上的閱讀紀錄</small><h1>我的書籤</h1><p>書籤、摘句與閱讀紀錄只留在這個瀏覽器。清除網站資料後就會消失，換裝置也不會同步。</p></div>
<noscript>開啟 JavaScript 後才能使用這台裝置上的書籤。</noscript><div id="myShelf"></div>
<details class="audit"><summary>這台裝置的閱讀統計</summary><p>僅供自己回顧。讀到篇末、按下分享、課程與私訊連結都只計操作次數，無法得知是否真的分享或送出訊息。</p><div id="stats"></div><button id="export" hidden>下載本機統計 CSV</button></details></main>`
page('library.html','我的書籤','繼續上次的瑜珈故事，回看這台裝置收藏的篇章、摘句和閱讀紀錄。',lib,{hidden:true,art:'wednesday/cover.webp'})
const modal=`<dialog aria-label="放大閱讀"><button type="button" class="close" aria-label="關閉">×</button><img alt=""><div><button aria-label="上一張">←</button><span aria-live="polite"></span><button aria-label="下一張">→</button></div></dialog>`
const tools=`<div class="reading-tools" hidden><div role="group" aria-label="閱讀模式"><button data-mode="both">圖文</button><button data-mode="pic">漫畫</button><button data-mode="text">文字</button></div><button id="mark">收藏本篇</button><button id="send">分享</button></div>`
const nextArt=b=>`<aside class="ending"><img loading="lazy" alt="" src="${b.items.at(-1).art.at(-1)}"><div><small>${b.short}　／　完</small><h2>${b.last}</h2></div></aside>`
function chapter(x,all){
  const {b,post,n,title,id,tag,desc,turn,related,mins,file}=x
  const pn='post'+(all?n:''), url=canonical(file), last=x.i===b.total
  const pics=x.panels.map((s,i)=>{
    if(['first-class','time'].includes(b.dir))return all&&x.i>1?s.replace('fetchpriority="high"','loading="lazy"'):s
    const f=b.dir+'/'+x.art[i]
    const orig=s.replace(/ srcset="[^"]+" sizes="[^"]+"/,'')
    const item=orig.replace('<img ',`<img${variantsFor(f)} `).replace(/alt="(?:主標　|\d\d-\d\d )/,'alt="')
    return all&&x.i>1?item.replace('fetchpriority="high"','loading="lazy"'):item
  }).join('')
  const extension=`<section class="also"><h2>換個角度讀</h2>${related.map(([y,why])=>`<a class="reason" href="../${y.file}">${b.dir==='time'&&y.b.dir!=='first-class'?`<strong>${y.tag}</strong>`:`<small>${label(y)}　↗</small><strong>${y.title}</strong>`}<span>${why}</span></a>`).join('')}</section>`
  const cross=all?link(file.split('/')[1]+'#also','看看這一回的延伸閱讀 →','go'):extension
  const label2=b.total===1?b.short:'第 '+n+' 回'
  const row=`<div class="actions" id="also${all?n:''}"><button data-share hidden>分享這篇 ↗</button><button data-url hidden>複製連結</button><a href="https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}" rel="noopener noreferrer" target="_blank" data-out>LINE</a><a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" rel="noopener noreferrer" target="_blank" data-out>Facebook</a></div>`
  const turnPart=all&&!last?`<div class="turn"><a href="index.html">回目錄</a><a href="#ep${pad(x.i+1)}">下一回 ↓</a></div>`:turn
  if(b.dir==='time'){
    const next=all&&!last?turn.replace(pad(x.i+1)+'.html','#ep'+pad(x.i+1)):turn
    const serial=feature(x)?'番外篇':label2
    return `<section class="episode" id="ep${n}" data-key="${id}" data-n="${n}" data-title="${esc(title)}" data-short="${esc(b.short)}" data-file="${file}"><div class="chapter-intro"><small>${serial}　／　${x.art.length} 張</small><h2>${title}</h2></div><div class="frames">${pics}</div><div class="paper">${post.replace('id="post"','id="'+pn+'"')}${next}<div class="finish" aria-hidden="true"></div>${all?'':row}</div>${all?'':extension}</section>`
  }
  return `<section class="episode" data-key="${id}"${x.articleId?' data-article-id="'+x.articleId+'"':''} data-n="${n}" data-title="${esc(title)}" data-short="${esc(b.short)}" data-file="${file}" id="ep${n}">
<div class="chapter-intro"><small>${label2}　／　${tag}　·　約 ${mins} 分鐘</small><h2>${title}</h2></div>
<div class="frames">${pics}</div><div class="paper">${post.replace('id="post"','id="'+pn+'"')}
${turnPart}<div class="finish" aria-hidden="true"></div>
${last&&b.dir!=='first-class'?nextArt(b):''}${row}${cross}
${!all||last?`<aside class="invitation"><p>${b.invite}</p><a href="../classes.html">和小鋼炮一起練習 →</a></aside>`:''}</div></section>`
}
for(const b of list){
  const {dir,name,short,blurb,file,items,total,category}=b
  const multi=total>1
  if(multi){
    const toc=`<main class="contents"><div class="sleeve">${coverHTML(b).replaceAll(dir+'/','')}</div><section><small>${category}　／　${edition(b)}</small><h1>${name}</h1><p>${blurb}</p><div class="starts"><a class="start" href="01.html" data-resume="${dir}">從第一回開始 →</a><a class="go" href="all.html">全系列連讀 ↓</a>${dir==='time'?ferryLink:''}</div><ol>${items.map(x=>`<li><a href="${x.n}.html" data-toc="${x.id}"><em>${x.n}</em><span>${x.title}</span><small>${dir==='time'?(feature(x)?'番外篇':x.art.length+' 張'):`約 ${x.mins} 分`}</small> →</a></li>`).join('')}</ol></section></main>`
    page(file,name,dir==='time'?blurb:blurb+' '+category+'，共 '+total+' 回，收錄漫畫、課後文字與延伸閱讀。',toc,{type:'CollectionPage',sub:category+'　／　全 '+total+' 回',art:artfile(b)})
  }
  function reader(x,all=false){
    const key=all?dir+'/all.html':x.file
    const header=link(multi?'index.html':'../index.html#books',multi?'目錄':'書櫃')+link(all?'#post01':'#post','貼文','to-post')+(multi&&!all?link('all.html#ep'+x.n,'連讀'):link('../explore.html','主題'))+link('../library.html','書籤')
    const title=all?name+' · 全系列連讀':x.title
    const wrap=`<main class="read" data-book="${dir}" data-chapter="${x.n}" data-count="${total}"><h1>${all?title:link(multi?'index.html':'../index.html#books',short)}<span>${all?edition(b):x.n+' / '+pad(total)}</span></h1>${tools}
${all?items.map(q=>chapter(q,true)).join(dir==='time'?'':'\n'):chapter(x,false)}${dir==='time'&&(all||feature(x))?'<div class="ferry-invite">'+ferryLink+'</div>':''}</main>${modal}`
    page(key,title+(multi&&!all?'｜'+name:''),all?(dir==='time'?'':'從第一回讀到最後一回。')+blurb:x.desc,wrap,{articleId:all?undefined:x.articleId,nav:header,card:title,sub:all?category:label(x),type:all?'CollectionPage':'Article',art:dir+'/'+x.art[0],hidden:all,image:all?dir+'/index-og.jpg':null})
  }
  for(const x of items)reader(x)
  if(multi)reader(items[0],true)
}
// Derive the lazy supplement from the current public articles, never from old lab exports.
const context=require('./_context.cjs')
const data=context.collect(f=>pages.get(f).html)
for(const f of ['index.html','explore.html']){
  const page=pages.get(f)
  page.html=context.stamp(page.html,data.version)
}
// Bookmark destinations are generated from the same public ID/file pairs.
const readerIndex='<script type="application/json" id="iy-file-ids">'+JSON.stringify(data.rows.map(([id,file])=>[id,file]))+'</script>'
for(const f of ['index.html','library.html']){
 const page=pages.get(f)
 page.html=page.html.replace('</body>',readerIndex+'</body>')
}
const publicPages=[...pages].filter(([,p])=>!p.hidden)
assert.equal(new Set(publicPages.map(([,p])=>p.description)).size,publicPages.length)
for(const [file,{html}] of pages)for(const [,url] of (file==='about.html'?teacher.refs(html):html).matchAll(/(?:href|src)="([^"]+)"/g)){
  if(/^(?:https?:|#)/.test(url)||file==='about.html'&&url.startsWith('data:text/vcard;')) continue
  const u=new URL(url,root+file).pathname.slice(1)
  assert(pages.has(u)||fs.existsSync(u),'Missing '+file+' '+url)
}

// Keep release order stable. New public URLs follow existing canonical entries.
const pending=new Map(publicPages.map(([f])=>[canonical(f),f]))
const originalMap=[...read('sitemap.xml').matchAll(/<loc>([^<>]+)<\/loc>/g)].map(m=>m[1])
for(const url of originalMap)assert(pending.delete(url),'lost or duplicate URL '+url)
const siteMap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...originalMap,...pending.keys()].map(url=>'<url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>\n'
const robots='User-agent: *\nAllow: /\nSitemap: '+root+'sitemap.xml\n'
const get=f=>f===context.name?data.bytes:f==='sitemap.xml'?siteMap:pages.get(f)?.html??read(f)
for(const f of plan.input.keys())if(f.endsWith('.html'))assert(pages.has(f)||f==='time/play/index.html','unlisted page '+f)
gate.protectGrowth(plan,get)
console.log(gate.audit(get,pages.keys()))
context.verify(get)
const delta=new Map()
for(const [f,s] of [...Array.from(pages,([f,p])=>[f,p.html]),['sitemap.xml',siteMap],['robots.txt',robots],[context.name,data.bytes]]){
  if(!plan.input.has(f)||gate.fingerprint(f,s)!==plan.input.get(f))delta.set(f,s)
}
const missing=cards.filter(({out})=>!fs.existsSync(out))
const sizes=[...variants].filter(([, [out]])=>!fs.existsSync(out))
gate.expectBuild(plan,[...delta.keys(),...missing.map(x=>x.out),...sizes.map(([,v])=>v[0])])

async function render(){
  if(missing.length){
    const {chromium}=require('playwright')
    const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'})
    try{
      const screen=await browser.newPage({viewport:{width:1200,height:630}})
      await screen.route('**/*',r=>r.abort())
      const uri=f=>'data:image/'+(f.endsWith('.svg')?'svg+xml':f.endsWith('.jpg')?'jpeg':'webp')+';base64,'+fs.readFileSync(f).toString('base64')
      for(const {out,title,art,sub} of missing){
      const lake=art==='crossing.webp'||art==='moonlake.svg'
      const bg=uri(lake?art:'moonlake.svg')
      await screen.setContent(`<!DOCTYPE html><html lang="zh-Hant-TW"><style>
body{margin:0;min-height:100vh;background:#0b2540 url("${bg}") 61% 50% / cover no-repeat;color:#f3f9ff;font-family:"Microsoft JhengHei",sans-serif}
main{position:absolute;inset:0;background:linear-gradient(90deg,#091e33df 0%,#091e3399 47%,transparent 80%);padding:65px 68px;display:flex;flex-direction:column;justify-content:space-between}
img{position:absolute;width:406px;height:542px;object-fit:cover;right:52px;top:43px;box-shadow:0 16px 44px #03152da8;border:1px solid #f6d49c99;border-radius:6px 20px 20px 6px}
b{font-size:30px;letter-spacing:5px;color:#ffdd9e}p{margin:0;font-size:28px;letter-spacing:4px}
h1{font:${title.length>16?56:66}px/1.42 "PMingLiU",serif;font-weight:bold;letter-spacing:3px;margin:0;max-width:627px;text-wrap:balance;text-shadow:0 2px 10px #112438}

.identity{display:flex;align-items:center;gap:0;font:700 35px Arial;letter-spacing:.3px;color:white}
.identity em{color:#ffc462;font:800 40px Arial}
${lake?'main{padding:62px 144px 0 0;justify-content:flex-start;align-items:center;gap:17px;background:none}h1{font-size:86px}p{font-weight:bold;color:#ffda98;text-shadow:0 1px 9px #021930}':''}
</style><main><b class="identity">Ironyog<em>AI</em></b><h1>${esc(title)}</h1><p>${esc(sub)}</p></main>${lake?'':'<img src="'+uri(art)+'" alt="">'}`)
      await screen.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
      assert(await screen.locator('h1').evaluate(e=>e.clientHeight<360 && e.scrollWidth<=e.clientWidth),out)
      delta.set(out,await screen.screenshot({type:'jpeg',quality:88}))
      }
    }finally{await browser.close()}
  }
  for(const [file,[out,width]] of sizes)
    delta.set(out,await sharp(file).resize({width,withoutEnlargement:true}).webp({quality:86,effort:4}).toBuffer())
  gate.commit(plan,delta)
  console.log(pages.size,'HTML',seen.size,'pairs',delta.size,'changes')
}
render().catch(e=>{console.error(e);process.exitCode=1})
