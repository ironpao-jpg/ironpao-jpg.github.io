// 系列代號、資料夾、書名、書架短名、封面、分類、導讀、結尾、邀請
exports.books = [
['W','wednesday','星期三晚上七點','瑜珈老師走出新手村','cover.webp','教室裡外','上了一個小時的瑜珈，搭了三個小時的車。這堂課，接嗎？','下課了。這次，留一個晚上給自己，好嗎？','這個星期二，想留一點時間給自己嗎？'],
["F","first-class","新手必學瑜珈禮儀","新手必學瑜珈禮儀","01-01-13c416ef4e.webp","新手與教室禮貌","手摸不到腳趾，能不能來上瑜珈課？從第一次推門進來，讀到第二次來的時候，換妳帶人去拿磚。","第二次來上課，妳會站在門的哪一邊？","想先上一次課，再決定下個禮拜要不要來嗎？"],
['Y','time','瑜珈老師的惡性循環','瑜珈老師的惡性循環','01-01-2913897af.webp','教學與練習','兩個瑜珈老師，一直約不到時間練瑜珈。從一趟基隆代課，談到練習、收入，還有自己的課。','下個禮拜，你想留哪一堂課給自己？','留一點時間，一起練習。'],
['A','mat','下次，墊上見。','下次，墊上見。','01-01.webp','身體與選擇','老師說，在下犬式休息五個呼吸。手掌有話想說。','下一次回到墊上，你想先聽聽哪裡的聲音？','星期二晚上，留一點時間給自己。'],
['T','triangle','一招三角式，一段江湖事。','一招三角式','cover.jpg','體位法與流派','同一個三角式，換了一位老師，怎麼連手該放哪裡都不一樣？','如果今天沒有人拍照，你的手會放在哪裡？','想帶著你的三角式，來試試不同高度的瑜珈磚嗎？'],
['S','simple','越練越簡單','越練越簡單','cover.webp','練習與選擇','大休息前還有五分鐘。如果可以自己選，你想練什麼？','練了這麼久，有什麼事，你終於可以不用再做了？','如果你也想試試看，一堂可以自己做選擇的瑜珈課。'],
['G','gita','練瑜珈，讀《博伽梵歌》','博伽梵歌','01-01.webp','瑜珈經典','如果有一天，要你把箭射向當年教你拉弓的人，你射得出去嗎？','收起墊子，要回去面對的那件事，今天有什麼不一樣？','有些問題，可以先帶到墊上，陪自己坐一會兒。'],
['C','church','練了這麼久的瑜珈，我們走得出教堂嗎？','走出教堂','01-01.webp','師生與選擇','做個三角式，怎麼還得偷偷來？當年不喜歡被管的我，如今也當了老師。','下一次聽到熟悉的口令，你會想問老師什麼？','上課時，有哪一句口令，你一直很想舉手問一問？'],
["M","moments","練瑜珈的時候，我們都在想些什麼？","練瑜珈的時候","01-01-eb97cb31d5.webp","練習與日常","老師說，喜歡上禮拜那樣練習的請舉手。阿尼亞舉起了手。六個教室裡的小故事，從第一口呼吸聊到下課後的那杯咖啡。","下課了。你會回頭看看教室的角落嗎？","下個星期二，一起來上課嗎？"]
]
exports.routes=[
['老師一走過來，我怎麼就不敢休息了？','從最後一排的心情，到一塊墊高的磚，再到全班一起等的那幾個呼吸。','W2 T8 S5'],
['手放到地上，三角式就做對了嗎？','照片裡看不見手上的重量。順著錄影裡的呼吸，試著留意下一口氣，最後走到燈前。','T3 T6 T7 G8'],
['一句口令，到底要講幾次？','再教一次，少講一句，退後一步。換三堂課，聽聽學生想說的話。','W5 S6 C1'],
['到了七十歲，還能想學倒立嗎？','有人第一次想學，有人已經練了四十年。從年紀、難度，讀到觀察自己的人。','S4 S1 G7'],
['把結果放下，還得準備什麼？','從星期三的一堂代課，讀到戰場上的一支箭，再帶著這個問題回來備課。','W1 G3 G6'],
['想跟著老師做，也算自己選嗎？','先問一位選擇跟課的學生，再讀阿周那的疑惑，最後回到可以調整站距的教室。','S3 G11 C1'],
['練習結束了，生活裡還剩下什麼？','一次沒有倒數的前彎，一堂得說再見的課，還有大休息後重新睜開的眼睛。','S2 W8 G13'],
['老師說休息，誰還在出力？','從下犬式的手掌，到三角式的磚，再看看躺下以後還在偷看的眼睛。','A2 T3 S5 A6'],
['問了以後，等了多久？','從碰觸之前的那句話，讀到教室後排的回答，最後給身體一點安靜。','A7 W4 S6']
]

// Only include published volumes. Stable folder names preserve bookmarks and shared URLs.
// One main shelf per volume. The reading list is a separate selection.
const recommended = new Set(['wednesday','first-class','time'])
const primary = {
  wednesday:'當老師', 'first-class':'聊日常', time:'當老師',
  mat:'練動作', triangle:'練動作', simple:'練動作',
  gita:'讀哲學', church:'當老師', moments:'聊日常'
}
if([...recommended].some(id=>!Object.hasOwn(primary,id)||!/^[a-z0-9-]+$/.test(id)))throw Error('Invalid reading list')
function groups(id){
  if(!primary[id]) throw Error('Choose a primary shelf for '+id)
  return recommended.has(id) ? ['必讀',primary[id]] : [primary[id]]
}
const aliases = {
  wednesday:'瑜珈新手村 新手老師 師資班', 'first-class':'第一次上瑜珈課 初學者 教室禮儀 新手學生 瑜珈禮儀 純聊天',
  time:'接課 教課 跑課 瑜珈老師', mat:'墊子 課堂', triangle:'江湖 流派',
  simple:'體式 練習', gita:'經典 阿周那 奎師那', church:'規矩 師生', moments:'瑜珈日常 練習 呼吸法 感受 心情 手倒立 大休息 下課 咖啡'
}
function searchHead(list){
  const data=list.map(b=>({
    id:b.dir,title:b.name,short:b.short,topic:b.category,
    categories:groups(b.dir),alias:aliases[b.dir]||'',
    chapters:b.items.map(x=>[x.title,x.file,x.tag,x.desc])
  }))
  const files=new Map(list.flatMap(b=>b.items.map(x=>[x.id,x.file])))
  const trails=exports.routes.map(([title,,keys])=>[title,keys.split(' ').map(k=>{
    if(!files.has(k))throw Error('Unknown story '+k)
    return files.get(k)
  })])
  const json=(id,value)=>'<script type="application/json" id="'+id+'">'+JSON.stringify(value).replace(/</g,'\\u003c')+'</script>\n'
  return json('iy-books',data)+json('iy-trails',trails)+'<script defer src="story-search.js?v=iy-shelf-0101a"></script>\n'
}
exports.searchHead=searchHead
exports.shelfHead=list=>'<link rel="stylesheet" href="shelf.css?v=iy-shelf-0101a">\n'+searchHead(list)+
  '<script defer data-recommended="'+[...recommended].join(' ')+'" src="shelf.js?v=iy-shelf-r42"></script>\n'

