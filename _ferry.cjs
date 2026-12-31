'use strict'

const { registration } = require('./_classes.cjs')

const banner = `<section class="crossing">
  <picture>
    <source media="(max-width: 650px)" srcset="crossing-phone.webp" width="941" height="1672">
    <img src="crossing.webp" srcset="crossing-md.webp 1240w, crossing.webp 1860w" sizes="100vw" fetchpriority="high" width="1860" height="845" alt="月光照著湖面，船夫在船頭撐篙，一盞燈亮在你身旁。">
  </picture>
  <div class="poem">
    <small>一個瑜珈行者的 AI</small>
    <h1>瑜珈故事館</h1>
    <p>人生是一次渡河，<br>我們竟在這麼小的一艘船上相遇。</p>
    <div class="play-pair"><a href="#books">選一篇故事 <span aria-hidden="true">→</span></a><a href="time/play/" aria-label="跟船夫聊聊，進入瑜珈老師的惡性循環互動故事"><svg viewBox="0 0 28 24" aria-hidden="true"><path d="M3 10Q14 17 25 10Q21 18 14 18T3 10ZM9 12l5-8 5 8M2 21q3-2 6 0t6 0t6 0t6 0"/></svg>跟船夫聊聊</a></div>
  </div>
</section>`

const pierStyle = `<style id="iy-time-play">
.crossing .poem .play-pair{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;column-gap:clamp(20px,2.9vw,46px);row-gap:0}
.crossing .poem .play-pair a{gap:.52em;white-space:nowrap;letter-spacing:.07em}
.crossing .poem .play-pair a+a{color:#fffcf3}
.crossing .poem .play-pair a:hover{color:#ffcf78}
.crossing .play-pair svg{width:1.23em;height:1.23em;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
#time-game{margin:clamp(44px,5.5vw,84px) auto 0;scroll-margin-top:100px;container-type:inline-size}
#time-game .play-story{display:block;position:relative;isolation:isolate;overflow:hidden;border-radius:18px;color:#fff8ed;background:#061d39;box-shadow:0 23px 60px -32px #00111cbe}
#time-game .play-story:after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px #bedcf432;pointer-events:none}
#time-game .play-art{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
#time-game .play-art img{position:absolute;top:0;display:block;object-fit:cover;height:100%}
#time-game .play-water{left:0;width:93%;object-position:35% 36%;-webkit-mask-image:linear-gradient(90deg,black 45%,transparent 78%);mask-image:linear-gradient(90deg,black 45%,transparent 78%)}
#time-game .play-art:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#021a30cc,#02172c55 47%,#04172f04 65%),linear-gradient(#01112848,#04182e57 55%,#051c30de 96%);z-index:1}
#time-game .play-owner{right:0;width:51%;object-position:50% 0;z-index:2;-webkit-mask-image:linear-gradient(90deg,transparent,#000a 15%,black 26%);mask-image:linear-gradient(90deg,transparent,#000a 15%,black 26%)}
#time-game .play-copy{position:relative;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;min-height:338px;min-height:clamp(338px,38cqw,525px);padding:38px 6.25%;padding:clamp(32px,4cqw,52px) 6.25%;text-shadow:0 2px 18px #031929}
#time-game small{display:flex;align-items:center;gap:12px;color:#ffdc99;font-size:15px;font-size:clamp(13px,1.43cqw,17px);font-family:inherit;letter-spacing:.15em;margin-bottom:clamp(16px,2.35cqw,28px)}
#time-game small i{border-left:1px solid #ffdf9e88;height:.94em;transform:skew(-24deg)}
#time-game svg{stroke:currentColor;fill:none;stroke-linecap:round;stroke-linejoin:round;flex:none}
#time-game small svg{width:32px;height:17px;stroke-width:1.35}
#time-game h2,#time-game .play-reply{font:600 30px/1.45 var(--serif);font-size:clamp(25px,3.4cqw,44px);margin:0 0 0 -.5em;letter-spacing:.052em;text-wrap:balance}
#time-game .play-reply{color:#ffedc9}
#time-game .play-direction{margin:9px 0;color:#d6e6f2;font:400 17px/1.75 var(--serif);font-size:clamp(15px,1.68cqw,21px);letter-spacing:.06em}
#time-game .play-go{display:inline-flex;align-items:center;justify-content:center;gap:21px;margin-top:26px;margin-top:clamp(23px,3.2cqw,37px);min-height:50px;border-radius:40px;padding:12px 25px 12px 28px;text-shadow:none;color:#09243b;background:linear-gradient(119deg,#ffebbe,#ffd389);font-size:clamp(16px,1.6cqw,19px);line-height:1.45;font-weight:700;letter-spacing:.075em;box-shadow:0 6px 20px #030f2154}
#time-game .play-go svg{height:20px;width:26px;stroke-width:1.65}
@media(hover:hover) and (prefers-reduced-motion:no-preference){
  #time-game .play-go svg{transition:transform .2s}
  #time-game a:hover .play-go svg{transform:translateX(4px)}
}
@media(max-width:760px){
  #time-game .play-story{border-radius:15px}
  #time-game .play-copy{min-height:0;padding:clamp(185px,52vw,285px) 7.5% 26px}
  #time-game .play-art .play-owner{width:100%;height:clamp(212px,62vw,326px);-webkit-mask-image:linear-gradient(180deg,black 64%,transparent);mask-image:linear-gradient(180deg,black 64%,transparent)}
  #time-game .play-water{width:100%;object-position:left bottom;-webkit-mask-image:linear-gradient(0deg,#000,transparent 78%);mask-image:linear-gradient(0deg,#000,transparent 78%)}
  #time-game .play-art:before{background:linear-gradient(#05233b44,#05233bf5 50%,#06213acc 75%,#031a2bd6)}
  #time-game small{font-size:clamp(12px,3.35vw,15px);margin-bottom:14px;letter-spacing:.1em;gap:9px}
  #time-game small svg{width:25px}
  #time-game h2,#time-game .play-reply{font-size:clamp(20px,6.05vw,29px);letter-spacing:.02em}
  #time-game .play-direction{font-size:clamp(14px,3.85vw,17px);letter-spacing:.01em;line-height:1.7;margin:5px 0}
  #time-game .play-go{margin-top:21px;font-size:16px;min-height:46px;gap:16px;padding:10px 21px}
}
@media(max-width:360px){
  .crossing .poem .play-pair{column-gap:15px}
  .crossing .poem .play-pair a{font-size:14px;letter-spacing:.02em;min-height:44px}
  .crossing .play-pair svg{display:none}
  #time-game small{gap:7px;letter-spacing:.08em}
  #time-game small svg{width:22px}
}
</style>`

