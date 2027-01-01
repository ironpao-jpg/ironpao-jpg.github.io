/* The homepage anchors are canonical. No network calls or new reader records. */
(() => {
'use strict';
const root = document.getElementById('books');
if (!root || !window.HTMLDialogElement || !('showModal' in HTMLDialogElement.prototype) || root.dataset.enhanced) return;
const source=document.getElementById('iy-books');
if (!source || !window.IYSearch) return;
const catalog=JSON.parse(source.textContent);
const grid = root.querySelector('.book-grid'), label = root.querySelector('.shelf-label');
const pick = root.querySelector('.pick');
const nodes = [...grid.querySelectorAll('a[data-volume]')];
// A future book keeps its normal series link before the chapter index is refreshed.
if(!pick || nodes.some(n=>!n.querySelector('.caption strong') || !n.querySelector('.caption > span')))return;
const books=nodes.map(n=>{
 const id=n.dataset.volume,title=n.querySelector('strong').textContent;
 return catalog.find(b=>b.id===id) || {id,title,short:title,alias:'',topic:'',categories:[],chapters:[]}
});
const known=books.every(b=>b.chapters.length>0);
const orderedIds=document.currentScript?.dataset.recommended?.trim().split(/\s+/)||[];
const recommendedBooks=books.filter(b=>b.categories.includes('必讀'));
const must=[...recommendedBooks];
const rank=new Map(orderedIds.map((id,i)=>[id,i]));
// Reorder only when membership agrees. Cached older HTML can still use its own catalog.
if(rank.size===must.length&&rank.size===orderedIds.length&&must.every(b=>rank.has(b.id)))must.sort((a,b)=>rank.get(a.id)-rank.get(b.id));
const cardFor=new Map(books.map((b,i)=>[b,nodes[i]]));
const needsSort=must.some((b,i)=>recommendedBooks[i]!==b);
let inReadingOrder=false;
const make=(tag,c,t)=>{const el=document.createElement(tag);if(c)el.className=c;if(t!=null)el.textContent=t;return el};
const link=(href,c,t)=>{const a=make('a',c,t);a.href=href;return a};
const paths={
 search:'M20.6 20.6l-5.2-5.2 M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 close:'M5 5l14 14M19 5L5 19',next:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',
 arrow:'M3 12h17m-6-6 6 6-6 6', turn:'M12 3v17M3 4q4-1 9 2 5-3 9-2v14q-4-1-9 2-5-3-9-2Z'
};
function icon(key){
 const el=document.createElementNS('http://www.w3.org/2000/svg','svg');
 el.setAttribute('viewBox','0 0 24 24');el.setAttribute('aria-hidden','true');
 const line=document.createElementNS(el.namespaceURI,'path');line.setAttribute('d',paths[key]);el.append(line);return el
}
function control(name,key,fn){
 const b=make('button','sh-btn');b.type='button';b.setAttribute('aria-label',name);b.title=name;
 if(key)b.append(icon(key));b.addEventListener('click',fn);return b
}
const categories=['全部','必讀','聊日常','練動作','當老師','讀哲學'];
const dataKey='iyShelfV2';
let saved={};
try{saved=history.state?.[dataKey]||{}}catch{}
const previousGroups={'師生必讀':'必讀','墊上練習':'練動作'};
if(previousGroups[saved.group])saved={...saved,group:previousGroups[saved.group]};
let list=saved.mode==='list',group=categories.includes(saved.group)?saved.group:'全部',page=Number.isInteger(saved.page)?saved.page:0;
let cap=8,openBook=null;
const tools=make('div','sh-tools');
const switcher=control('切換成書單','list',()=>{list=!list;render()});
const find=control('搜尋故事','search',()=>openSearch(true));
const closeFind=control('關閉搜尋',null,()=>openSearch(false));closeFind.textContent='取消';
const form=make('form','sh-find');form.setAttribute('role','search');form.hidden=true;
const query=make('input');query.type='search';query.placeholder='找書名、篇名或關鍵字';query.setAttribute('aria-label',query.placeholder);query.autocomplete='off';query.enterKeyHint='search';
form.id='shelf-find';find.setAttribute('aria-controls',form.id);find.setAttribute('aria-expanded','false');
form.append(icon('search'),query,closeFind);
const edition=document.querySelector('meta[name="iy-context"]')?.content;
let expand=!!edition&&saved.context===edition&&!!saved.query&&performance.getEntriesByType('navigation')[0]?.type==='back_forward';
let composing=false,rendered='',loadingContext=false;
function commit(){
 if(!form.hidden&&query.value!==rendered){expand=false;page=0;render()}
}
form.onsubmit=e=>{e.preventDefault();if(!composing)query.blur()};
query.addEventListener('compositionstart',()=>{composing=true;expand=false;rendered=null});
query.addEventListener('compositionend',()=>{composing=false;commit()});
query.oninput=e=>{if(!composing&&!e.isComposing)commit()};
query.onkeydown=e=>{if(e.key==='Escape'&&!composing&&!e.isComposing&&e.keyCode!==229){e.preventDefault();openSearch(false)}};
function openSearch(on){
 form.hidden=!on;find.hidden=on;find.setAttribute('aria-expanded',String(on));
 if(on){query.focus({preventScroll:true})}
 else{composing=false;expand=false;query.value='';page=0;render();find.focus({preventScroll:true})}
}
const tabs=make('div','sh-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','依主題找書');
for(const c of categories){
 const b=control(c,null,()=>{expand=false;group=c;page=0;render()});b.textContent=c;tabs.append(b)
}
const amount=make('span','sh-count'), live=make('div','sh-live');live.setAttribute('role','status');live.setAttribute('aria-atomic','true');
const hits=make('div','sh-results');const none=make('div','sh-none');none.append(make('p','','沒找到故事，換個詞試試看。'));
const reset=control('回到全部作品',null,()=>{group='全部';query.value='';page=0;openSearch(false);tabs.firstChild.focus()});
reset.textContent='回到全部作品';none.append(reset);
const pager=make('div','sh-pages'),count=make('span');
const prev=control('上一頁','back',()=>turn(-1)),next=control('下一頁','next',()=>turn(1));pager.append(prev,count,next);
const panel=make('dialog','sh-panel');panel.setAttribute('aria-labelledby','sh-title');
const sheet=make('section','sh-sheet');panel.append(sheet);
const close=control('關閉目錄','close',()=>panel.close());
close.autofocus=true;
panel.addEventListener('click',e=>{if(e.target===panel)panel.close()});
panel.addEventListener('close',()=>{
 // A previous close can arrive after a second dialog has opened.
 if(panel.open)return;
 document.documentElement.classList.remove('sh-lock');
 const origin=openBook;openBook=null;
 // Native dialog focus restoration may already have run. Respect a newer choice.
 if(origin?.isConnected&&document.activeElement===document.body&&!origin.closest('[hidden]'))origin.focus({preventScroll:true})
});
const labelText=label.querySelector('h2');
tools.append(find,switcher);
label.replaceChildren(labelText,amount,tools);
label.after(form,tabs,live);
const more=make('button','iy-similar','試找相近情節');more.type='button';more.hidden=true;
more.onclick=()=>{if(!composing){expand=!expand;page=0;render()}};
const proof=make('p','iy-proof');proof.hidden=true;proof.setAttribute('aria-live','polite');
grid.after(more,proof,hits,none,pager);
root.append(panel);

const bookCount=b=>b.chapters.length===1?'單篇':b.id==='time'?'13 回＋番外':b.chapters.length+' 回';
const episodeName=(b,i)=>b.chapters.length===1?'單篇':b.id==='time'&&i===13?'番外':String(i+1).padStart(2,'0');
function storyRow(b,i,search){
 const [title,href,topic]=b.chapters[i],line=link(href,'sh-episode');
 const num=episodeName(b,i);
 line.append(make('span','sh-num',num));
 const text=make('span','sh-text');
 if(search)text.append(make('span','sh-context',b.short+'　·　'+topic+'　／　'+search));
 text.append(make('span','sh-name',title));line.append(text,icon('next'));return line
}
function artCopy(node){
 const copy=node.querySelector('.art').cloneNode(true);
 const img=copy.querySelector('img');img.loading='eager';img.alt='';copy.setAttribute('aria-hidden','true');return copy
}
function showBook(b,node){
 if(panel.open)return;
 openBook=node;
 const hero=make('div','sh-hero'),info=make('div');
 const title=make('h2','',b.title);title.id='sh-title';
 const blurb=node.querySelector('p').textContent;
 info.append(make('small','',(b.id==='wednesday'?b.short:b.topic)+'　·　'+bookCount(b)),title,make('p','',blurb));
 hero.append(artCopy(node),info);
 const actions=make('div','sh-actions');
 let recent=null;
 try{
  const items=Object.entries(JSON.parse(localStorage.getItem('iy:reader:2')||'{}').items||{})
    .filter(([id,m])=>window.IYCurrentStory?.(id,m)).map(([,m])=>m);
  recent=items.filter(it=>it?.pos>0&&!it.end&&b.chapters.some(ch=>ch[1]===it.file)).sort((a,b)=>b.time-a.time)[0]
 }catch{}
 const start=link(recent?recent.file+'#resume':b.chapters[0][1],'sh-start',recent?'繼續閱讀':b.chapters.length===1?'閱讀這篇':'從第一回開始');
 start.append(icon('arrow'));actions.append(start);
 if(b.chapters.length>1)actions.append(link(b.id+'/all.html','sh-all','整本連讀'));
 const chapters=make('div','sh-chapters');chapters.setAttribute('aria-label','挑一回讀');
 if(b.chapters.length>1)b.chapters.forEach((ch,i)=>chapters.append(storyRow(b,i,false)));
 const top=make('div','sh-topline');const byline=link(node.getAttribute('href'),'sh-toc',b.chapters.length===1?'單篇故事':'系列首頁');
 byline.prepend(icon('turn'));top.append(byline,close);
 sheet.replaceChildren(top,hero,actions,chapters);
 // Preserve the actual opener for native focus restoration, including touch.
 node.focus({preventScroll:true});panel.showModal();sheet.scrollTop=0;document.documentElement.classList.add('sh-lock');close.focus({preventScroll:true})
}
for(const [i,node] of nodes.entries()){
 const b=books[i];
 const name=node.querySelector('strong');
 name.textContent=b.short;
 if(b.id==='wednesday')name.replaceChildren(make('span','sh-break','瑜珈老師'),make('span','sh-break','走出新手村'));
 if(b.id==='first-class'&&b.short==='新手必學瑜珈禮儀')name.replaceChildren(make('span','sh-break','新手必學'),make('span','sh-break','瑜珈禮儀'));
 if(b.id==='time')name.replaceChildren(make('span','sh-break','瑜珈老師的'),make('span','sh-break','惡性循環'));
 if(b.chapters.length)node.querySelector('.caption > span').textContent=bookCount(b);
 node.querySelector('.caption b').replaceChildren(icon('next'));
 if(!b.chapters.length)continue;
 node.setAttribute('aria-label',b.title+(b.title.includes(b.short)?'':'，'+b.short)+'，'+bookCount(b)+'，查看簡介與目錄');
 node.setAttribute('aria-haspopup','dialog');node.querySelector('img').alt='';
 node.onclick=e=>{if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||e.button!==0)return;e.preventDefault();showBook(b,node)}
}
const feature=link(pick.querySelector('a').getAttribute('href'),'book sh-feature');
feature.setAttribute('aria-label','小鋼炮選讀，'+pick.querySelector('h2').textContent+'，讀這四篇');
const cover=make('div','art sh-night');cover.setAttribute('aria-hidden','true');
const badge=make('span','sh-ribbon','✦');cover.append(badge);
const capText=make('div','caption');capText.append(make('strong','','小鋼炮選讀'),make('span','','精選 4 篇'));
feature.append(cover,capText);grid.append(feature);
function remember(focus=''){
 try{history.replaceState({...history.state,[dataKey]:{group,mode:list?'list':'grid',page,query:query.value,context:expand?edition:null,focus}},'')}catch{}
}
function render(){
 rendered=query.value;
 const useList=group==='必讀';
 const visible=useList?must:books.filter(b=>group==='全部'||b.categories.includes(group));
 // Keep keyboard order and visual order identical. Restore the overview on exit.
 if(needsSort&&inReadingOrder!==useList){
  const sequence=useList?must:books;
  for(const b of sequence)grid.insertBefore(cardFor.get(b),feature);
  inReadingOrder=useList
 }
 const hit=window.IYSearch.search(query.value,group,expand);
 const {results,active:searching,route,pending,offer,unavailable}=hit;
 proof.textContent=window.IYSearch.contextText?.(hit)||'';proof.hidden=!proof.textContent;
 window.IYSearch.hintButtons?.(hit,proof,query,value=>{if(composing)return false;query.value=value;page=0;render();return true});
 more.hidden=!offer;
 more.textContent=expand?'回到原版搜尋':'試找相近情節';
 more.setAttribute('aria-pressed',String(expand));
 loadingContext=!!pending
 const n=searching?results.length:visible.length;
 cap=searching?6:8;
 const end=Math.max(1,Math.ceil(n/cap));page=Math.max(0,Math.min(page,end-1));
 const selected=visible.slice(page*cap,(page+1)*cap);
 for(const b of tabs.children)b.setAttribute('aria-pressed',String(group===b.textContent));
 switcher.hidden=searching;switcher.title=list?'切換成封面':'切換成書單';switcher.setAttribute('aria-label',switcher.title);
 switcher.replaceChildren(icon(list?'grid':'list'),make('span','',list?'封面':'書單'));
 root.dataset.mode=list?'list':'grid';
 for(const [i,b] of books.entries())nodes[i].hidden=searching||!selected.includes(b);
 feature.hidden=searching||list||selected.length!==8||group!=='全部'||end>1;
 pick.hidden=searching||group!=='全部'||list;
 grid.hidden=searching||!n;
 hits.hidden=!searching||!n;
 hits.replaceChildren(...results.slice(page*cap,(page+1)*cap).map(({b,i,why})=>storyRow(b,i,why==='相關段落'?'相近篇目，請核對原文':why)));
 if(route)hits.prepend(link(route.href,'iy-route','主題路線　'+route.name+' →'));
 const choosing=hit.hint==='multiple'&&results.terms?.length===2;
 amount.textContent=choosing?'選個線索':searching?n+' 篇':n+' 部'+(known?' · '+visible.reduce((s,b)=>s+b.chapters.length,0)+' 篇':'');
 none.firstElementChild.hidden=choosing;
 none.firstElementChild.textContent=choosing?'':unavailable?'暫時無法補查，仍可用篇名或關鍵字搜尋。':'沒找到故事，換個詞試試看。';
 none.hidden=!!n||!!pending;pager.hidden=end===1;
 count.textContent=(page+1)+' / '+end;prev.disabled=page===0;next.disabled=page===end-1;
 live.textContent=choosing?'還有兩個線索可以選。':hit.expanded&&results.length?'找到一篇相近的故事，請核對原文。':unavailable?'暫時無法補查，仍可用篇名或關鍵字搜尋。':pending?'正在找相關段落…':(searching?'找到 ':'')+amount.textContent+(end>1?'，第 '+(page+1)+' 頁，共 '+end+' 頁':'');
 remember()
}
function turn(dir){
 page+=dir;render();
 const top=tabs.getBoundingClientRect().top;
 if(top<0||pager.getBoundingClientRect().bottom>innerHeight)root.scrollIntoView({block:'start',behavior:'instant'});
 const first=(hits.hidden?grid:hits).querySelector('a:not([hidden])');first?.focus({preventScroll:true})
}
if(typeof saved.query==='string'&&saved.query){form.hidden=false;find.hidden=true;find.setAttribute('aria-expanded','true');query.value=saved.query}
// Retain the last book or search hit in this history entry only.
root.addEventListener('click',event=>{
 const link=event.target.closest('a[href]');
 if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 const origin=panel.contains(link)?openBook:link;
 if(origin)remember(origin.getAttribute('href'));
},true);
function restoreFocus(){
 const waiting=window.IYSearch.ready?.();
 if(loadingContext&&waiting){const value=query.value;waiting.then(()=>{if(query.value===value&&!composing)restoreTarget()});return}
 restoreTarget()
}
function restoreTarget(){
 const href=history.state?.[dataKey]?.focus||saved.focus;
 if(!href)return;
 const target=[...grid.querySelectorAll('a'),...hits.querySelectorAll('a')].find(a=>!a.hidden&&a.getAttribute('href')===href);
 if(panel.open)panel.close();
 if(target)requestAnimationFrame(()=>{
  if(document.activeElement===document.body&&target.isConnected&&!target.closest('[hidden]'))target.focus({preventScroll:true})
 });
}
window.addEventListener('pageshow',e=>{
 if(e.persisted||performance.getEntriesByType('navigation')[0]?.type==='back_forward')restoreFocus()
});
window.addEventListener('iy-context-ready',()=>{
 if(!loadingContext)return
 if(composing){rendered=null;return}
 if(!form.hidden&&query.value&&rendered===query.value)render()
});

root.dataset.enhanced='true';
render();
})();
