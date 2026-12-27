'use strict'

const { registration } = require('./_classes.cjs')

const banner = `<section class="crossing">
  <picture>
    <source media="(max-width: 650px)" srcset="crossing-phone.webp" width="941" height="1672">
    <img src="crossing.webp" srcset="crossing-md.webp 1240w, crossing.webp 1860w" sizes="100vw" fetchpriority="high" width="1860" height="845" alt="月光照著湖面，渡者在船頭撐篙，一盞燈亮在你身旁。">
  </picture>
  <div class="poem">
    <small>一個瑜珈行者的 AI</small>
    <h1>瑜珈故事館</h1>
    <p>人生是一次渡河，<br>我們竟在這麼小的一艘船上相遇。</p>
    <a href="#books">選一篇故事 <span aria-hidden="true">→</span></a>
  </div>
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

module.exports = { banner, about, farewell, brand }
