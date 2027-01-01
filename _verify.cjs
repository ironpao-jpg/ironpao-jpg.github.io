const fs=require('fs'),path=require('path'),a=require('assert/strict'),{chromium}=require('playwright')
const old=process.env.SNAPSHOT ? JSON.parse(fs.readFileSync(process.env.SNAPSHOT,'utf8')) : {}
const all=fs.readdirSync('.',{recursive:true}).filter(x=>x.endsWith('.html')&&!x.startsWith('.')&&!x.startsWith('node_modules')).map(x=>x.replaceAll('\\','/'))
const root='https://ironpao-jpg.github.io/'
const get=f=>fs.readFileSync(f,'utf8').replace(/\r/g,'')
const gate=require('./_integrity.cjs')
const stats=gate.audit(get,all.filter(f=>f!=='time/play/index.html'))
console.log(stats,require('./_teacher.cjs').verifyFiles())
const revision=gate.checkRevision()
const contextVersion=require('./_context.cjs').verify(get)
console.log('checked public search supplement',contextVersion)
let errors=[],refs=0
for(const f of all){
 const data=get(f)
 const once=m=>a.equal((data.match(m)||[]).length,1,f+' '+m)
 once(/<title>/g);once(/name="description"/g);once(/rel="canonical"/g);const game=f==='time/play/index.html'
 if(game)once(/<main id="stage">/g);else once(/<h1>/g)
 once(/property="og:image"/g);once(/<meta property="og:title"/g)
 if(!game)JSON.parse(data.match(/application\/ld\+json">(.+?)<\/script>/)[1])
 const img=data.match(/property="og:image" content="([^"]+)"/)[1];a(img.startsWith(root)&&fs.existsSync(new URL(img).pathname.slice(1)),img)
 const markup=game?data.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,''):data
 for(const [,s] of (f==='about.html'?require('./_teacher.cjs').refs(data):markup).matchAll(/(?:href|src)="([^"]+)"/g)){
   const url=new URL(s,root+f); if(!url.href.startsWith(root))continue
   const tgt=url.pathname.slice(1).replace(/(^|\/)$/,'$1index.html')
   a(fs.existsSync(tgt),f+' '+s)
   if(url.hash)a(get(tgt).includes('id="'+url.hash.slice(1)+'"'),f+' '+s)
 }
 for(const [,s] of data.matchAll(/srcset="([^"]+)"/g))for(let u of s.split(', '))a(fs.existsSync(new URL(u.split(' ')[0],root+f).pathname.slice(1)),s)
 const orig=old[f]?.replace(/\r/g,'')
 if(data.includes('id="post"')){if(orig){
   a(data.includes(orig.slice(orig.indexOf('<details open id='),orig.indexOf('<div class="turn"')).trim()),f+' content')
   const comics=s=>gate.panels(s).map(a=>[gate.attr(a.split('>')[0],'href'),gate.attr(a.match(/<img\b[^>]*>/)[0],'alt')])
   a.deepEqual(comics(data),comics(orig),f+' panels')
   }
   const rr=[...data.matchAll(/class="reason" href="\.\.\/([^"]+)"/g)]
   a(rr.length>=2)
   for(const [_,r] of rr){a(get(r).includes('class="reason" href="../'+f+'"'));refs++}
 }
}
console.log(all.length,'pages',refs,'reciprocal links')
const farewell=['船靠岸了。','每一次的相遇，都是久別重逢。','下一次，瑜珈墊上見。']
for(const f of ['about.html','classes.html']){
 const html=get(f)
 for (const text of (f==='about.html'?['Funspace','舒緩瑜珈','19:40','每週二','天下遠見文化','基礎瑜珈']:['Funspace','舒緩瑜珈','7:40','每週二晚上','排滿'])) a(html.includes(text),f+' '+text)
 a(!/樂齡正位|內湖瑜珈小班|課程與合作/.test(html),f)
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'});try{
 const p=await b.newPage({viewport:{width:390,height:844}})
 p.setDefaultTimeout(7000)
 p.on('pageerror',e=>errors.push(String(e)))
 await p.route('**/*',async r=>{const s=r.request().url()
 if(!s.startsWith(root)){errors.push(s);return r.abort()}
 const f=new URL(s).pathname.slice(1).replace(/(^|\/)$/,'$1index.html')
 if(!fs.existsSync(f)){errors.push('missing '+s);return r.abort()}
 await r.fulfill({path:path.resolve(f)})})
 const visit=async f=>{await p.goto(root+f);await p.waitForLoadState('domcontentloaded')}
 const shot=async f=>{if(process.env.QA_OUT)await p.screenshot({path:path.join(process.env.QA_OUT,'qa'+f+'.png')})}
 const check=async f=>{let v=await p.evaluate(()=>[document.body.scrollWidth,innerWidth,document.querySelector('header')?.offsetHeight||0]); if(v[0]>v[1]+1||v[2]>77)errors.push([f,v])}
 for(let width of [390,1280,320,721,1024,375,650,651,1536]){
 await p.setViewportSize({width,height:880})
 for(const f of ['index.html','about.html','explore.html','classes.html','library.html','gita/index.html','triangle/01.html','simple/all.html#ep03','church/index.html']){
  await visit(f);await check(f)
  if(f==='index.html'){
   a.deepEqual(await p.locator('footer p').allTextContents(),farewell)
   a.equal((await p.locator('footer').textContent()).replace(/\s/g,''),farewell.join(''))
   a.equal(await p.locator('h1').innerText(),'瑜珈故事館')
   a.equal(await p.locator('.poem p').innerText(),'人生是一次渡河，\n我們竟在這麼小的一艘船上相遇。')
   a.equal(await p.locator('.brand').textContent(),'IronyogAI')
   a(await p.locator('.crossing img').evaluate(i=>i.naturalWidth>0&&new URL(i.currentSrc).pathname.endsWith('phone.webp')===(innerWidth<=650)))
   a(await p.locator('footer p').evaluateAll(ps=>ps.every(el=>{
     const rect=el.getBoundingClientRect()
     return rect.left>=0&&rect.right<=innerWidth+1&&rect.height<=parseFloat(getComputedStyle(el).lineHeight)+1
   })),'詩句位置與換行 '+width)
   if(width<=720){
    await p.locator('.menu').click();a(await p.locator('#site-links').isVisible())
    await p.keyboard.press('Escape');a(!await p.locator('#site-links').isVisible())
    await p.locator('.menu').click();await p.locator('#site-links a[href="about.html"]').click()
    await p.waitForURL(/about\.html$/);a(!await p.locator('#site-links').isVisible())
    await p.locator('.brand').click();await p.waitForURL(/index\.html$/)
   }
  }
  if([1280,390].includes(width)&&f!=='library.html'&&!f.startsWith('church')&&!f.startsWith('simple'))await shot(width+f.split('.')[0].replace('/',''))
 }}
 console.log('layout',errors)
 await p.setViewportSize({width:390,height:840})
 await visit('triangle/06.html')
 const loc=s=>p.locator(s).first(),click=async s=>loc(s).click()
 await click('#mark');a.equal(await loc('#mark').textContent(),'已收藏')
 await click('button[data-mode="pic"]');a(!await loc('#post').isVisible())
 await click('button[data-mode="text"]');a(!await loc('.panel').isVisible())
 await click('button[data-mode="both"]');await click('.panel');a(await loc('dialog').isVisible());await p.keyboard.press('ArrowRight');a((await loc('dialog span').textContent()).startsWith('2 /'));await p.keyboard.press('Escape')
 await click('.to-post');await p.evaluate(()=>{const s=getSelection(),r=document.createRange();r.selectNodeContents(document.querySelector('#post p'));s.removeAllRanges();s.addRange(r)})
 await click('.clip-quote');await visit('library.html');a.equal(await p.locator('.entry blockquote').count(),1);await shot('shelf')
 await click('.entry blockquote');await p.waitForURL(/triangle\/06/);a(await loc('#post').isVisible())
 const funspace='https://www.instagram.com/funspace202009/'
 await visit('index.html#about');await p.waitForURL(/about\.html$/)
 a.equal(await loc('.port a').getAttribute('href'),funspace)
 a.equal(await loc('.dock a[href*="instagram.com"]').getAttribute('href'),'https://www.instagram.com/ironpao1224/')
 await require('./_teacher.cjs').verify(p)
 a((await p.locator('#part3').textContent()).includes('瑜珈四大經典結業'))
 await visit('classes.html')
 a.deepEqual(await p.locator('main a[href*="instagram.com"]').evaluateAll(links=>links.map(a=>a.href)),[funspace,funspace])
 a.equal(await loc('.start').getAttribute('href'),funspace)
 a((await loc('#request').textContent()).startsWith('Funspace 你好'))
 a(!(await loc('main').innerText()).includes('私訊我'))
 await visit('library.html');await click('.audit summary')
 const download=p.waitForEvent('download');await click('#export');a.equal((await download).suggestedFilename(),'IRONYOGAI-local.csv')
 await click('.entry button');a.equal(await p.locator('.entry button').count(),1)
 await visit('gita/06.html');await p.evaluate(()=>scrollTo(0,2400));await p.waitForFunction(()=>JSON.parse(localStorage.getItem('iy:reader:2')).items.G6?.pos>0)
 await visit('index.html');await click('.recent');await p.waitForFunction(()=>scrollY>1700);console.log('resume',await p.evaluate(()=>scrollY))
 await click('.reason');a(!p.url().includes('gita/'));await visit('explore.html');await loc('#find').fill('倒立');a((await p.locator('.catalog details:visible').count())>1)
 await visit('gita/all.html#ep09');await p.waitForFunction(()=>localStorage.getItem('iy:gita')==='09');await click('.to-post');a(await loc('#post09').isVisible());await click('button[data-mode="text"]');await p.waitForFunction(()=>localStorage.getItem('iy:gita')==='09')
 await visit('gita/index.html');a((await loc('[data-resume]').textContent()).includes('09'))
 let singles=0,joined=0
 for(const f of all){
   await visit(f);await check(f)
   const actual=await p.locator('a.panel').evaluateAll(ns=>ns.map(a=>[a.getAttribute('href'),a.querySelector('img')?.getAttribute('alt')]))
   const declared=gate.panels(get(f)).map(s=>[gate.attr(s.split('>')[0],'href'),gate.attr(s.match(/<img\b[^>]*>/)[0],'alt')])
   a.deepEqual(actual,declared,f+' DOM panels')
   if(f.endsWith('/all.html'))joined+=actual.length;else singles+=actual.length
 }
 a.equal(singles,stats.single);a.equal(joined,stats.joined)
 console.log('DOM panels',singles,joined)
 for(const [f,s] of [['index.html','a[href="time/play/"]'],['time/index.html','a[href="play/"]'],['time/all.html','a[href="play/"]'],['time/14.html','a[href="play/"]']]){
   for(let i=0;i<(f==='index.html'?2:1);i++){
    await visit(f);await p.locator(s).nth(i).click()
    await p.waitForURL(root+'time/play/')
    a((await loc('#stage h1').innerText()).includes('這一程我送你'))
    await click('#left a');await p.waitForURL(/index\.html$/)
   }
 }
 await visit('time/play/')
 a((await loc('#stage h1').innerText()).includes('這一程我送你'))
 a.equal(await loc('#left a').getAttribute('href'),'../../index.html')
 await click('#left a')
 await p.waitForURL(/index\.html$/)
 // One row per volume, checked against the independently reviewed list.
 const plan=[
  ['wednesday','當老師',8],['first-class','聊日常',13],['time','當老師',14],
  ['mat','練動作',8],['triangle','練動作',8],['simple','練動作',6],
  ['gita','讀哲學',13],['church','當老師',1],['moments','聊日常',6]
 ]
 const must=['wednesday','first-class','time']
 const publishedOrder=p.locator('script[src^="shelf.js?"]')
 a.equal(await publishedOrder.count(),1)
 a.equal(await publishedOrder.getAttribute('data-recommended'),must.join(' '),'independent reading order')
 const allVolumes=plan.map(r=>r[0]), totals=new Map(plan.map(([id,,count])=>[id,count]))
 const labels=['全部','必讀','聊日常','練動作','當老師','讀哲學']
 a.equal(new Set(allVolumes).size,allVolumes.length)
 a(plan.every(([,category])=>labels.slice(2).includes(category)))
 a.equal(new Set(must).size,must.length);a(must.every(id=>totals.has(id)))
 a.equal(await p.getByRole('link',{name:'打開故事櫃',exact:true}).getAttribute('href'),'#books')
 a.deepEqual(await p.locator('#books .sh-tabs button').allTextContents(),labels)
 const expectations=await p.locator('#iy-books').evaluate(el=>JSON.parse(el.textContent))
 a.deepEqual(expectations.map(t=>t.id),allVolumes,'full catalog')
 for(const [i,[id,category,n]] of plan.entries()){
   a.deepEqual(expectations[i].categories,[...(must.includes(id)?['必讀']:[]),category],id)
   a.deepEqual(expectations[i].chapters.map(c=>c[1]),Array.from({length:n},(_,j)=>id+'/'+(n===1?'index':String(j+1).padStart(2,'0'))+'.html'),id+' destinations')
 }
 for(const name of labels){
   const expected=name==='全部'?allVolumes:name==='必讀'?must:plan.filter(row=>row[1]===name).map(row=>row[0])
   await p.locator('#books .sh-tabs').getByRole('button',{name,exact:true}).click()
   a.equal(await p.locator('#books .sh-count').textContent(),expected.length+' 部 · '+expected.reduce((sum,id)=>sum+totals.get(id),0)+' 篇')
   const next=p.locator('#books .sh-pages [aria-label="下一頁"]')
   for(let i=0;i<expected.length;i+=8){
     if(i)await next.click()
     const actual=await p.locator('#books [data-volume]:visible').evaluateAll(ns=>ns.map(n=>n.dataset.volume))
     a.deepEqual(actual,expected.slice(i,i+8),name+' at '+i)
     a.equal(await next.isVisible()&&await next.isEnabled(),i+8<expected.length,name+' next')
   }
 }
 for(const f of ['index.html','explore.html']){
   await visit(f)
   const hits=q=>p.evaluate(q=>window.IYSearch.search(q).results.map(m=>m.file),q)
   a.equal((await hits('初學者')).length,13)
   a.deepEqual(await hits('第一次上瑜珈課'),await hits('新手必學瑜珈禮儀'))
   a.deepEqual(await hits('新手必學瑜珈禮儀'),Array.from({length:13},(_,i)=>'first-class/'+String(i+1).padStart(2,'0')+'.html'))
   a.deepEqual(await hits('練瑜珈的時候'),Array.from({length:6},(_,i)=>'moments/'+String(i+1).padStart(2,'0')+'.html'))
   a.deepEqual(await hits('晚到'),['first-class/02.html'])
   a.deepEqual(await hits('手放到地上，三角式就做對了嗎？'),['triangle/03.html','triangle/06.html','triangle/07.html','gita/08.html'])
 }

 console.log('errors',errors);a(!errors.length);a.equal(gate.checkRevision(),revision)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
