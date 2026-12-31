'use strict';
(() => {
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s))
 const el=(tag,text,cls)=>{const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node}
 const box=$('#note'), prefix=document.body.dataset.root
 const menu=$('nav .menu')
 if(menu){
   const nav=menu.closest('nav')
   const close=()=>menu.setAttribute('aria-expanded','false')
   const wide=matchMedia('(min-width: 721px)')
   menu.hidden=false
   nav.classList.add('collapsible')
   menu.onclick=()=>menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true'))
   document.addEventListener('click',e=>{if(!menu.contains(e.target))close()})
   nav.addEventListener('focusout',e=>{if(!nav.contains(e.relatedTarget))close()})
   nav.addEventListener('keydown',e=>{
     if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){close();menu.focus()}
   })
   wide.addEventListener('change',close)
 }
 let timeout
 function note(text){clearTimeout(timeout);box.textContent=text;timeout=setTimeout(()=>box.textContent='',3200)}
 let memory={},local=true
 const key='iy:reader:2'
 function load(){
   try{memory=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{local=false}
   if(typeof memory!=='object'||Array.isArray(memory))memory={}
   memory.items ||= {};memory.quotes ||= [];memory.stats ||= {};memory.books ||= {}
 }
 load()
 function save(){
   try{localStorage.setItem(key,JSON.stringify(memory))}
   catch{local=false}
 }
 function stat(name){
   memory.stats[name]=(memory.stats[name]||0)+1
   save()
 }
 // Respect larger default text sizes even when the viewport is unchanged.
 const hero=$('.poem');
 const readerBar=$('nav.reader-nav');
 if(hero||readerBar){
   const sample=el('span','水','iy-scale');
   document.body.append(sample);
   const adjust=()=>document.documentElement.classList.toggle('iy-large',sample.getBoundingClientRect().height>21);
   adjust();
   if('ResizeObserver' in window)new ResizeObserver(adjust).observe(sample)
 }
 document.querySelectorAll('.panel[aria-label]').forEach((link,i)=>{
   const img=$('img[alt]',link);
   if(img?.alt&&!link.hasAttribute('aria-describedby')){
     if(!img.id)img.id='iy-panel-alt-'+(i+1);
     link.setAttribute('aria-describedby',img.id)
   }
 })
 const find=$('#find')
 if(find){
   const container=$('.catalog'),rows=$$('details',container),count=$('#count');
   const lookup=new Map(rows.map(r=>[$('a.go',r).getAttribute('href'),r]));
   const route=el('a','','iy-route');
   count.after(route);route.hidden=true;
   let composing=false;
   function filter(){
     if(!window.IYSearch){
       const norm=s=>s.normalize('NFKC').toLowerCase().replaceAll('瑜伽','瑜珈').replace(/\s/g,'');
       for(const row of rows)row.hidden=!norm($('summary',row).textContent+$('p',row).textContent).includes(norm(find.value))
       count.textContent='顯示 '+rows.filter(r=>!r.hidden).length+' 篇';
       return
     }
     const hit=window.IYSearch.search(find.value);
     const visible=hit.active?hit.results.map(r=>lookup.get(r.file)).filter(Boolean):rows;
     const set=new Set(visible);
     for(const row of rows)row.hidden=!set.has(row);
     for(const row of visible)container.append(row);
     route.hidden=!hit.route;
     if(hit.route){
       route.textContent='主題路線　'+hit.route.name+' →';
       route.href=hit.route.href
     }
     count.textContent=visible.length?'找到 '+visible.length+' 篇，展開可看推薦理由。':'書名、篇名與摘要裡沒找到，試試「老師」或「呼吸」。'
   }
   find.oncompositionstart=()=>{composing=true};
   find.oncompositionend=()=>{composing=false;filter()};
   find.addEventListener('input',e=>{if(!composing&&!e.isComposing)filter()});
   window.addEventListener('pageshow',filter);
   filter()
 }


 const read=$('.read'),episodes=$$('.episode'),valid=file=>/^[a-z0-9-]+\/(?:\d\d|index)\.html$/.test(file)
 const saved=()=>Object.values(memory.items).filter(m=>valid(m.file)).sort((a,b)=>b.time-a.time)
 const savedURL=m=>prefix+m.file+(m.pos&&!m.end?'#resume':'')
 function go(m,cls){
   const short=m.file?.startsWith('wednesday/')&&m.short==='瑜珈新手村'?'瑜珈老師走出新手村':m.short
   const a=el('a',short+'　·　'+m.title,cls);a.href=savedURL(m);return a
 }
 function history(){
   const last=saved()[0],resume=$('#continue')
   if(resume){
     resume.hidden=!last
     if(last){const a=go(last,'recent');a.prepend(el('small',last.end?'最近讀過':'繼續閱讀'));a.append(el('b','↗'));resume.replaceChildren(a)}
   }
   for(const book of $$('[data-volume]')){
     const b=memory.books[book.dataset.volume],bar=$('.meter',book)
     if(!b)continue
     const num=saved().filter(x=>x.dir===book.dataset.volume&&x.end).length
     bar.hidden=false;bar.textContent='已讀 '+num+' / '+b.count+' 篇';bar.style.setProperty('--pct',(100*num/b.count)+'%')
   }
   const start=$('[data-resume]')
   if(start){
     let dir=start.dataset.resume,n=memory.books[dir]?.n
     try{n=n||localStorage.getItem('iy:'+dir)}catch{}
     for(const a of $$('[data-toc]')){
       let m=memory.items[a.dataset.toc]
       if(m?.end)$('em',a).textContent='✓ '+a.getAttribute('href').slice(0,2)
       if(n+'.html'===a.getAttribute('href')){
         start.textContent='繼續閱讀第 '+n+' 回 →'
         start.href=n+'.html'+(m?.pos&&!m.end?'#resume':'')
       }
     }
   }
   const shelf=$('#myShelf')
   if(!shelf)return
   shelf.replaceChildren()
   if(!local)shelf.append(el('p','目前無法儲存資料，請確認瀏覽器是否允許網站儲存。'))
   function block(title,rows,empty){
     shelf.append(el('h2',title))
     if(!rows.length)shelf.append(el('p',empty))
     for(const m of rows){
       const line=el('div','','entry'),a=go(m,'')
       if(m.quote){a.prepend(el('blockquote',m.quote));a.href=m.file+'#post:~:text='+encodeURIComponent(m.quote).replaceAll('-', '%2D')}
       line.append(a)
       if(title==='收藏的故事'||m.quote){
         const remove=el('button','移除')
         remove.onclick=()=>{if(m.quote)memory.quotes=memory.quotes.filter(y=>y!==m);else m.star=false;save();history()}
         line.append(remove)
       }else line.append(el('small',m.end?'讀到篇末':Math.round(100*m.pos)+'%'))
       shelf.append(line)
     }
   }
   block('最近閱讀',saved(),'讀過的篇章會出現在這裡。')
   block('收藏的故事',saved().filter(m=>m.star),'在故事上方按「收藏本篇」，下次就能回來。')
   block('喜歡的句子',memory.quotes.filter(q=>valid(q.file)),'在貼文中選取文字，按「收藏這句」。')
   const a=el('a','從一個問題開始讀 →','go');a.href='explore.html';shelf.append(a)
   const counts=[['閱讀篇次',memory.stats.open||0],['讀到篇末',memory.stats.finish||0],['點下一回',memory.stats.next||0],['延伸閱讀',memory.stats.cross||0],['展開貼文',memory.stats.post||0],['使用分享功能',memory.stats.share||0],['進入課程頁',memory.stats.class||0],['點選私訊',memory.stats.contact||0]]
   const stats=$('#stats');stats.replaceChildren()
   for(const [title,num] of counts){const p=el('div',title);p.append(el('strong',String(num)));stats.append(p)}
   const btn=$('#export');btn.hidden=false
   btn.onclick=()=>{const a=el('a','');a.href=URL.createObjectURL(new Blob(['\uFEFF項目,本機次數\r\n'+counts.map(([t,n])=>t+','+Number(n)).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='IRONYOGAI-local.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
 }
 history()
 window.addEventListener('pageshow',e=>{if(e.persisted){load();history();if(read)refresh()}})
 window.addEventListener('storage',e=>{if(e.key===key){load();history();if(read)refresh()}})
 async function copy(value){
   try{await navigator.clipboard.writeText(value);note('已複製');return true}
   catch{window.prompt('請選取文字複製',value);return false}
 }
 const cc=$('[data-copy]')
 if(cc){cc.hidden=false;cc.onclick=()=>copy(document.getElementById(cc.dataset.copy).textContent);stat('class')}
 document.addEventListener('click',e=>{
   const a=e.target.closest('a');if(!a)return
   if(a.hasAttribute('data-out'))stat('share')
   else if(a.matches('.reason,.catalog details a:not(.go)'))stat('cross')
   else if(a.closest('.turn')&&a.textContent.includes('下一回'))stat('next')
   else if(a.matches('[data-enroll]'))stat('contact')
 })
 if(!read)return
 let active,mode='both',ready=false,frame=0,delay,done=new Set(),visited=new Set()
 const dir=read.dataset.book,bar=$('#progress'),mark=$('#mark'),linkPost=$('.to-post')
 const item=ep=>memory.items[ep.dataset.key]
 const maxLength=ep=>Math.max(1,$('.finish',ep).getBoundingClientRect().top-ep.getBoundingClientRect().top-innerHeight*.5)
 function remember(ep){
   const {key:id,title,file,n,short}=ep.dataset
   memory.items[id]||={title,file,short,dir,pos:0}
   const m=item(ep)
   m.time=Date.now();memory.books[dir]={count:+read.dataset.count,n}
   if(!visited.has(id)){visited.add(id);stat('open')}
   try{localStorage.setItem('iy:'+dir,n)}catch{}
   return m
 }
 function refresh(){
   if(!active)return
   const v=!!item(active)?.star
   mark.textContent=v?'已收藏':'收藏本篇';mark.setAttribute('aria-pressed',String(v))
   linkPost.href='#'+$('details',active).id
 }
 function update(){
   frame=0
   let next=episodes[0]
   for(const ep of episodes){if(ep.getBoundingClientRect().top<Math.min(230,innerHeight*.33))next=ep;else break}
   if(next!==active){active=next;remember(next);refresh();save()}
   const m=item(active)||remember(active)
   const pct=Math.min(1,Math.max(0,(116-active.getBoundingClientRect().top)/maxLength(active)))
   bar.style.width=(pct*100)+'%'
   if(!ready)return
   m.pos=+pct.toFixed(4);m.mode=mode
   const end=$('.finish',active).getBoundingClientRect()
   if(end.top<=innerHeight&&end.top>=0&&!done.has(active)){done.add(active);m.end=true;stat('finish')}
   clearTimeout(delay);delay=setTimeout(save,250)
 }
 function queue(){if(!frame)frame=requestAnimationFrame(update)}
 function setMode(m){
   mode=m;read.dataset.mode=mode
   for(const b of $$('[data-mode]',read))b.setAttribute('aria-pressed',String(b.dataset.mode===m))
   if(mode!=='pic')for(const ep of episodes)$('details',ep).open=true
   queue()
 }
 $('.reading-tools').hidden=false
 for(const b of $$('button[data-mode]'))b.onclick=()=>{
   const current=active;setMode(b.dataset.mode);current.scrollIntoView();queue()
 }
 for(const ep of episodes){
   const d=$('details',ep)
   $('summary',d).addEventListener('click',()=>{if(!d.open)stat('post')})
   for(const b of $$('[data-share],[data-url]',ep)){b.hidden=false;b.onclick=()=>share(ep,b.hasAttribute('data-url'))}
 }
 linkPost.onclick=e=>{e.preventDefault();if(mode==='pic')setMode('both');const d=$('details',active);d.open=true;d.scrollIntoView();stat('post')}
 mark.onclick=()=>{
   const m=remember(active);m.star=!m.star;save();refresh()
   note(!local?'瀏覽器無法保存書籤':m.star?'已加入我的書籤':'已取消收藏')
 }
 async function share(ep,only){
   const url=new URL(prefix+ep.dataset.file,location.href).href
   stat('share')
   if(!only&&navigator.share){
     try{await navigator.share({title:ep.dataset.title,url});return}catch(e){if(e.name==='AbortError')return}
   }
   await copy(url)
 }
 $('#send').onclick=()=>share(active,false)
 const picker=el('button','收藏這句','clip-quote')
 picker.hidden=true;document.body.append(picker)
 let selection=null
 document.addEventListener('selectionchange',()=>{
   const s=window.getSelection(),ep=s.anchorNode?.parentElement?.closest('.episode')
   const t=s.toString().trim()
   if(!t||!ep||!$('details',ep).contains(s.anchorNode)||!$('details',ep).contains(s.focusNode)){
     picker.hidden=true;return
   }
   selection={ep,t};picker.hidden=false
 })
 picker.onpointerdown=e=>{if(e.pointerType!=='touch')e.preventDefault()}
 picker.onmousedown=e=>e.preventDefault()
 picker.onclick=()=>{
   if(!selection)return
   const {ep,t}=selection,{title,file,short}=ep.dataset
   if(t.length>250){note('請選取 250 字以內的句子');return}
   if(!memory.quotes.some(x=>x.quote===t&&x.file===file))memory.quotes.unshift({title,file,short,quote:t})
   save();window.getSelection().removeAllRanges();picker.hidden=true;note(local?'已收藏到我的書籤':'瀏覽器無法保存摘句')
 }
 const dialog=$('dialog'),panels=$$('.panel'),pic=$('img',dialog),[close,prev,next]=$$('button',dialog)
 let index=0,x0
 function zoom(i){
   if(!panels[i])return
   index=i;pic.src=panels[i].href;pic.alt=$('img',panels[i]).alt
   $('span',dialog).textContent=(index+1)+' / '+panels.length
   prev.disabled=!index;next.disabled=index===panels.length-1
 }
 if(dialog.showModal)panels.forEach((a,i)=>a.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey)return
   e.preventDefault();zoom(i);dialog.showModal();document.body.classList.add('zoom')
 })
 close.onclick=()=>dialog.close();prev.onclick=()=>zoom(index-1);next.onclick=()=>zoom(index+1)
 dialog.onclose=()=>{pic.removeAttribute('src');document.body.classList.remove('zoom')}
 dialog.onkeydown=e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')prev.click()}
 pic.ontouchstart=e=>x0=e.touches.length===1?e.touches[0]:null
 pic.ontouchend=e=>{if(x0){const t=e.changedTouches[0],dx=t.clientX-x0.clientX;if(Math.abs(dx)>Math.max(50,Math.abs(t.clientY-x0.clientY)*1.5))zoom(index+(dx<0?1:-1));x0=null}}
 const resume=location.hash==='#resume'?item(episodes[0]):null
 setMode(resume?.mode||'both')
 if(resume?.pos)window.scrollTo(0,episodes[0].offsetTop-116+resume.pos*maxLength(episodes[0]))
 else if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()
 ready=true;update()
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue)
 addEventListener('pagehide',()=>{update();save()})
})()
