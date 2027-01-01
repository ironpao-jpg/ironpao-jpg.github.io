'use strict'
// Independent pages retain their public URLs. Read the generated file, never rewrite its markup here.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
const html=read('about.html')
const approved=JSON.parse(read('_teacher-reviewed.json'))
const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
const root='https://ironpao-jpg.github.io/'
const trim=s=>s.replace(/[\s｜]/gu,'')
const sha256=data=>require('node:crypto').createHash('sha256').update(data).digest('hex')
// Only these files may cross from the local CV build to the public site.
const deliverables=Object.freeze(['about.html','Andy-B-Moonlight.jpg','andy-harbor.webp',
  'andy-lake.webp','Andy-Lin-CV.pdf','Andy-Lin.vcf','andy-night.webp','andy-practice.webp',
  'boatman.webp','resume.webp','teacher-ink.js','yoga-river.webp'])
function verifyFiles(){
  assert.deepEqual(JSON.parse(read('_teacher-reviewed.json')),approved,'CV review changed during check')
  assert.deepEqual(Object.keys(approved.files).sort(),[...deliverables].sort(),'Unexpected CV file list')
  for(const file of [...deliverables,'about-og.jpg']){
    const p=path.join(__dirname,file)
    assert(fs.lstatSync(p).isFile(),'Expected regular CV file: '+file)
    assert.equal(sha256(fs.readFileSync(p)),file==='about-og.jpg'?approved.shareSha256:approved.files[file],
      'Unreviewed or stale CV file: '+file)
  }
  assert.equal(schema.author.jobTitle,approved.title)
  assert(approved.rows.length>0)
  compareRows(approved.rows)
  assert.deepEqual([...html.matchAll(/<dd data-entry-id="([^"]+)"/g)].map(m=>m[1]),
    approved.rows.map(row=>row[0]),'CV row IDs or order changed')
  return {rows:approved.rows.length,files:deliverables.length,share:1}
}
const scriptTag=/<script\b([^>]*)>[\s\S]*?<\/script>/gi
function refs(src){
  // Retain script src attributes without interpreting markup from JavaScript strings.
  const tags=src.replace(scriptTag,'<script$1></script>')
  const assets=JSON.parse(src.match(/const assets=(\{[^\n]+\}), \$=s=>/)[1])
  const files=Object.values(assets).filter(s=>!s.startsWith('data:image/'))
  for(const file of files)assert.match(file,/^[a-zA-Z0-9_.-]+\.(webp|jpg)$/)
  assert.match(tags,/<script src="teacher-ink\.js(?:\?[^"]*)?"/)
  return tags+files.map(f=>'<img src="'+f+'">').join('')
}
function compareRows(rows,fixture=approved){
  const ids=rows.map(row=>row[0])
  assert.equal(ids.length,new Set(ids).size,'repeated resume ID')
  assert.deepEqual(rows,fixture.rows,'resume IDs, categories, years, labels, text or order changed')
}
async function verify(p){
  verifyFiles()
  const rows=await p.locator('.unit dd').evaluateAll(nodes=>nodes.map(n=>[
    n.dataset.entryId,n.closest('section').dataset.group,n.parentElement.querySelector('dt').textContent,n.textContent]))
  compareRows(rows.map(([id,group,tag,txt])=>[id,group,trim(tag),trim(txt)]))
  const title=approved.title
  assert.equal(schema.author.jobTitle,title)
  assert.equal(schema.url,root+'about.html')
  assert.equal(schema.description,await p.locator('meta[name=description]').getAttribute('content'))
  assert.equal(schema.image,await p.locator('meta[property="og:image"]').getAttribute('content'))
  assert.equal(schema.image,await p.locator('meta[name="twitter:image"]').getAttribute('content'))
  assert.equal(new URL(schema.image).pathname,'/about-og.jpg')
  assert.equal((await p.locator('h1 .short').textContent()).split('·').pop().trim(),title)
  assert.equal((await p.locator('#resume small').first().textContent()).split('／').pop().trim(),title)
  const vcard=Buffer.from(html.match(/data:text\/vcard[^"]*;base64,([\w+/=]+)/)[1],'base64')
  assert.deepEqual(vcard,fs.readFileSync(path.join(__dirname,'Andy-Lin.vcf')))
  assert(vcard.toString().split(/\r?\n/).includes('TITLE:'+title))
  assert(!/^(?:TEL|EMAIL|ADR|NOTE|PHOTO)(?:[;:])/im.test(vcard.toString()))
  for(const [s,file] of [['#pdf','Andy-Lin-CV.pdf'],['#savePDF','Andy-Lin-CV.pdf'],['#saveCard','Andy-B-Moonlight.jpg']]){
    const node=p.locator(s).first()
    assert.equal(new URL(await node.evaluate(a=>a.href)).pathname,'/'+file)
    assert.equal(await node.getAttribute('download'),file)
    assert(fs.statSync(path.join(__dirname,file)).size>0)
  }
  assert.equal(await p.locator('#index button').count(),8)
  assert.equal(await p.locator('.unit dd:visible').count(),approved.rows.length)
}
module.exports={title:schema.name,description:schema.description,html,refs,verify,compareRows,verifyFiles,deliverables,sha256,
  redirect:'<script>(()=>{function teacher(){if(location.hash==="#about")location.replace("about.html"+location.search)}teacher();addEventListener("hashchange",teacher)})();</script>',
  legacy:'<noscript><p id="about"><a href="about.html">認識老師 →</a></p></noscript>'
}
