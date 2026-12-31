/* Shared by the bookshelf and the story index. Only published titles,
   summaries, tags, aliases and reading routes are searched. */
(() => {
 'use strict';
 const read=id=>JSON.parse(document.getElementById(id).textContent);
 const books=read('iy-books'), routes=read('iy-trails');
 function norm(value){
   return value.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{Z}\s]/gu,'')
     .replace(/瑜伽/g,'瑜珈').replace(/晚到/g,'遲到').replace(/課堂禮儀/g,'教室禮儀')
     .replace(/星期3/g,'星期三').replace(/新手村老師/g,'新手老師');
 }
 const entries=books.flatMap(b=>{
   const series=[b.title,b.short,b.topic,...b.categories,...b.alias.split(/\s+/)].map(norm);
   return b.chapters.map(([title,file,tag,summary],i)=>({
     b,i,file,name:norm(title),series,body:[tag,summary].map(norm)
   }))
 });
 function search(q,group='全部'){
   const raw=norm(q), terms=q.trim().split(/\s+/).map(norm).filter(Boolean);
   if(!raw)return {results:[],active:false};
   const route=routes.find(([title])=>norm(title)===raw);
   const ranked=[];
   // Interpret a question only when both the concern and the question are present.
   const first=/^(?:我|我的)?(?:身體|筋|筋骨)?(?:很|太|超|好)?(?:硬|僵硬|不夠軟|不柔軟)(?:也|還|還是)?(?:能|可以)(?:來|去)?(?:上|練|學)瑜珈(?:課)?(?:嗎|嘛)?$/.test(raw);
   const commute=/^(?:去)?(?:基隆代課|代課基隆)$/.test(raw);
   for(const item of entries){
     const {b,i,file,name,series,body}=item;
     if(group!=='全部'&&!b.categories.includes(group))continue;
     let why='',weight=0;
     if(route){
       weight=route[1].indexOf(file);
       if(weight<0)continue;
       why='主題路線';
     }else if(raw===norm(b.title)||raw===norm(b.short)){weight=-1;why='系列'}
     else if(terms.every(q=>name.includes(q))){why='篇名'}
     else if(terms.every(q=>series.some(s=>s.includes(q)))){weight=1;why='系列與分類'}
     else if(terms.every(q=>[name,...body,...series].some(s=>s.includes(q)))){weight=2;why='內容與標籤'}
     else if(first&&b.id==='first-class'&&i===0){weight=3;why='新手選課'}
     else if(commute&&[name,...body].some(s=>s.includes('基隆'))&&[name,...body].some(s=>s.includes('代課'))){weight=3;why='內容與標籤'}
     else continue;
     ranked.push({b,i,file,weight,why});
   }
   ranked.sort((a,b)=>a.weight-b.weight);
   return {results:ranked,active:true,route:route&&ranked.length?{name:route[0],href:'explore.html#path'+(routes.indexOf(route)+1)}:null};
 }
 window.IYSearch=Object.freeze({search});
})();
