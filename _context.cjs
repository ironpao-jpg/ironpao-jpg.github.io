'use strict'
// Generated from the current public catalog only. Never scan a site directory for more sources.
const a=require('node:assert/strict'),crypto=require('node:crypto'),{panels,attr}=require('./_integrity.cjs')
const name='story-context.json'
const digest=s=>crypto.createHash('sha256').update(s).digest('hex')
const scrub=s=>s.normalize('NFKC').toLowerCase().replace(/\+1(?![0-9])/g,'加一').replace(/https?:\S+|#\S+|&(?:[a-z]+|#\d+);/gi,' ').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
function collect(get){
 const data=get('index.html').match(/id="iy-books">([^<]+)<\/script>/)[1]
 a.equal(data,get('explore.html').match(/id="iy-books">([^<]+)<\/script>/)[1])
 const rows=[]
 for(const b of JSON.parse(data))for(const [title,file] of b.chapters){
   a(/^[a-z0-9-]+\/(?:index|\d+)\.html$/.test(file),file)
   const page=get(file)
   a(!/name="robots"[^>]+noindex/i.test(page),file)
   const episode=page.match(/<section class="episode"[^>]*>/g)
   a.equal(episode?.length,1,file)
   a.equal(attr(episode[0],'data-file'),file)
   const id=attr(episode[0],'data-key')
   a(/^[A-Z]\d+$/.test(id))
   const post=page.match(/<details open id="post">([\s\S]*?)<\/details>/)[1]
   a(!/<(?:script|style|template|iframe|object|input)\b|<!--|\shidden\b|\sdata-private\b/i.test(post),file+' non-public markup')
   const text=[...post.matchAll(/<p>([\s\S]*?)<\/p>/g)].map(m=>m[1])
     .filter(p=>!/<a\b|aria-hidden|(?:https?:|www\.)|@|<img\b/.test(p))
     .map(p=>scrub(p.replace(/<[^>]*>/g,' '))).filter(Boolean)
   const comic=panels(page).map(m=>scrub(attr(m.match(/<img\b[^>]*>/)[0],'alt')))
   a(text.length&&comic.length,file+' missing text or comic')
   rows.push([id,file,[...new Set(text)].join(' '),[...new Set(comic)].join(' ')])
 }
 a.equal(new Set(rows.map(r=>r[0])).size,rows.length)
 a.equal(new Set(rows.map(r=>r[1])).size,rows.length)
 const bytes=JSON.stringify(rows)+'\n'
 return {bytes,version:digest(bytes),rows}
}
function stamp(s,version){
 const old=s.replace(/<meta name="iy-context" content="[a-f0-9]{64}">\n/g,'')
 a.equal(old.split('<title>').length,2)
 return old.replace('<title>','<meta name="iy-context" content="'+version+'">\n<title>')
}
function verify(get){
 const expected=collect(get)
 a(digest(get(name))===expected.version,'stale or unexpected story context data')
 for(const f of ['index.html','explore.html'])a(stamp(get(f),expected.version)===get(f),f+' index version')
 return expected.version
}
module.exports={collect,stamp,verify,name}
