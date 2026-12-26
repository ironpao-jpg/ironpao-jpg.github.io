'use strict'

const registration = 'https://www.instagram.com/funspace202009/'

function classes() {
  return `<main id="main" class="wide classes">
  <section class="lesson">
    <div>
      <small>小鋼炮的瑜珈課</small>
      <h1>舒緩瑜珈</h1>
      <p>目前唯一的公開課在 Funspace。<br><strong>每週二晚上 <time datetime="19:40">7:40</time></strong></p>
      <p>「老師，手一定要碰到地板嗎？」<br>我會先拿一塊瑜珈磚過來。<br>換個高度，再試一次。<br>剛剛那一口氣，有沒有比較好吐？</p>
      <a class="start" data-enroll href="${registration}" rel="noopener noreferrer">報名請私訊 Funspace ↗</a>
    </div>
    <img src="yoga-river.webp" width="960" height="640" alt="小鋼炮在河岸草地帶領團體瑜珈練習">
  </section>
  <section class="questions">
    <h2>第一次來練習</h2>
    <details open>
      <summary>身體很硬，可以來嗎？</summary>
      <p>可以。上課時，我們會用瑜珈磚或椅子，找一個今天做得到、也能好好呼吸的位置。</p>
    </details>
    <details>
      <summary>跟不上大家，能停下來嗎？</summary>
      <p>可以。想休息就休息，也可以先看看，下一輪再跟上。<br><a href="simple/05.html">讀讀阿尼亞怎麼練習休息 →</a></p>
    </details>
    <h2>想一起上課嗎？</h2>
    <p>報名、名額與費用，請直接私訊 Funspace 的 Instagram。</p>
    <blockquote id="request">Funspace 你好，我想報名小鋼炮老師每週二晚上 7:40 的舒緩瑜珈。請問還有名額嗎？費用多少、怎麼報名呢？</blockquote>
    <button type="button" data-copy="request" hidden>複製詢問範例</button>
    <a class="go" data-enroll href="${registration}" rel="noopener noreferrer">私訊 @funspace202009 ↗</a>
    <h2>關於合作邀請</h2>
    <p>謝謝你想到我。目前的時間都排滿了，暫時無法接下新的合作，還請見諒。</p>
    <p><a href="index.html#about">回首頁認識小鋼炮 →</a></p>
  </section>
</main>`
}

module.exports = { classes, registration }
