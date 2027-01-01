'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n')
const attr=(tag,name)=>tag.match(new RegExp('\\s'+name+'\\s*=\\s*["\\x27]([^"\\x27]*)["\\x27]','i'))?.[1]
const panels=s=>[...s.matchAll(/<a\b([^>]*)>[\s\S]*?<\/a>/gi)].filter(m=>attr(m[1],'class')?.split(/\s+/).includes('panel')).map(m=>m[0])
const hash=data=>crypto.createHash('sha256').update(data).digest('hex')
const digest=m=>hash(JSON.stringify([...m].sort(([a],[b])=>a<b?-1:a>b?1:0)))
const ordered=a=>[...a].sort()
const diff=(a,b)=>ordered(new Set([...a.keys(),...b.keys()])).filter(f=>a.get(f)!==b.get(f))
const lock='_baseline.sha256'
const normalized=(f,data)=>/\.(?:html|c?js|json|txt|css|xml|md|svg)$/i.test(f)?data.toString().replace(/\r\n/g,'\n'):data
const fingerprint=(f,bytes)=>hash(normalized(f,bytes))
function files(dir='.'){
 const m=new Map()
 function walk(sub){
  for(const d of fs.readdirSync(path.join(dir,sub),{withFileTypes:true})){
   const f=sub+d.name
   if(['.git','node_modules',lock].includes(f))continue
   assert(!d.isSymbolicLink()&&!d.name.startsWith('.')&&!/[:\\]/.test(d.name),'unexpected path '+f)
   if(d.isDirectory())walk(f+'/')
   else {assert(d.isFile(),f);m.set(f,fingerprint(f,fs.readFileSync(path.join(dir,f))))}
  }
 }
 walk('');return m
}
function locked(dir='.'){
 const target=fs.readFileSync(path.join(dir,lock),'utf8').trim()
 assert(/^[a-f0-9]{64}$/.test(target),'missing reviewed fingerprint')
 return target
}
const outside=(a,b)=>{const r=path.relative(a,b);return path.isAbsolute(r)||r==='..'||r.startsWith('..'+path.sep)}
function start(){
 const args=process.argv.slice(2)
 assert(!args.length||args.length===4&&args[0]==='--stage','use --stage reference allow.json new-folder')
 const src=fs.realpathSync('.'), original=locked(), input=files()
 if(!args.length){
   assert.equal(digest(input),original,'input differs from reviewed revision; use a separate staging copy')
   return {input,original,outputs:[]}
 }
 const ref=fs.realpathSync(args[1]), request=fs.realpathSync(args[2])
 const out=path.join(fs.realpathSync(path.dirname(args[3])),path.basename(args[3]))
 for(const d of [ref,src])assert(outside(d,out)&&outside(d,request),'keep stage and plan outside site')
 assert(outside(ref,src)&&outside(src,ref)&&!fs.existsSync(out),'separate, new directory required')
 const base=files(ref), delta=JSON.parse(read(request))
 assert.equal(locked(ref),original);assert.equal(digest(base),original,'changed reference')
 assert.equal(delta.base,original,'stale plan')
 assert.deepEqual(ordered(Object.keys(delta)),['base','inputs','outputs'])
 assert.deepEqual(diff(base,input),ordered(Object.keys(delta.inputs)),'unlisted input')
 for(const [f,h] of Object.entries(delta.inputs)){
  if(!base.has(f))assert(/^[a-z0-9-]+\/[A-Za-z0-9_.-]+\.(?:html|webp|jpg|png|avif)$/.test(f),'unexpected asset type '+f)
  assert.equal(input.get(f),h,'input mismatch '+f)
  assert(!/\.(?:cjs|md)$/.test(f)||['_shelf.cjs','_ferry.cjs','_classes.cjs'].includes(f),'review tooling separately '+f)
 }
 assert(Array.isArray(delta.outputs)&&delta.outputs.every(f=>typeof f==='string'))
 return {input,original,ref,out,outputs:ordered(delta.outputs),request,receipt:hash(fs.readFileSync(request))}
}
function expectBuild(plan,pending){
 assert.deepEqual(ordered(pending),plan.outputs,'generated files differ from requested paths')
}
function commit(plan,delta){
 expectBuild(plan,delta.keys())
 function check(){
  assert.equal(digest(files()),digest(plan.input),'inputs changed during review')
  assert.equal(locked(),plan.original,'baseline moved')
  if(plan.ref){
   assert.equal(hash(fs.readFileSync(plan.request)),plan.receipt,'plan changed')
   assert.equal(locked(plan.ref),plan.original)
   assert.equal(digest(files(plan.ref)),plan.original,'reference changed')
  }
 }
 check()
 if(!plan.out){console.log('reproduced; no changes, 0 writes');return}
 const expected=new Map(plan.input)
 for(const [f,data] of delta){
  assert(/^[\w.-]+(?:\/[\w.-]+)*$/.test(f)&&!f.split('/').some(s=>s.startsWith('.')),f)
  expected.set(f,fingerprint(f,data))
 }
 assert.equal(new Set([...expected.keys()].map(f=>f.toLowerCase())).size,expected.size,'path collision')
 // Fresh sibling only. Do not reuse, relabel or overwrite any existing tree.
 assert(!fs.existsSync(plan.out),'output exists')
 const tmp=fs.mkdtempSync(path.join(path.dirname(plan.out),'iy-pending-'))
 for(const f of expected.keys()){
   const p=path.join(tmp,f);fs.mkdirSync(path.dirname(p),{recursive:true})
   fs.writeFileSync(p,delta.get(f)??fs.readFileSync(f),{flag:'wx'})
 }
 assert.equal(digest(files(tmp)),digest(expected));check()
 assert(!fs.existsSync(plan.out),'output exists')
 fs.renameSync(tmp,plan.out)
 console.log('unapproved offline copy, no inherited lock',digest(expected))
}
function checkRevision(){
 const args=process.argv.slice(2)
 assert(!args.length||args.length===2&&args[0]==='--expect'&&/^[a-f0-9]{64}$/.test(args[1]),'use --expect with independent fingerprint')
 const expected=args.length?args[1]:locked()
 assert.equal(digest(files()),expected,'revision or inventory differs')
 return expected
}
// Append-only mode. A correction or withdrawal requires its own scoped review.
function protectGrowth(plan,get){
 if(!plan.ref)return
 const before=f=>read(path.join(plan.ref,f))
 for(const f of ['_stories.txt','_links.txt']){
  const old=before(f).trimEnd().split('\n')
  assert.deepEqual(read(f).split('\n').slice(0,old.length),old,'existing entries changed: '+f)
 }
 const old=jsonIndex(before('index.html')),next=jsonIndex(get('index.html'))
 assert.deepEqual(next.paths.slice(0,old.paths.length),old.paths,'route moved or edited')
 assert.deepEqual(next.books.slice(0,old.books.length).map(b=>b.id),old.books.map(b=>b.id),'volume order')
 for(const [i,book] of old.books.entries()){
  const b=next.books[i]
  assert.deepEqual({...b,chapters:b.chapters.slice(0,book.chapters.length)},book,'book metadata or previous chapter moved')
  for(const [,f] of book.chapters){
   const source=s=>[s.match(/<section class="episode"[^>]+>/)?.[0],s.match(/<details open id="post">[\s\S]*?<\/details>/)?.[0],panels(s),
      [...s.matchAll(/<a class="reason".*?<\/a>/g)].map(m=>m[0])]
   const original=source(before(f)),actual=source(get(f))
   actual[3]=actual[3].slice(0,original[3].length)
   assert.deepEqual(actual,original,'existing content changed '+f)
  }
 }
 function jsonIndex(s){
  const extract=id=>JSON.parse(s.match(new RegExp('id="'+id+'">([^<]+)</script>'))[1])
  return {books:extract('iy-books'),paths:extract('iy-trails')}
 }
}
// These checks are independent of the page renderer and its totals.
function audit(get,paths){
 const home=get('index.html'), explore=get('explore.html'), site='https://ironpao-jpg.github.io/'
 const json=(s,key)=>JSON.parse(s.match(new RegExp('id="'+key+'">([^<]+)</script>'))[1])
 const books=json(home,'iy-books'),trails=json(home,'iy-trails')
 assert.deepEqual(json(explore,'iy-books'),books);assert.deepEqual(json(explore,'iy-trails'),trails)
 const keys=(obj,allowed)=>assert.deepEqual(ordered(Object.keys(obj)),ordered(allowed.split(' ')),'unexpected public field')
 const meta=new Map(read('_stories.txt').trim().split('\n').map(s=>{const [id,...fields]=s.split('|');return [id,fields]}))
 const mapping=new Map(require('./_shelf.cjs').books.map(([k,dir])=>[dir,k]))
 const ref=new Map(),cols=new Map()
 const groups=read('shelf.js').match(/const categories=\[(.*?)\]/)?.[1].split(',').map(s=>s.trim().slice(1,-1)).slice(1)
 assert(groups?.length,'category list missing')
 for(const b of books){
  keys(b,'id title short topic categories alias chapters')
  assert(b.chapters.length<100,'review the 3-digit reader before adding chapter 100')
  if(b.id==='time')assert.equal(b.chapters.length,14,'review bonus labels before extending this series')
  assert(b.categories?.length&&b.categories.every(k=>groups.includes(k))&&new Set(b.categories).size===b.categories.length,'missing or unknown category '+b.id)
  assert.equal(b.categories.filter(k=>k!=='必讀').length,1,'exactly one primary shelf required for '+b.id)
  assert(mapping.has(b.id)&&b.chapters.length&&Array.isArray(b.categories))
  assert([b.title,b.short,b.topic,b.alias,...b.categories].every(s=>typeof s==='string'))
  for(const [i,c] of b.chapters.entries()){
   const [title,file,...pair]=c,id=mapping.get(b.id)+(i+1)
   assert(c.length===4&&c.every(x=>typeof x==='string'&&x.length>0),id)
   assert.deepEqual(pair,meta.get(id),id+' tag/summary')
   assert.equal(file,b.id+'/'+(b.chapters.length===1?'index':(''+(i+1)).padStart(2,'0'))+'.html')
   assert(!ref.has(id)&&!cols.has(file),file)
   ref.set(id,file);cols.set(file,{id,title,related:[]})
  }
 }
 assert.equal(ref.size,meta.size);assert.equal(books.length,mapping.size)
 for(const source of [home,get('library.html')]){
  assert.equal(source.split('id="iy-file-ids"').length,2,'reader index missing or duplicate')
  assert.deepEqual(json(source,'iy-file-ids'),[...ref],'reader index ID/file mismatch')
 }
 const routes=require('./_shelf.cjs').routes
 assert.deepEqual(trails,routes.map(([q,,ids])=>[q,ids.split(' ').map(id=>{assert(ref.has(id));return ref.get(id)})]))
 // Check visible route destinations even if the embedded search routes look correct.
 const stops=[...explore.matchAll(/<section id="path(\d+)">([\s\S]*?)<\/section>/g)]
 assert.equal(stops.length,trails.length,'visible route count')
 for(const [i,[q,destinations]] of trails.entries()){
   const [,n,block]=stops[i]
   assert.equal(n,String(i+1),'route fragment')
   assert.equal(block.match(/<h2>([^<]+)<\/h2>/)?.[1],q,'route question')
   const links=[...block.matchAll(/<a\b[^>]*>/g)].map(m=>attr(m[0],'href'))
   assert.deepEqual(links,destinations,'visible route destination or order')
 }
 const seen=new Set()
 for(const l of read('_links.txt').trim().split('\n')){
   const [s,why,back=why,...rest]=l.split('|'),[x,y,...tail]=s.split(' '),key=[x,y].sort().join('/')
   assert(!rest.length&&!tail.length&&!seen.has(key)&&x[0]!==y[0]&&why&&back,s)
   seen.add(key)
   cols.get(ref.get(x)).related.push([ref.get(y),why])
   cols.get(ref.get(y)).related.push([ref.get(x),back])
 }
 const index=new Map()
 for(const m of explore.matchAll(/<details data-series="[^"]+">([\s\S]*?)<\/details>/g)){
   const file=attr(m[1].match(/<a\b[^>]*>/)[0],'href')
   assert(cols.has(file)&&!index.has(file),file)
   index.set(file,[...m[1].matchAll(/<a href="([^"]+)">[^<]*<span>([^<>]+)<\/span><\/a>/g)].map(m=>m.slice(1)))
 }
 assert.equal(index.size,cols.size)
 const sections=html=>[...html.matchAll(/<section\b[^>]*class="episode"[^>]*>/g)].map((m,i,a)=>html.slice(m.index,a[i+1]?.index))
 const ids=new Set()
 let single=0,joined=0,articles=0
 function examine(s,file,all){
   const {id,title}=cols.get(file),h=s.split('>')[0],n=id.slice(1).padStart(2,'0')
   const external=attr(h,'data-article-id')
   assert.equal(attr(h,'data-key'),id,file);assert.equal(attr(h,'data-n'),n,file)
   assert.equal(attr(h,'data-file'),file,file);assert.equal(attr(h,'id'),'ep'+n)
   assert.equal(s.match(/class="chapter-intro">.*?<h2>(.*?)<\/h2>/)[1],title,file)
   if(id.startsWith('F'))assert.equal(external,'IY-FC-'+n,file+' identity')
   if(!all){
    const j=JSON.parse(sources.get(file).match(/application\/ld\+json">([^<]+)<\/script>/)[1])
    assert.equal(j.identifier,external,file+' schema')
    if(external){assert(!ids.has(external));ids.add(external)}
   }
   if(external)articles++
   const post=s.match(/<details open id="post(\d*)">[\s\S]*?<\/details>/)
   assert(post&&post[1]===(all?n:''),file+' post')
   const cells=panels(s).map(a=>{
    const img=a.match(/<img\b[^>]*>/g);assert.equal(img?.length,1,file)
    const url=attr(a.split('>')[0],'href'),src=attr(img[0],'src'),alt=attr(img[0],'alt')
    assert(url&&src===url&&alt?.trim()&&/^[\w.-]+$/.test(url)&&fs.existsSync(file.split('/')[0]+'/'+url),file+' comic src or alt')
    return [src,alt,attr(img[0],'srcset')]
   })
   assert(cells.length>0&&cells.length===(s.match(/class="panel"/g)||[]).length,file+' panels')
   if(all)joined+=cells.length;else single+=cells.length
   return {cells,external,post:post[0].replace(/id="post\d+"/,'id="post"')}
 }
 const sources=new Map()
 for(const b of books){
   const multi=b.chapters.length>1
   const chain=multi?sections(get(b.id+'/all.html')):[]
   if(multi){
    assert.equal(chain.length,b.chapters.length,b.id+' all')
    const toc=[...get(b.id+'/index.html').matchAll(/<a [^>]*data-toc="[^"]+"[^>]*>/g)].map(([tag])=>[attr(tag,'data-toc'),b.id+'/'+attr(tag,'href')])
    assert.deepEqual(toc,b.chapters.map(([,f])=>[cols.get(f).id,f]))
   }
   b.chapters.forEach(([,file],i)=>{
    const html=get(file),part=sections(html),{related}=cols.get(file)
    assert.equal(part.length,1,file);sources.set(file,html)
    const turn=part[0].match(/<div class="turn">[\s\S]*?<\/div>/)?.[0]
    assert(turn,file+' turn')
    const number=j=>String(j).padStart(2,'0')
    if(i+1<b.chapters.length){
      assert(turn.includes('href="'+number(i+2)+'.html"'),file+' next')
      assert(chain[i].match(/<div class="turn">[\s\S]*?<\/div>/)?.[0].includes('href="#ep'+number(i+2)+'"'),file+' joined next')
    }
    if(i&&b.id!=='time')assert(turn.includes('href="'+number(i)+'.html"'),file+' previous')
    const one=examine(part[0],file,false)
    if(multi)assert.deepEqual(examine(chain[i],file,true),one,file+' single vs series')
    const reasons=[...html.matchAll(/<a class="reason" href="\.\.\/([^"]+)">[^]*?<span>([^<>]+)<\/span><\/a>/g)].map(m=>m.slice(1))
    assert(related.length>=2,file);assert.deepEqual(reasons,related,file+' directional links')
    assert.deepEqual(index.get(file),related,file+' explore links')
   })
 }
 const t=get('time/index.html'),last=get('time/14.html'),series=get('time/all.html')
 assert(home.includes('十三回＋番外篇')&&t.includes('十三回＋番外篇')&&series.includes('十三回＋番外篇'))
 assert(/data-toc="Y14">[^]*?<small>番外篇<\/small>/.test(t),'bonus TOC')
 for(const s of [last,series])assert(/data-key="Y14"[^>]*><div class="chapter-intro"><small>番外篇　／/.test(s),'bonus intro')
 for(const s of [t,last,series])assert.equal((s.match(/href="play\/"/g)||[]).length,1,'ferry')
 assert.equal((home.match(/href="time\/play\/"/g)||[]).length,2)
 const urls=[]
 for(const f of paths){
   const s=get(f),url=site+f.replace(/index\.html$/,'')
   assert.equal(s.match(/<link rel="canonical" href="([^"]+)"/)?.[1],url,f)
   const og=s.match(/property="og:image" content="([^"]+)"/)?.[1]
   assert(og?.startsWith(site)&&fs.existsSync(new URL(og).pathname.slice(1)),f+' preview')
   if(s.includes('application/ld+json')){
    const j=JSON.parse(s.match(/application\/ld\+json">([^<]+)<\/script>/)[1])
    assert.equal(j.url,url,f);assert.equal(j.image,og,f)
   }
   if(!s.includes('name="robots" content="noindex'))urls.push(url)
 }
 const map=[...get('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
 assert.deepEqual(ordered(map),ordered(urls),'sitemap')
 return {books:books.length,chapters:ref.size,routes:trails.length,pairs:seen.size,articleIDs:articles,single,joined,sitemap:map.length}
}
module.exports={protectGrowth,attr,panels,files,digest,fingerprint,checkRevision,audit,start,expectBuild,commit}

// List input differences only. This never writes a lock, approves a change or guesses dependent outputs.
if(require.main===module){
 const [mode,dir]=process.argv.slice(2)
 assert(mode==='--diff'&&dir,'use --diff path/to/unchanged-baseline')
 const base=files(dir),now=files(),stamp=locked(dir)
 assert.equal(digest(base),stamp,'stale reference')
 const changes=diff(base,now)
 console.log(JSON.stringify({base:stamp,inputs:Object.fromEntries(changes.map(f=>[f,now.get(f)??null])),outputs:[]},null,2))
}