const pier = `<section id="time-game" aria-label="船夫的互動故事">
  <a class="play-story" href="time/play/">
    <div class="play-art" aria-hidden="true">
      <img class="play-water" src="crossing-md.webp" width="1240" height="563" loading="lazy" alt="">
      <img class="play-owner" src="time/play/oar8-08.webp" width="607" height="607" loading="lazy" alt="">
    </div>
    <div class="play-copy">
      <small><svg viewBox="0 0 36 16" aria-hidden="true"><path d="M1 9Q5 5 10 9T19 9T28 9T35 9 M8 7Q18 0 27 7 M9 11Q18 17 27 11"/></svg>瑜珈老師的惡性循環<i aria-hidden="true"></i>互動故事</small>
      <h2>「你要渡河嗎？」</h2>
      <p class="play-direction">船夫把槳往旁邊挪了挪。</p>
      <p class="play-reply">「上船吧，我送你。」</p>
      <span class="play-go">跟船夫聊聊<svg aria-hidden="true" viewBox="0 0 30 22"><path d="M2 11h25m-7-7 7 7-7 7"/></svg></span>
    </div>
  </a>
</section>`

const about = `<section id="about" aria-labelledby="hello">
  <div class="greeting">
    <small>認識老師</small>
    <h2 id="hello">我是林品翰，<br>大家叫我小鋼炮。</h2>
    <div class="moments">
      <img src="andy-lake.webp" width="768" height="1024" alt="小鋼炮在湖邊微笑，雙臂交疊，抬頭看向指尖。" loading="lazy">
      <img src="yoga-river.webp" width="960" height="640" alt="河岸草地上，小鋼炮和學員圍成一圈練習瑜珈。" loading="lazy">
      <img src="andy-harbor.webp" width="960" height="720" alt="小鋼炮在港邊的木棧台上練習前臂倒立。" loading="lazy">
    </div>
    <div class="reach"><a href="https://www.instagram.com/ironpao1224/" rel="noopener noreferrer">Instagram @ironpao1224 ↗</a><a href="https://www.threads.com/@ironyogai" rel="noopener noreferrer">Threads @ironyogai ↗</a></div>
  </div>
  <div class="bio">
    <p class="back-home">回內湖瑜珈。</p>
    <p>你也可以叫我 Andy。</p>
    <p>在台大和師大念書的時候，我學的是健康行為和行為改變理論。<br style="display:inline">那時候一直想知道，怎麼運動才健康？</p>
    <p>後來在研究所，埋頭苦讀沒能找到解開問題的智慧；<br style="display:inline">而是瑜珈課裡，慢慢找到讓心中狂躁消退的方法。</p>
    <p>目前唯一的公開課在 Funspace。<br><strong>舒緩瑜珈　每週二晚上 7:40</strong></p>
    <div class="class-links">
      <a class="message" data-enroll href="${registration}" rel="noopener noreferrer">報名請私訊 Funspace ↗</a>
      <a class="message" href="classes.html">看看這堂課 →</a>
    </div>
    <p class="availability">謝謝你的邀請。目前時間已排滿，暫時無法承接新的合作，還請見諒。</p>
  </div>
</section>`

const farewell = `<footer class="landing">
  <img loading="lazy" width="1585" height="992" src="landing-steps.4050061ec5e7.webp" alt="">
  <div>
    <p>船靠岸了。</p>
    <p>每一次的相遇，都是久別重逢。</p>
    <p>下一次，瑜珈墊上見。</p>
  </div>
</footer>`

function brand(prefix) {
  return `<span class="ferry-mark"><img src="${prefix}boatman.webp" width="400" height="267" alt=""></span><span class="wordmark">Ironyog<b>AI</b></span>`
}

module.exports = { banner, pierStyle, pier, about, farewell, brand }
