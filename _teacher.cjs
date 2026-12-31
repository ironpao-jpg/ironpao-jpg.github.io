'use strict'
// The card retains its existing /#about QR destination.
module.exports = {
  title: '認識老師｜林品翰（小鋼炮）',
  description: '我是林品翰，大家叫我小鋼炮。從健康行為到舒緩瑜珈，認識我的練習、教學與經歷，也可以下載月下渡者名片。',
  redirect: '<script>(()=>{function teacher(){if(location.hash==="#about")location.replace("about.html"+location.search)}teacher();addEventListener("hashchange",teacher)})();</script>',
  legacy: '<noscript><p id="about"><a href="about.html">認識老師 →</a></p></noscript>',
  // The interactive profile is maintained as a standalone page.
  html: require("fs").readFileSync(require("path").join(__dirname,"about.html"),"utf8")
}
