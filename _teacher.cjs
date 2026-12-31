'use strict'
// The card retains its existing /#about QR destination.
module.exports = {
  title: '認識老師｜林品翰（小鋼炮）',
  description: '我是林品翰，大家叫我小鋼炮。從健康行為到正位瑜珈，認識我的練習、教學與經歷，也可以下載月下渡者名片。',
  head: '<link rel="stylesheet" href="about.css?v=moon1"><script defer src="about.js?v=moon1"></script>',
  redirect: '<script>(()=>{function teacher(){if(location.hash==="#about")location.replace("about.html"+location.search)}teacher();addEventListener("hashchange",teacher)})();</script>',
  legacy: '<noscript><p id="about"><a href="about.html">認識老師 →</a></p></noscript>',
  body: `<main id="teacher">
  <section class="iy-intro" aria-labelledby="hello">
    <div class="iy-wrap iy-deck">
      <div class="iy-hello">
        <p class="iy-kicker">認識老師</p>
        <h1 id="hello">我是林品翰，<br>大家叫我<span>小鋼炮</span>。</h1>
        <p class="iy-lede">你也可以叫我 Andy。<br>我教正位瑜珈，<span class="iy-age">也陪 50 歲以上的同學一起練習。</span></p>
      </div>
      <a class="iy-card" href="Andy-B-Moonlight.jpg" aria-label="放大月下渡者名片">
        <img src="andy-b-preview.webp" width="800" height="1000" fetchpriority="high" alt="林品翰的月下渡者名片。湖邊的小鋼炮抬頭看向指尖，金色小船停在月光下。">
      </a>
      <div class="iy-actions">
        <div class="iy-tools">
          <a class="iy-dl" href="Andy-B-Moonlight.jpg" download="Andy-B-Moonlight.jpg"><svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>下載名片 <span>JPG</span></a>
          <button id="iy-share" type="button" hidden><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V2m-5 5 5-5 5 5M6 10H4v11h16V10h-2"/></svg><span>分享介紹頁</span></button>
        </div>
        <div class="iy-social">
          <a href="https://www.instagram.com/ironpao1224/" rel="noopener noreferrer" aria-label="小鋼炮的 Instagram，ironpao1224">Instagram ↗</a>
          <a href="https://www.threads.com/@ironyogai" rel="noopener noreferrer" aria-label="IronyogAI 的 Threads">Threads ↗</a>
          <a href="Andy-Lin.vcf" download="Andy-Lin.vcf">加入通訊錄</a>
        </div>
        <p id="iy-status" role="status"></p>
      </div>
    </div>
  </section>
  <div class="iy-wrap">
    <section class="iy-story" aria-labelledby="neihu">
      <div class="iy-writing">
        <p class="iy-kicker">我的故事</p>
        <h2 id="neihu">回內湖瑜珈。</h2>
        <p>在台大和師大念書的時候，我學的是健康行為和行為改變理論。那時候一直想知道，怎麼運動才健康？</p>
        <p>後來在研究所，埋頭苦讀，沒能找到解開問題的智慧。倒是在瑜珈課裡，慢慢找到讓心中狂躁消退的方法。</p>
        <blockquote>「吃好吃的食物，<span>不如擁有好的胃口。」</span></blockquote>
        <p>我很喜歡吃東西，也很喜歡出去玩。對我來說，健康就是能夠好好享受生活。</p>
        <p>所以我把一路學來的健康與行為科學，帶進瑜珈教室。希望大家在課堂上能安靜下來，走出教室，還有體力去想去的地方，有胃口吃喜歡的東西。</p>
      </div>
      <figure>
        <a href="andy-harbor.webp" data-moment aria-label="放大港邊練習照"><img loading="lazy" width="960" height="720" src="andy-harbor.webp" alt="小鋼炮在港邊木棧台上練習前臂倒立，身後是晴朗的天空和水面。"></a>
        <figcaption>港邊的木棧台，也是我的練習場。</figcaption>
      </figure>
    </section>
    <section class="iy-record" aria-labelledby="record" id="experience">
      <div><p class="iy-kicker">個人簡歷</p><h2 id="record">一路走來</h2>
        <button id="iy-toggle" type="button" hidden>全部展開</button>
      </div>
      <div class="iy-cv">
        <details id="teaching" open>
          <summary>教學與經歷</summary>
          <dl>
            <div><dt>專長</dt><dd>正位瑜珈、寰宇瑜珈</dd></div>
            <div><dt>教學</dt><dd>50+ 正位瑜珈教師</dd><dd>力格運動健護中心正位瑜珈老師</dd><dd>瑜珈境 RYT 200 晨練老師</dd><dd>墾趣動、穎瑜珈及各區運動中心授課</dd></div>
            <div><dt>社群</dt><dd>台灣樂齡瑜珈協會成員</dd></div>
          </dl>
        </details>
        <details id="education">
          <summary>學歷</summary>
          <dl>
            <div><dt>2019–2022</dt><dd>國立臺灣師範大學｜健康促進與衛生教育碩士</dd></div>
            <div><dt>2013–2018</dt><dd>國立臺灣大學｜公衛系健康行為與社區科學學士</dd></div>
          </dl>
        </details>
        <details id="training">
          <summary>證照與專業訓練</summary>
          <dl>
            <div><dt>2025</dt><dd>寰宇瑜珈 UTT200</dd></div>
            <div><dt>2024</dt><dd>PCA 疼痛照護團體引導師</dd></div>
            <div><dt>2023</dt><dd>美國瑜珈聯盟 RYT 300</dd><dd>NASM-CES 運動矯正專家</dd><dd>Animal Flow Level 1</dd></div>
            <div><dt>2022</dt><dd>美國瑜珈聯盟 RYT 200</dd><dd>OK-FMTI 工具式筋膜鬆動術</dd><dd>TATHA-SMT 運動按摩技術員</dd></div>
            <div><dt>2021</dt><dd>健身 C 級指導員</dd></div>
          </dl>
        </details>
        <details id="workshops">
          <summary>研習與其他認證</summary>
          <dl>
            <div><dt>2024</dt><dd>《瑜珈療癒・生活轉化》工作坊，21 小時</dd><dd>瑜珈睡眠與身心復原工作坊，20 小時</dd></div>
            <div><dt>2023</dt><dd>台灣體育協會瑜珈乙級教練</dd><dd>卡波耶拉綬帶</dd></div>
            <div><dt>2022</dt><dd>瑜珈生活協會靈氣一、二級研習</dd><dd>CPR＋AED</dd></div>
            <div><dt>2020</dt><dd>合氣道黑帶</dd></div>
            <div><dt>2017</dt><dd>公共衛生核心能力認證</dd></div>
          </dl>
        </details>
        <details id="competition">
          <summary>比賽經歷</summary>
          <dl>
            <div><dt>2023</dt><dd>ASJJF 巴西柔術白帶成人 57.6 公斤組冠軍</dd><dd>ASJJF 巴西柔術白帶成人無道袍 56 公斤組冠軍</dd></div>
            <div><dt>2022</dt><dd>ASJJF 巴西柔術白帶成人 57.6 公斤組亞軍</dd><dd>ASJJF 巴西柔術白帶成人無道袍 62 公斤組亞軍</dd></div>
            <div><dt>2015</dt><dd>台大柔道新生盃冠軍</dd></div>
            <div><dt>2014</dt><dd>中正盃合氣道冠軍</dd></div>
          </dl>
        </details>
      </div>
    </section>
    <section class="iy-moments" aria-labelledby="life">
      <p class="iy-kicker">練習剪影</p><h2 id="life">教室裡，教室外。</h2>
      <div class="iy-photos">
        <figure>
          <a href="andy-practice.webp" data-moment aria-label="放大教室練習照"><img loading="lazy" width="1200" height="900" src="andy-practice.webp" alt="教室窗邊，小鋼炮一手撐地、一手越過頭頂，身旁放著一塊瑜珈磚。"></a>
          <figcaption>一個人的練習，窗邊的一張墊子。</figcaption>
        </figure>
        <figure>
          <a href="yoga-river.webp" data-moment aria-label="放大河岸團課照"><img loading="lazy" width="960" height="640" src="yoga-river.webp" alt="在河岸草地上，小鋼炮與學員圍成一圈，一起練習瑜珈。"></a>
          <figcaption>一群人的大休息，河邊的一片草地。</figcaption>
        </figure>
      </div>
    </section>
    <section class="iy-next" aria-labelledby="practice">
      <p class="iy-kicker">一起練習</p>
      <h2 id="practice">下一次，瑜珈墊上見。</h2>
      <p>目前唯一的公開課在 Funspace。<br><strong>每週二晚上 7:40　舒緩瑜珈</strong></p>
      <div class="iy-tools"><a class="iy-dl" href="classes.html">看看這堂課 →</a><a data-enroll href="https://www.instagram.com/funspace202009/" rel="noopener noreferrer">報名請私訊 Funspace ↗</a></div>
      <p class="iy-invite">謝謝你的邀請。目前時間已排滿，暫時無法承接新的合作，還請見諒。</p>
    </section>
  </div>
  <dialog id="iy-viewer" aria-label="相片檢視"><button type="button" aria-label="關閉相片">關閉 ×</button><img alt=""></dialog>
</main>`
}
