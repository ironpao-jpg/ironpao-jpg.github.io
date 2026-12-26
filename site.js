'use strict';
const book=document.querySelector('[data-book]');
const resume=document.querySelector('[data-resume]');
try {
  if(book) localStorage.setItem('iy:'+book.dataset.book,book.dataset.chapter);
  if(resume) {
    const n=localStorage.getItem('iy:'+resume.dataset.resume);
    if(/^\d{2}$/.test(n)&&document.querySelector('ol a[href="'+n+'.html"]')){
      resume.href=n+'.html';
      resume.textContent='繼續閱讀第 '+n+' 回　→';
    }
  }
} catch(e) { /* Private browsing may disable storage. */ }
if(book){
  const progress=document.querySelector('#progress');
  function scrollProgress(){
    progress.style.width=Math.min(100,100*window.scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+'%';
  }
  addEventListener('scroll',scrollProgress,{passive:true});
  addEventListener('resize',scrollProgress);
  scrollProgress();
  document.querySelector('a[href="#post"]').addEventListener('click',()=>document.querySelector('#post').open=true);
  const panels=Array.from(document.querySelectorAll('.panel'));
  const box=document.querySelector('dialog');
  if(box && box.showModal){
    const pic=box.querySelector('img'),[close,prev,next]=box.querySelectorAll('button');
    let index=0,startX=0,startY=0;
    function show(i){
      if(i<0||i>=panels.length)return;
      index=i;
      pic.src=panels[i].href;
      pic.alt=panels[i].querySelector('img').alt;
      box.querySelector('span').textContent=(i+1)+' / '+panels.length;
      prev.disabled=i===0;next.disabled=i===panels.length-1;
    }
    panels.forEach((panel,i)=>panel.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey)return;
      e.preventDefault();show(i);box.showModal();document.body.classList.add('zoom');
    }));
    close.onclick=()=>box.close();
    box.onclose=()=>{document.body.classList.remove('zoom');pic.removeAttribute('src')};
    prev.onclick=()=>show(index-1);next.onclick=()=>show(index+1);
    box.onkeydown=e=>{if(e.key==='ArrowRight')show(index+1);if(e.key==='ArrowLeft')show(index-1)};
    pic.ontouchstart=e=>{startX=e.touches.length===1?e.touches[0].clientX:null;startY=e.touches[0].clientY};
    pic.ontouchend=e=>{
      if(startX===null||e.touches.length)return;
      const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;
      if(Math.abs(dx)>Math.max(50,Math.abs(dy)*1.5))show(index+(dx<0?1:-1));
    };
  }
}
