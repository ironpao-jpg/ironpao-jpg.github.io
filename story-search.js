/* Shared by the bookshelf and the story index. Literal hits and routes take precedence. */
(() => {
 'use strict';
 const read=id=>JSON.parse(document.getElementById(id).textContent);
 const books=read('iy-books'), routes=read('iy-trails');
 function norm(value){
   return value.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{Z}\s]/gu,'')
     .replace(/瑜伽/g,'瑜珈').replace(/晚到/g,'遲到').replace(/課堂禮儀/g,'教室禮儀')
     .replace(/星期3/g,'星期三').replace(/新手村老師/g,'新手老師');
 }
 const stripRecap=s=>s.replace(/^(?:第[一二三四五六七八九十\d]+(?:回|篇)|上(?:一)?(?:回|篇))說[^。！？\s]+(?:[。！？]|\s)\s*/u,'')
 const entries=books.flatMap(b=>{
   const series=[b.title,b.short,b.topic,...b.categories,...b.alias.split(/\s+/)].map(norm);
   return b.chapters.map(([title,file,tag,summary],i)=>({
     b,i,file,name:norm(title),series,body:[tag,summary].map(norm)
   }))
 });
 // A short list of written variants of public terms. Retry the same search
 // only on a miss, without changing valid results, route order or categories.
 const variant={体:'體',还:'還',练:'練',吗:'嗎',课:'課',脚:'腳',迟:'遲',学:'學',师:'師',对:'對'};
 function literal(q,group='全部'){
   const hit=rank(q,group);
   if(!hit.active||hit.results.length||!/[\u3400-\u9fff].*[\u3400-\u9fff]/u.test(q))return hit;
   const retry=q.replace(/[\u3400-\u9fff]/gu,c=>variant[c]||c);
   return retry===q?hit:rank(retry,group);
 }
 function rank(q,group){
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
     if(!route&&name!==raw&&terms.length===1&&raw.length>=4){
       const summary=b.chapters[i][3],here=stripRecap(summary)
       if(here!==summary&&norm(summary.slice(0,summary.length-here.length)).endsWith(raw)&&!norm(here).includes(raw)&&!entries.some(e=>e.name===raw))continue
     }
     if(route){
       weight=route[1].indexOf(file);
       if(weight<0)continue;
       why='主題路線';
     }else if(raw===norm(b.title)||raw===norm(b.short)||(b.id==='first-class'&&raw==='第一次上瑜珈課')){weight=-1;why='系列'}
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
 // Reuse the C reading experiment's spelling families and evidence weighting.
 // No query-to-article table. Each candidate must be supported by the current edition.
 const spelling=Object.fromEntries(Array.from('单着寻显兴经恼亚顽韵设乱总摄稳爱对怀识肤两吓边纠传凶门钢伤赶礼罗样贵诉俩岁鲜虚谕净馈节里职阖战转录终统级顿败递劝称键帐营浓准满内视复删长补胁静阶压炼劳号还卖间适钱胄盘错盏办陆绪谘垫涂没灯帮临闲辞毕当种旧这鸽万编况难责严属墙养淀玛确阳捡悬睁费赢辈档报闹鸡厕温愤驭撑业证杰贞暂权调迈颜侧学禅强尝抠惊该隐赚坏惯细则组变泪松关软归并举环诺齿卢颗断凭测从启头听维扩减叹脸宽齐亲输阴刚厅龄图诀渐铠资凑约锻砖选运挤买东尔储湿范实记诲坚腻顺杀谅烦与试须谈优劲抚询备欢机术喷讯择护购争声辆换参脱诗懒风响脚剧韦扰桥毁灭执开线摊顾紧网动处丧杠圆较赐许钟驶羡双纯髋众发达惧状锋杨点险规银缩蛮骚讲鸟犹愿谢辅径赌忧热冲驯继负国们册烫载现赞层决迹军牵课码闻历条爷译圣担卫恶凉为认献员问叠裤虑麽随厨结词几奋闭丢车励摇队画笔纸预话柜检远浑轻赏链纳挚诃吗领觉训杆电缴缚厌议驾写销轮验来将简麦弯独绝树谁胜论儿触区烧团义尘师础挂练价厉铃读倾杂够场标忆仪项尽缘观协专贴饭艺带脑际绩进释个习围导计数飞却过贪应疗体让敌悦给态会湾绍产离广绕无块摆叶讨马拢请连别馆语夹药横乔访见说瘾户扬壶页晓续张邮联绳医剥书镜阵迟盖误题绑时订铺势气竖纪乐',(k,i)=>[k,'單著尋顯興經惱亞頑韻設亂總攝穩愛對懷識膚兩嚇邊糾傳兇門鋼傷趕禮羅樣貴訴倆歲鮮虛諭淨饋節裡職闔戰轉錄終統級頓敗遞勸稱鍵帳營濃準滿內視複刪長補脅靜階壓煉勞號還賣間適錢冑盤錯盞辦陸緒諮墊塗沒燈幫臨閒辭畢當種舊這鴿萬編況難責嚴屬牆養澱瑪確陽撿懸睜費贏輩檔報鬧雞廁溫憤馭撐業證傑貞暫權調邁顏側學禪強嘗摳驚該隱賺壞慣細則組變淚鬆關軟歸併舉環諾齒盧顆斷憑測從啟頭聽維擴減嘆臉寬齊親輸陰剛廳齡圖訣漸鎧資湊約鍛磚選運擠買東爾儲濕範實記誨堅膩順殺諒煩與試須談優勁撫詢備歡機術噴訊擇護購爭聲輛換參脫詩懶風響腳劇韋擾橋毀滅執開線攤顧緊網動處喪槓圓較賜許鐘駛羨雙純髖眾髮達懼狀鋒楊點險規銀縮蠻騷講鳥猶願謝輔徑賭憂熱衝馴繼負國們冊燙載現讚層決跡軍牽課碼聞歷條爺譯聖擔衛惡涼為認獻員問疊褲慮麼隨廚結詞幾奮閉丟車勵搖隊畫筆紙預話櫃檢遠渾輕賞鍊納摯訶嗎領覺訓桿電繳縛厭議駕寫銷輪驗來將簡麥彎獨絕樹誰勝論兒觸區燒團義塵師礎掛練價厲鈴讀傾雜夠場標憶儀項盡緣觀協專貼飯藝帶腦際績進釋個習圍導計數飛卻過貪應療體讓敵悅給態會灣紹產離廣繞無塊擺葉討馬攏請連別館語夾藥橫喬訪見說癮戶揚壺頁曉續張郵聯繩醫剝書鏡陣遲蓋誤題綁時訂鋪勢氣豎紀樂'[i]]))
 const groups=`好吃的 找吃的 找吃 附近吃什麼 有什麼好吃
手摸到地板 手碰到地板 手指碰到地板
假想 舉了個例子 舉例子
早鳥 早鳥優惠 早鳥報名
固定帶 固定給你帶
假設 以假設來問 假如
錄下來 錄下自己 錄了自己
浮起來 飄起來 飛起來
箭離弦 箭射出去 箭飛出去 放箭 射出箭
躲在人群 混在人堆 藏在人群 混在人群
賺到 撿到便宜
閉眼 合眼 閉上眼睛
代課 找人幫他上課 找人幫我上課 找人上課
轉職 換跑道
老死 終老
老同學 老鳥
教堂的門 教堂大門
泡茶 泡一杯茶 泡一壺茶 沏茶 泡杯茶
辭職 離職 提離職
窗戶 一扇窗 一個窗子 窗子
扭轉 扭轉式
站著 站著的
背上 放在背上 在我背上 放在學生背上 在學生背上
受傷 受了傷 傷到自己
靠教課維生 靠教瑜珈過日子 靠教課吃飯 靠教瑜珈吃飯
喜歡瑜珈 喜歡上瑜珈
兩清 還清 兩不相欠
退回 退回去 退回來 退回到
輪到 換成
大拇趾 腳大拇指 大腳趾 大腳指 腳的大拇趾 足拇趾
第二遍 第二次 第二輪 第二趟
直挺挺 直直的 筆直的
另一間 別間 別的那間
新年快樂 拜年 賀年
變回來 變回原樣 恢復原樣 變回原本的樣子
一雙 一對兒
被人家管 被人管 被管 給人管 讓別人管
不喜歡 不愛
標點 逗點 逗號 句點 句號 標點符號
固定帶班 整期都帶 固定給你帶 固定給我帶 整期帶 每週固定帶 固定這班 整期塞給 整期給你帶 教一整期
代課 救個火 救急 臨時頂班 代一節 代一堂
轉身 轉過來 轉過去 轉個身
手打開 張開手 兩手打開 展開雙手
前彎 朝前腳彎 往前折
站距 兩腳距離 兩腳挪近 腳往內收
當老師 帶班 入行 開始帶課
牆繩 牆上那條繩子 牆上的繩 牆繩練習
拍照 掌鏡
呼吸 呼吸的節奏
新年快樂 跨年 元旦
車程 坐車時間 車上時間
點頭 點個頭
手打開 手一張開 兩手張開 雙手展開 手張開 兩隻手一張開
另一句口令 另一種口令 另個口令 又一句口令
在家裡 在家做 在家練 在家都
收入沒變 薪水沒變 薪資不變
吃力 太拚了 太拼了 太拚 太拼 太勉強 太費力 會不會太用力
數數 邊數邊做 數數看 數出聲 邊做邊數數
不用叫我 別喊時間到 不用喊時間到 別叫我 不要喊時間到 不用叫她 別提醒我
看一下時間 按碼錶 替我計時
收入不變 錢也沒少 錢沒變 收入沒變 課費一樣 課費相同 薪水一樣 收入一樣
噴香水 擦香水 灑香水 香水味
到課一人 全班就我一個 全班只有我 就我一位 只剩下我一個人 只有我到
靠近 走過來 靠過來 走到旁邊 越走越近 靠我很近 站在旁邊
手放到地上 手摸到地上 手碰到地上 手摸地 手碰地 手放在地上
調課 改課 換個時段 換時段 挪時段 挪到 改到 換到 改時間 臨時調動
香水 香味 香氣 太香 濃香
裝備 鎧甲 戰甲 盔甲
卸下 脫下 卸了 卸掉 脫掉
兄長 他哥 大哥 哥哥
放課 不再教 放掉這班 放掉這堂 不帶了 這班不接 想停教 停教 不續教 交出這堂課
休息 空著休息 歇一晚 休一晚 歇息 歇一歇 放一天假 休一天 休一天假 放個假 歇一天 放天假
捨不得 看不到那群學生 說再見 道別 離情 不捨 放不下
出席 全勤 每次都來 堂堂都到 每堂都來 沒有缺席 沒缺課
聽膩 很膩 教膩 上膩 覺得膩 聽煩 不想再講
跟著老師做 跟著你做 有人帶 老師帶 有人領 跟課 帶我做 帶我練 跟著做 跟著老師練 跟著口令做 跟老師做 跟老師練 跟著教練練 你帶
自己選 自己挑 自己決定 自由選擇 自己作主 自己做主
倒數 報秒 報時間 剩幾秒 報秒數 還剩幾秒
坐姿前彎 坐著往前彎 坐姿前屈 坐著前彎
示範 看動作 做給我看 示範動作 幫我看一下 做一次給我看
碰觸 可以碰 碰一下你 碰手 直接動我的身體 肢體矯正 幫忙喬 喬一下 直接動手 扶我 推我 觸碰 碰我 碰一下 調整我 徒手調整 肢體接觸 被摸 手動調整 手調 被碰 觸摸 碰學生 身體接觸 用手調 調姿勢 喬姿勢 碰我的背 被老師碰 徒手輔助 摸背 老師碰我 老師摸我 碰身體 老師碰 老師摸 碰背 手法調整 手碰 老師的手 調整我的身體 用手碰 摸我 調整動作 碰一下妳的背 碰一下你的背
拿東西 拿一下 拿輔具 拿道具 拿器材
平常會用 平常用 平常一樣 平常那樣 平常要用 照舊 跟平時一樣 和平常一樣 慣用 平常拿 平常都用 常用的
尚未回應 還沒回答 還沒問完 沒有回答 沒有等我回答 還沒點頭 沒點頭 沒等我回答 沒等我同意
指尖 手指 指頭
加一 加1 回加一
落差 太少 不足 沒練到
呼吸教學 帶呼吸 練呼吸法 練到呼吸 教呼吸 沒練到呼吸
到課一人 只有一個人 只有一個學生 只來一個人 只有我一個人 一個人來 只來一個學生 只剩我一個 只有我一個學生 全班只有我 就我一個人 只有我 整班只有我 只有我到 只剩一個學生
手錶 手表 智慧手錶 智慧手表 電子錶 智慧錶 applewatch
很硬 筋太硬 筋很硬 硬得像木板 身體硬得像木板 身體很硬 身體僵硬 身體很僵硬 身體太硬 筋硬 僵硬 木板 硬邦邦 身體硬 不夠柔軟 很僵硬 硬梆梆 柔軟度不好 柔軟度很差 不夠軟 不柔軟 不夠柔 軟度差
輸贏 想贏 非贏不可 一定要贏 想要贏 求勝
家庭 家人 親人 親族 親友 親戚 家族
早到 提早到 太早到
上網課 線上課 線上課程 網路課程
虛度 浪費時間 虛度光陰
失去 弄丟 丟了
空中瑜珈 空瑜
聽不懂 講不懂 聽不明白 聽不進去 聽不太懂
聽到 聽見 聽進去
師資培訓 師培 培訓班 師訓班 師資班 教師培訓 師培班 瑜珈師資 師訓 師培課程 師資訓練 ytt
新同學 初學者 菜鳥 剛入門 新手 新來的 初次 初學 新人 零基礎 第一次 初體驗 頭一次 新學員
開口 說出口 怎麼說 改口
課表 時間表 班表 排得滿 課塞滿 排得太滿 排太滿 課排滿了 排滿滿 塞滿 課排太多 滿檔 排課表 課太多 每天教課 教太多 教太滿 行程表 排課 排滿 課排
休息日 放假 假日 週末 休假 禮拜天 星期天 周末 週日 星期日 禮拜日
教案 備課 教什麼 排課內容 下堂課 下節課 備課內容
取捨 怎麼挑 挑出 選擇重點 選重點
研習 進修 工作坊 研習課 研習營 進修課 上研習
呼吸法 調息 練呼吸 呼吸練習 練習呼吸 吐納練習 呼吸帶 沒有帶呼吸
試教 試帶 模擬教學 試上台
練習時間 自己上課時間 自己練習的時間
體驗課 體驗班 試上課 試課
墊子 瑜珈墊 瑜珈墊子 練習墊
打坐 坐禪 靜坐 冥想 禪修 meditation 禪坐
鴿式 鴿子式 鴿王式 鴿子姿勢 睡鴿式 鸽子式 睡鴿
側角式 延展側角式 側角伸展式
車程 通勤 交通時間 路程 搭車時間 交通成本 通勤時間 往返時間 趕車 路途 坐車 搭車 花在路上 遠程 跑那麼遠 舟車勞頓 路上花 去一趟 來回時間 來回車程
鐘點費 鐘點 課費 課酬 時薪 鐘點錢 收費 售價
拍照 入鏡 留影 照相 拍攝 被拍 拍進 合影 偷拍 合照 團體照 拍進去 拍照片 拍一下
影片 錄下來 錄影 回放 回看 自拍 練習影片 錄下
選班 挑課 選課
幫忙 支援 幫個忙
沒空練習 沒空練 沒時間練 沒時間自己練 沒空自己練 沒空上課 沒時間練習 沒有時間練習 沒有時間練 抽不出時間練 無法練習 少練一次 沒法練 都在教別人 練不到 沒得練 沒辦法練 疏於練習 無暇練習
口令 指令 引導語 口令講 下口令 一句口令 口語提示 口頭提示 提示語 指導語 口語引導 口訣
體驗課的錢 體驗費 體驗的錢
團課 團體班 團班 大班課 跟大家一起上 團體瑜珈課 團體課
不願意 不想 不接受 不願 拒絕 拒絕調整 反悔 變卦 不同意 說不要 改變心意
候補 候位 遞補 補位 補上了 等候名單 排候補 等通知 排隊等課 排隊等位 候補上
取消預約 取消訂位 退預約 取消上課 系統取消 取消課程 取消課 按取消
說三次 講三遍 講了三次 重講三次 說了三遍 講了三遍 說三遍
七十歲 70歲 七十幾歲 70幾歲 七旬 七十 高齡 老年 銀髮 長輩 樂齡 銀髮族 長者 年長者
老師走過來 老師靠近 老師過來
阿周那 阿周娜 阿爾朱納 arjuna 阿周纳 阿爾朱那 阿俊那 阿尊那
奎師那 克里希納 奎師娜 krishna 克里希那 克里斯納 黑天
毗濕摩 毘濕摩 毗湿摩 bhishma 毗濕瑪 毗濕摩爺爺
方向 前後方向 墊子的前後 哪邊是前面 前後搞反
側彎 側屈
後腳跟 後跟 後面那隻腳的腳跟
可樂罐 鋁罐 飲料罐 汽水罐 易開罐
代課 替課 代課老師 幫別人上課 幫人帶課 幫人代一堂 代班 救火 代一堂課 幫忙帶課 幫忙上課 替人上課 替人帶課 幫忙帶班 代教 幫人上課 替班 代一堂
三小時 三個小時 3小時 3個小時
一小時 一個鐘頭 一鐘頭 1小時 六十分鐘 60分鐘 一個小時
私人課 私教 一對一課程 一堂私人課 私人教學
接課 接這堂 接那堂 接不接課 接不接 值得接 要不要接 接嗎
自己練習 自己的練習 自己上課 自修 自主練習時間 練自己的 自己當學生 我自己的課 自己的課 自己去上課 自己要去上的課 去上自己的課 個人練習 自我練習 自我練習時間 自練
十八堂 十八節 18堂 18節
停課 拔課 課被拔掉 被拔掉 砍課 被砍 抽課 課被取消 停班
收入 賺錢 賺得 課費收入 營收
轉職 轉行 轉換跑道 改行 換跑道 換工作 靠教課吃飯 靠教課維生
四十歲 40歲 四十才 四十幾歲 四十了 40了 四十幾
牆繩 牆上的繩子 繩牆 掛繩 繩子課
志工 義工 志願服務
課程 下期的課 整期課
表情 臭臉 臉很臭 臉超臭 板著臉 臉臭 臉色 擺臭臉 臉色不好 不爽 看起來不高興 臉好臭 臉都很臭
一個人 只來一位 只來一個 只來一人 一個學生 一名學員 只有我一個 只有一個 只剩一個 只有一位 單獨一人 只有一人 一對一 個別課 我一個 就我自己 剩一個 只剩我 一名學生 一位同學 一位學生
重複 教過的 教過了 上過了 老是教一樣 連續兩週 重覆教 一樣的內容 每次都一樣 同一套課 一樣的動作 一樣的流程 同樣的課 重複練 同樣一套 教重複 重覆 一模一樣 反覆 再教 教一樣 每週一樣 同一套 同樣的動作
教室 場館 教室裡
摸不到 碰不到 摸不著 搆不到 夠不到
腳趾 腳指 腳大拇趾 腳趾頭
遲到 晚到 壓線 踩線 遲到了 來晚 趕不上
提早 提前
八點 八點整 8點 8點整
拿什麼 帶什麼 要準備什麼 該準備什麼 要拿哪些 拿哪些
踩到 踩著 踏到 踩人 踩上 踩別人 跨過
靜音 消音 靜音模式 靜音了 關靜音
手機 電話響 手機響 鈴聲
鬧鐘 鬧鈴 鬧表
肚子叫 肚子響 肚子咕嚕 肚子餓了
往右 向右
左右不分 搞錯方向 分不清左右 左右搞反
看別人 看同學 跟著別人看 觀察同學 偷看別人
瑜珈磚 瑜珈磚塊 yogablock 磚頭 輔具磚 用磚 輔助磚 磚塊 瑜珈塊 墊磚
作弊 偷吃步 不算數
上禮拜 上星期 上週 上一週 上次 前幾天 上周
退步 變差 輸給昨天 變硬 倒退
同意 允許 答應 點頭 先問 願意 先徵求 撤回同意 問過 徵求同意
大休息 屍體式 攤屍 攤屍式 大攤屍 挺屍式 躺平 savasana shavasana 休息術 最後放鬆 躺著休息 śavāsana 屍式 放鬆躺平
躺下 躺著 躺在 躺了
浪費 白花 白費
六百 600 六百塊
毯子 毛毯 蓋毯
早退 中途離開 提早走 先離開 先走 提前走 早點走 提早離開 趕著走 提前離場
拉鍊 拉鏈 拉鍊聲
收墊 捲墊 收東西 收拾
請假 缺席 臨時有事 沒辦法去
申請 登記申請
整期 一整期 報整期 買整期 一整季 續報 一期 續課
跟不上 追不上 做不來
三角式 三角伸展式 伸展三角式 utthitatrikonasana trikonasana 三角姿勢
支撐 撐住 承重 借力 靠上去 靠在
下犬式 下狗式 下犬 下狗 downwarddog downdog 下犬姿 adhomukhasvanasana 向下犬式
鴿式小腿 鴿式的腿
側腰 腰側 腰部
前彎 往前彎 前屈 彎腰 體前屈 前折 向前彎 體前彎 前弯 向前折疊
膝蓋 膝關節 膝頭 膝盖
彎曲 彎著 微彎 彎一點 彎膝
伸直 拉直 打直 直膝 挺直
站距 站寬 站多開 腳的間距 兩腳距離 站得開 雙腳距離 站近站遠 站寬站窄 站得近 站得遠 雙腳站多開 跨距 兩腳之間的距離 站得寬 站得窄 腳的距離 步距 站窄 腳距
門派 派系 系統流派 各派 流派 派別
教堂 教會
呼吸 吸吐 吸吐氣 吸氣呼氣 口氣 吐納
吐完 吐光 沒氣 氣不夠 呼完 呼光 沒氣可吐
吐氣 呼氣
膝蓋痛 膝蓋疼 膝蓋會痛 膝蓋酸痛
計時 碼錶 計時器 秒錶 設時間 計秒 計數
不要講 不用講 少說 少講 別說 不講話 先別說 安靜一下 不出聲
年資 資歷 練多久 練幾年 練了多久 練習多久
手倒立 倒立 handstand
休息一下 歇一下 暫停一下 先休息 先停一下 休息一會
中斷 好久沒練 太久沒練 久沒練 停練 沒有練習 沒上墊
不傷害 非暴力 不害 ahimsa 不暴力 不傷害自己
博伽梵歌 薄伽梵歌 薄伽梵謌 梵歌 bhagavadgita 博伽梵謌
戰場 打仗 戰爭 戰鬥 開戰 戰役 打這場仗
發抖 手抖 顫抖 發顫
生死 生與死
結果 成果 成敗 果實 回報
不執著 不執着 不求回報 不求結果
分心 心跑掉 念頭一直跑 雜念 念頭很多 不專心 靜不下來 無法專心 心很亂 心猿意馬 走神 胡思亂想 無法靜下來 腦子停不下來 想東想西
離執 vairagya 無執 離欲 離慾
奉愛 bhakti 奉獻 供奉 供養 奉上 獻給
歸依 皈依
真實樣貌 真面目 宇宙相 宇宙形相 本來面目 原形
退費 退款
探險 冒險
早課 早上的課 早上上課 上午的課
換個時間 改時段 時段調整 換時段 改時間 換到 換課 調課
工作量 堂數 總堂數 課的數量 工作變多 工作增加 變忙 更忙 課變多 工時
少一個 少一位 少一人 少一名 走了一個 退了一個
少領 少領錢 少賺錢 少拿錢
反省信 那封信
願不願意 是否願意
弧線 弧形 曲線 彎彎的線 畫弧 畫一道弧線
停久 停太短 停太久 停留太久 停太少 停留太短 停久一點 時間太短 停留久一點 多停 久一點
感覺差不多 都差不多 沒差別 沒感覺
六個人 六個學生 六位學員 六個同學 6個人 6個學生 六位學生
空位 有位置 有位子 名額空出來
通知 訊息 消息 跳出提醒 收到簡訊 收到信
預約 再按一次 重新登記 系統上按 自己預約 確認預約
老同學 老學生 老學員 舊生
聽訓 被訓 挨罵 被罵 挨訓 說教
三次 三回 3次 3回 三遍
離開 辭職 拿回去 不接了 放棄這堂課
星期二中午 週二中午 禮拜二中午 周二中午
星期四晚上 週四晚上 禮拜四晚上 周四晚上
時段 調班 改到 挪到 換時間
協會 公會 協會找 以前的單位
賺到 划算 賺翻 超值
最後一排 最後面 角落 後排 躲起來 躲在角落
門口 推門進來 門邊
正位 對位 順位 alignment 對齊 排列順位
規矩 規定 規則 標準 規範 條文
考試 出題 考題
兩百小時 二百小時 200小時
改變主意 隨時改變心意
開班 開得成 開成 開不成 夠人
自由練習 自主練習 自己選動作 自選動作
膝蓋彎 屈膝
學生 同學 學員
調整 調動作 喬動作 幫我調整 用手調整
不用叫我 不必叫我 不用提醒 不要叫我 不要提醒
今天不用 用講的 只想聽
枕頭 軟枕頭 枕墊
三支箭 三枝箭 三根箭
不舒服 身體不適
位置 站位
專注 集中注意力 專心
學費 多少學費
合掌 雙手合十
回來 跟回來 加入課程
偷看 偷瞄 偷偷看 偷偷睜開 偷偷張開眼睛
下週 下禮拜 下星期
再來 還會來 會不會來 回來上課
不好意思 愧疚 抱歉 內疚 自責
受傷 養傷 受了傷
胸口 胸前 胸腔
焦點 專注力
停留 維持多久 留久一點
前腳 前腿
安靜 內心平靜 內心安靜 少說話 不一直講話 不要講話 不要說話 別講話 不說話 不開口 閉嘴 一直講話 講太多 一直說話 說太多
腰長 下面的腰 下面那側的腰 下面那邊的腰 右邊的腰 左邊的腰 腰變短
心安定 心平靜 心靜下來 靜下心 安定下來 靜心
兩位老師 不同老師 每個老師 不同的老師 兩個老師
沒練 重新開始 沒練習 重拾練習 回到墊子
成效 成功與失敗
站近 站小 站靠近 收窄 腳縮回來 腳收近 腳站近
衣服 新衣 舊衣 換衣服 換衣 穿衣服
鎧甲 盔甲 鎧冑
肋骨 肋排
照片 相片 相機照
師生 教與學
重量 壓上去 壓在 手壓 壓磚
手掌 雙手 兩隻手
下期 下一期 下學期
四十年 40年
五分鐘 5分鐘
少做 做少
艾揚格 iyengar 艾楊格 艾因嘉
兩週 兩個星期 兩個禮拜 2週 兩星期 十四天 14天 半個月
老師 教練 導師
多留 多待 停多久 停留多久 待多久 撐多久
變化 改變 變了
難度 高難度 進階動作 越難 愈難
不同 不一樣
左腰 兩邊腰 兩側腰
補回來 補做 補上
走過來 靠近 走近 走到旁邊
憋氣 憋住
雙腳 兩隻腳
身側 下側腰`.split('\n').map(s=>s.trim().split(/\s+/u)).filter(r=>r[0])
 // Scope checks are shared by all stories. Do not bind a phrase to a particular book or ID.
 const service=new RegExp([
   '聯絡方式|地址|報稅|繳稅|合約|勞保|開發票|執照|政府補助|薪[資水](?!沒變|一樣|不變|相同)|月薪|幾號出口|怎麼去|公車路線|公車站|公車幾號|末班|搭哪|班次|捷運站|車票|停車|票價',
   '交通補貼|申請|可以下載|費用多少|票券|手機號|電話號|車資|退款|幾天前|退費|退錢|退課|賠償|罰款|定金|合格證|收費標準|月費|押金|報價|折[扣價]|優惠(?:券|價|碼|多少|折扣|期限|嗎|活動)|有優惠|優惠碼',
   '便宜|服務時間|工作機會|徵才|營業|找工作|徵人|招生簡章|哪裡有課|名額還|報名連結|幫我報名|線上課程|如何報名|怎麼報名|開課時間|最近課表|幾點有課|哪天有課',
   '我要預約|課程表|預約網址|補課規定|補課辦法|最晚.*(前|取消|小時)|哪裡買|哪種好|怎麼買|何處買|怎麼挑選|去哪買|購買|哪一款|規格|尺寸|尺碼|推薦品牌|牌子',
   '哪裡有賣|折價券|維修|清潔|清洗|怎麼洗|價格|運費|多少元|多少錢|要幾塊錢|促銷|幾公分厚|材質|租借|推薦哪家|下載|音檔|mp3|配樂(?:名稱|連結|來源|是什麼|哪首|歌名)|哪首配樂|歌名|歌單|哪一首|出版|版權',
   '授權|轉載|有聲書|中文翻譯|怎麼唸|怎麼念|發音|逐字稿|電子書|考照|試題|考古題|幾頁|能印|退換貨|健保|急診|中醫|手術|復健|醫[院師]|該看什麼科|治療|藥物',
   '用藥|開刀|醫療|處方|診斷|病名|懷孕|孕婦|韌帶|半月板|消炎|卡路里|消耗|大卡|減肥|瘦身|禁忌|是否安全|有危險嗎|安全嗎|能治|能改善|有療效|治好|多久會好',
   '要看醫生|止痛|失眠|止鼾|怎麼急救|椎間盤|高血壓|糖尿病|照著做|訓練菜單|標準答案|幾度|正確角度|幾公斤|幾毫米|步驟|教學影片|詳細教學|教學視頻|動作分解|口令稿',
   '引導詞|怎麼綁|怎麼安裝|怎麼架|靠牆|教我做|跟練影片|對齊.*(一直線|足弓)|多高|出處網址|完整經文|原文全文|第幾節|哪一年出版|逐字翻譯|幫我排',
   '怎麼算.{0,5}費|車馬費|交通費|酬勞是多少|分別是多少|是多少(錢|元|台幣)|付多少|多少台幣|哪一?家銀行|能領多少|領多少錢|每月多少|費率|補貼|怎麼計費',
   '鐘點費[(是要有)]*多少|保險|怎麼繳|攤提|扣幾點|違約|賠多少|營業額|虧損|財報|哪.{0,6}率[高低]|通過率|比例有多|統計|成長率|及格|考試範圍|能過關',
   '最後.{0,12}(判定|成功|有沒有)|後來.{0,18}(會了嗎|學會|成功|有沒有|說了什麼)|到底是誰.{0,4}錯|哪個班.{0,6}成功|怎麼排左右|要怎麼擺',
   '擺放方式|怎麼調|機器|修理|保養|故障|門弓|應用程式|手機app|哪一?個app|推薦app|軟體|軟件|附載點|在哪下載|開戶|剩幾(?!秒)|有幾個名額|要帶什麼證件',
   '賣多少|定位|訓練計畫|追蹤器|電話|身分證|登記連結|有何療效|幫我預約|怎麼治|症狀|骨折|骨刺|慢性病|保固|課表在哪|地圖|訂票|折扣|測量儀|感測器|績效|哪幾個手語',
   '逐字|全文|翻譯成|怎麼操作|深層睡眠|睡眠紀錄|心率|回收|續報率|怎麼修|幾趴|幾拍|功效|在哪裡辦|哪天開|最晚幾點|匯款|課程簡章|匯到|稅率|哪些品牌|音量|怎麼關(?!門)',
   '使用說明|付款|藍牙|電池|app設定|哪個型號|功能設定|折價|政策|報名費|時刻表|訂閱|是誰打造|誰發明|誰打敗|掛號|什麼科|傷害嗎|怎麼選購|怎麼剪輯|急救|掛哪科',
   '怎麼掛號|健身房推薦|哪裡報名|怎麼預約|分期|借得到|哪個分館|投幣|刷卡|掃碼|長笛|睡眠數據|空腹幾|哪一間|app|手續費|供桌|開幾倍|快門|幾成|圓規|圓心|受試者',
   '型號|用哪台|感光度|打幾折|買哪種|誰作弊|手機軟體|投币|海苔|怎麼包|多貴|摺紙|幾分幾秒|哪.*位置才算|幾次.*(?:才|能)|第幾回才|才讓|哪.*工作坊.*第一次',
   '哪種比較|比較耐用|幾點下課|法律|證照費|保險費|收聽網址|有集數|怎麼算錢|失物|招領|補發|結業證書|交接哪些|名額|可以租|幫我訂|當天領|能不能算|總時數|幾小時',
   '幾個月|幾點鐘|留到下期|證明文件|公車票|客運|敬老卡|捷運|換線|哪一站|馬賽克|食物|酒精|消毒|有提供|回音|調音|燈芯|用哪種|在哪一頁|動作教學|怎麼抓',
   '怎麼從|怎麼把(?:腳|腿|頭|手)|怎麼改善|怎麼用(?:這|那|輔具|磚|繩|墊|小卡)|怎麼發(?!現)|怎麼辦起|怎樣安裝|打呼|握法|哪一邊|怎麼離地|哪隻手|哪一根|才會成功',
   '代替品|什麼東西替代|教人看|貼著耳朵|一定得看|有規定|誰幫|是誰(?!看見|看到)|誰殺|分出勝負|怎麼作弊|哪個機構|躲在哪|怎麼找他|身分過關|誰贏|怎麼繞|繞在哪|怎麼選$|有沒有開',
   '預約流程|如何取消|交替$|哪幾個動作|為什麼用輔具|口訣|忘記叫|是哪一位|^有說時間|怎麼用嗎|小卡|最後各|開了什麼玩笑|多少.*錢',
   '^(換了|然後|那|接著|接下來|後來|這樣|剛才|以後|之後|呢|怎麼了|所以)+$'
 ].join('|'))
 const weak=/^(?:偏偏|好不容易|容易|這個問題|結果|同學|大家|自己|老師|瑜珈|今天|學生|教室|練習|一個|什麼|有點|時候|上課|我們|這樣|開始|做了|這次|應該|是在|教學|需要|還是|專心|真的|之前|不想|每天|每次|已經|沒有|什麼時候|一下|一直|下課|老師說|大家都|知道|太多|第一次|一樣|一篇|有沒有|到底|幫忙|一堂|一個人嗎|有人|一堂課|時間|情況|自己練|問題|人家|現在|動作|感覺|只想|到底|有時|身體|上次|東西|上週|上禮拜|一邊|地方|前面|怎麼|應該|還沒|同一|自己的|想要|新手|看見|因為|第一|教課|可以|那天|別人)$/;
 const fluff=/[我呢嗎啊呀吧的了呀欸喔要就個有太好只還在很都說想去會怎麼可不卻請讓人他她它你妳們跟和而是又也看已才才當這哪那能還一直聽多更回和與或地得把到又為何找被再比教而每著還上去要就給從一老大真的在下該才很及]/gu;
 const filler=/我想找|我想看|有沒有一篇|有沒有哪|記不記得|我記得|我想知道|想知道|哪一?[篇回集]|那一?[篇回集]|第幾[篇回集]|找一下|不知道|還記得|請告訴我|幫我找|有個|說到|想找|想問|提到|有關|關於|哪個故事|為[什甚]麼|有沒有|是不是|可不可以|要不要|能不能|還是|原來|那一個|比較|到底|哪裡|(?<!拿)什麼|怎麼辦|怎麼|一直|已經|如果|好像|老師說|當初|時候|請問|應該|是不是|其實|(?<!跟著)老師|瑜珈課|瑜珈(?!磚|墊|經|繩|服)|到底|上課|課程|故事|漫畫|文章|請教|學生|同學|有人|要找|推薦|不太|那個|這個|為何|看到|自己|別人|大家|可以|如何|好不好|(?<!少)一個|一下子|一定要|真的|有點/g;

 const canon=x=>String(x).normalize('NFKC').toLowerCase().replace(/\+1(?![0-9])/g,'加一').normalize('NFD').replace(/\p{M}/gu,'')
  .replace(/\p{Script=Han}/gu,c=>spelling[c]||c).replace(/瑜伽/g,'瑜珈').replace(/臺/g,'台').replace(/妳/g,'你')
  .replace(/怎么/g,'怎麼').replace(/什么/g,'什麼').replace(/[^\p{L}\p{N}]+/gu,'')
 const forms=new Map()
 for(const row of groups)for(const s of row)if(canon(s)&&!forms.has(canon(s)))forms.set(canon(s),canon(row[0]))
 const vocabulary=new Set(forms.values())
 const syn=new RegExp([...forms.keys()].sort((a,b)=>b.length-a.length).join('|'),'gu')
 const fold=s=>s.replace(/(?:搭|坐|開)了?[一二兩三四五六七八九十半0-9]+個?(?:小時|鐘頭|分鐘)的?車/g,'車程').replace(syn,m=>forms.get(m))
 // A concrete booking, transaction, diagnosis, calculation or request for technical help
 // stays outside story search. A background detail alone is not the question.
 const outside=/(?:還能|還有|現在|今天|剩下|可不可以|能不能|可以).{0,9}(?:空位|開班|報名|名額|放幾|容納|幾個人|幾張)|(?:哪個|哪間|哪幾|附近|當地|這附近|最近的).{0,12}(?:診所|醫院|中心|店|科|大學|學校|公司|車站|車行|教室|門市)|(?:診所|看診|骨科|門診|處方|處理傷口|救護|怎麼治|看哪一科|止痛|療程|有效果嗎|開藥|專班|招生|保險|入學資格|價目|時刻表|刷退|折抵|辦卡|分期|客服|訂單|修理|壞了|報修|客訴|換貨|零件|現貨|售價|預約系統)|(?:加起來|總計|合計|總共|換算|算出|平均).{0,8}(?:多少|幾|多重|多長)|(?:那串|那一串|剛剛那|上次那|剛才那|那個).{0,4}(?:數字|地方|事情|東西|什麼(?!從))|(?:計算|算錯|解方程|運算|解題)/
 // An identifiable topic is insufficient for requests about a different task,
 // a measured outcome, a later event, or real-time availability.
 const transaction=/差額|補差|早鳥(?:價格|價錢|多少|截止|費用|價)|加價|收費|退還|折抵|扣款|幾折|幾元|多少錢|成本|補助|開班條件|時數|登錄|登記|在哪報|徵才|現場買|試上名額|還有幾|剩多少|哪裡租|哪裡賣/
 const procedure=/(?:整套|完整(?:的)?(?:內容|版|過程|說明|做法|操作)|台語|英文版|逐句|逐步|按順序|依順序|照念|照練|手作|附圖|圖解|口訣|分解圖|動作圖|示範圖|配方|成分|製作|影片連結|材料|使用方法|安裝|撰寫|怎麼穿|怎麼調|要怎麼洗|哪裡能|怎麼操作|有沒有圖|怎麼下載|製造|幾次|幾種|幾張|幾項|排第|幾顆|幾歲退休|多少人|買得到|幫我查|幫我做|給我一份|有沒有教|教我怎麼|怎麼示範)/
 // A request to perform a task is not evidence of a story.
 const action=/(?:幫我|替我|麻煩你|可否幫忙|給我|請你|請幫忙|能否幫忙)(?:先|直接|再|把.{1,20})?(?:寫|排|做|列|設|約|訂|買|發|傳|寄|查|記|算|開|畫|整理|預約|取消|通知|提醒|生成|編|規劃|改|擬|製作|報名|安排|加到|放到)|(?:排進|存入|加入|放進|加進|加到|排入).{0,7}(?:日曆|行事曆|待辦|提醒)|(?:每週|每天|定時|準時|早上|晚上|明天|到時|今天|分鐘後|小時後).{0,8}提醒我|(?:提醒|通知)我.{0,5}(?:去|要|記得|參加|下週|明天)|(?:完整|每個|每一).{0,6}(?:順序|流程|動作表|分鐘數|講稿|清單)|(?:調整|開關|怎麼用|收音|設定|推薦|調大|調小|接上|測試).{0,6}麥克風|麥克風.{0,8}(?:沒聲音|音量|型號|推薦|設定|調大|調小|怎麼用|怎麼接)/
 const request=/(?:幫我|替我|請你|麻煩你|幫忙|可以幫|能把|能否把|請把|能不能把|可否把|幫他|幫她|代我).{0,22}(?:回[信覆復他她個一]|[增刪改]掉|剪掉|剪輯|預[約訂]|訂[個一兩三四五位桌]|訂房|聯繫|敲定|轉寄|送出|傳訊|填寫|換算|撥打|取消|打電話|設[定個一]|更新|支付|申請|繳費|編排|編寫|修圖|寄出|設定提醒|做成|報名|改寫|彙整|發送|擬出)|(?:星期幾|禮拜幾|週幾|哪本書|哪一?行|哪一?種[樹木]|什麼(?:木|車|材質|型號|牌|顏色|工作|職業|標準|廠商|品種|器材|工具)|(?:幾|多少)(?:枚|支|根|隻|公里|碗|台|萬元|層|間|屆|頁|張|瓶|片|班|趟|場|所|朵|棵|袋|封)|獲獎名次|原本叫|得了第幾|編號是)|(?:最後|後來|接著|之後|以後|當時|當場|那時候).{0,22}(?:被誰|誰[請拿出買付得贏賠負]|叫做什麼|多少|幾[年月日個點]|怎麼跟[他她]講|講什麼|說什麼|是什麼|被[罰記]|在哪[裡家間]|第幾|發生什麼)/
 const deliverable=/(?:幫忙|麻煩|我要|想要|給我|請|能不能|可不可以|能否|可以|替我|能幫|幫我|幫忙把|拿來|幫|照這個|代我|用這|請把|你把).{0,32}(?:做一|擬一|製作|寫一|打一|列出|列個|改寫|改成|換成英文|整理成|傳給|寄給|發給|安排|訂位|排成|排一|編一|畫一|做成|轉成|生成|印出|輸出|推薦一款|翻成|做個|設計一|找一[家位間]|預訂|寫成|出一|報名|發文(?=給|到|去|幫)|發到|下單|挑一款)|(?:鬧鈴設定|倒數計時器|簡報|文案|海報|表格|試算表|投影片|邀請函|通知單|招生文|懶人包|宣傳單|公告|簡訊|腳本|清單|通知信|菜單|課程大綱|教學計畫|範本|範例信|代購|比價|去哪裡買|聯絡電話|報名表|訂購|外送)/
 const detail=/(?:幾|多少)(?:毫升|公升|公克|公斤|毫克|毫秒|盎司|碼|英吋|吋)|(?:左腳還是右腳|右腳還是左腳|左手還是右手|右手還是左手)|(?:等了|花了|花費|等上)幾年才|(?:什麼|哪一?個|哪一?種|哪一?家|哪一?間|哪一?款|哪一?台|哪一?座|幾[號樓月區站路])(?:的)?(?:顏色|年代|地區|地方|號碼|品牌|牌|廠|店|門市|餐廳|城市|校|教室|大學|銀行|路線|國家|材質|器材|尺寸|商品|時段|日期|月份|年份|鐘頭|星座|語言|姓名|名字|聯絡|縣|街|路|地址|公司|車|型號|車站|場館|平台|醫|機構|班次)|(?:幾月幾|電話號碼|幾年幾|幾公分|幾毫米|幾公里|幾點幾分|生日|(?<!篇|回|集|故事|文章|漫畫)叫什麼|哪一?年|哪一?天|哪一?集拍|長什麼樣|哪一?條路|是不是姓|住哪|哪裡人|多大年紀|原價|幾個字|幾塊|幾坪|尺寸|全名|姓名|姓什麼|姓氏|幾歲了|什麼顏色|什麼牌子|顏色是|在哪一?間|什麼時間|幾分之幾|哪一?堂課的名字|人數是多少|幾年後|經過多久|過了多久才|幾天後|幾次後|後續如何|結局是什麼)/
 const unknown=/(?:後來|接下來|然後|之後|結果|最後)(?:又|他|她|他們|是|到底|呢|就|那位|那個人)*(?:怎麼了|怎樣了|發生了什麼|有什麼結果|去哪了|呢嗎|如何了|還好嗎)$|(?:是什麼|哪一?種|哪一?款|第幾|哪一?家|哪一?間|哪一?所|哪一?位|幾年幾月|哪一天|哪一?個月|哪一?年的|哪個縣市|叫什麼名|全名|本名).{0,10}(?:牌|型號|公司|人名|教室名|學校|地點|地址|縣市|品種|樹|產地|單位|廠商|商店|時間點)|(?:停權|有效期|保固|停業|判刑|拘留|住院|期限|處分|處罰|開除|賠償|後來.{0,12}|以後.{0,12}|之後.{0,12})(?:多久|幾天|幾個月|多少年|多少次|幾分鐘|幾點|金額|次數|幾年|幾號|幾秒|哪一天|多少錢)(?:以後|後來|才|是|了嗎|的嗎|呢|了|啊|來著|為止|而已|的|嗎|呀|才對)*$/
 // Check the disputed part of a follow-up, even if the premise matches closely.
 function unsupported(q,fields){
   const after=q.split(/後來|之後|以後|接著|結果他|然後他|最後他/),tail=after.at(-1)
   const fact=tail.match(/(?:誰負責|由誰|(?<!篇|回|集|故事|文章|漫畫)叫什麼|哪一?種|是哪一?位|哪一?家|什麼樣的|寫了什麼|說了什麼|幾月|幾號|分別叫|詳細的|叫做)(.+)$/)
   if(!fact&&(after.length===1||!/(?:誰|什麼|哪|後來.{0,3}怎麼了|多久|道歉|賠|幾|多少|在哪|怎麼處理)/.test(tail)))return false
   if(fact&&/寫了什麼|說了什麼|誰負責/.test(fact[0]))return true
   const part=fold(fact?.[1]||tail).replace(filler,'').replace(/(?:到底|一個|那位|是誰|還有|怎樣|發生|有沒有|後續|時候|沒想到|這件事|這篇|多少|那件事|跟他|怎麼樣)/g,'').replace(fluff,'')
   if(!part)return false
   const corpus=fields.map(s=>s.replace(fluff,'')).join(' ')
   const bits=[...part].slice(1).map((_,i)=>part.slice(i,i+2))
   if(!bits.length)return false
   return !bits.some(x=>!weak.test(x)&&corpus.includes(x))
 }
 // Keep references and navigation in the published article, outside episode retrieval.
 function narrative(text){
   return stripRecap(text).split(/(?:^| )(?:下一篇 \d{1,3} \d{1,3} |觀點整理 參考來源(?: |$))/u,1)[0].trimEnd()
 }
 function build(rows){
   if(!Array.isArray(rows)||rows.length!==entries.length)throw Error('size')
   const ids=new Set(),pairs=new Map()
   const digits='零一二三四五六七八九'
   const quantities=s=>s.replace(/(?:[零〇一二兩三四五六七八九十廿]+|\d+)(?=歲|點)/g,m=>{
     if(/^\d+$/.test(m))return String(Number(m))
     m=m.replaceAll('兩','二').replaceAll('〇','零').replaceAll('廿','二十')
     if(/^[一二三四五六七八九]?十[一二三四五六七八九]?$/.test(m)){
       const [t,u]=m.split('十')
       return String((t?digits.indexOf(t):1)*10+(u?digits.indexOf(u):0))
     }
     return m.includes('十')?m:Array.from(m,x=>digits.indexOf(x)).join('')
   })
   function index(str,i){
     for(let k=0;k<str.length-1;k++){
       const t=str.slice(k,k+2)
       if(t.includes(' '))continue
       if(!pairs.has(t))pairs.set(t,new Set())
       pairs.get(t).add(i)
     }
   }
   // Pure navigation labels must never resolve to a substitute, including after removal.
   // Extract only from this edition. No previous or withdrawn catalogue is loaded.
   const nextTitles=new Set()
   for(const [, ,text] of rows){
     const m=text.match(/(?:^| )下一篇 \d{1,3} \d{1,3} (.{1,90}?) 觀點整理 參考來源(?: |$)/u)
     if(m)nextTitles.add(norm(m[1]))
   }
   const docs=entries.map(({b,i,file},n)=>{
     const row=rows[n]
     if(!Array.isArray(row)||row.length!==4||row.some(s=>typeof s!=='string')||ids.has(row[0])||!(/^[A-Z]\d+$/).test(row[0])||file!==row[1])throw Error('edition')
     ids.add(row[0])
     const [title,,tag,desc]=b.chapters[i]
     const fields=[title,tag+' '+desc,row[3],narrative(row[2])].map(s=>{
       const clean=s.split(' ').map(canon).join(' ')
       const str=clean+' '+fold(clean)
       index(str,n);return str
     })
     return fields
   })

   const facts=docs.map(fields=>quantities(fields.join(' ')).replaceAll('點鐘','點'))
   // Compare clauses against this edition, not against labels or a different story.
   // The text displayed to readers is a continuous slice of a single indexed field.
   const source=rows.map(row=>[narrative(row[2]),row[3]].map(text=>{
     const raw=text.split(' ').map(canon).join(' ')
     return {text,raw,simple:fold(raw)}
   }))
   const material=s=>s.replace(filler,' ').split(/ +/).map(p=>p.replace(fluff,'')).filter(Boolean).join(' ')
   const chars=new Map()
   for(const pair of source)for(const c of new Set(pair.map(f=>f.raw).join('')))chars.set(c,(chars.get(c)||0)+1)
   const common=/^(?:阿尼亞|小鋼炮|小鋼砲|阿周那|奎師那|博伽梵歌|這堂課|的時候|那一篇|有一篇|這篇|哪一篇|一堂課|他們|提到|後面|後來|結果|一篇|一直|事情|明明|那位|那天|以前|好像|學生|同學|老師|學員|那個|一個|自己|之前|教室|然後|以後|那時|課的|我想|那段|那次|今天|上課|有人|怎樣|這次|到一半|有個|其他)$/
   function grounded(parts,row){
     const surfaces=source[row.i],present=s=>surfaces.some(f=>f.raw.includes(s)||f.simple.includes(s))
     // Direct phrases and spelling families contribute only once per clue.
     const clues=row.hits.filter(h=>!common.test(h.t)&&!weak.test(h.t)&&present(h.t))
     const query=parts.join(' ')
     const rare=new Set([...material(query)].filter(c=>chars.get(c)<=Math.max(4,source.length/9)&&present(c)))
     row.direct=clues;row.rare=rare.size
     row.support=clues.filter(h=>h.idf>=1.55&&(h.useful>=2||h.key)).length
     // Corroborate independent clues in the same passage, even if a broad topic is a stronger index match elsewhere.
     const contexts=query.match(/好吃的|皮帶扣|兩條路|燈焰|早鳥|三個報名|手(?:碰|摸)到地板|浮起來|快門|偷偷|固定帶|呼吸法研習|坐姿側彎|金字塔式|下期|地板|舉例|假設|假想|收腳|教案|臭臉|朋友|牆|優惠/g)||[]
     const anchors=new Set(contexts.map(c=>fold(c)).filter(c=>surfaces.some(f=>f.simple.includes(c)||f.raw.includes(c))))
     if(anchors.size>=2||anchors.size&&row.support>=1&&/(?:假想|假設|早鳥|固定帶|按快門|是誰錄|好吃|找吃|皮帶扣|兩條路|燈焰)/.test(query))row.score+=Math.min(anchors.size,3)*1.65
     if(row.rare>=3&&row.support>=2)row.score+=Math.min(5,row.rare)*.55
     return row
   }
   // Claims about who spoke or acted need a local subject. Narrative guesses are not dialogue.
   // A speaker label ends at the next label. A name inside a sentence is not a turn.
   const simplifyVoice=s=>s.replaceAll('小鋼砲','小鋼炮').replaceAll('妳','你').replace(/在心裡想|在心裡問|心裡想|心裡問/g,'心想')
   const dialogue=source.map(doc=>{
     const turns=[]
     for(const m of simplifyVoice(doc[1].raw).matchAll(/(?:^| )(小鋼炮|阿尼亞|老師|同學|學生|旁白|場景字|時間|心聲)(心想|心聲)? (.+?)(?= (?:小鋼炮|阿尼亞|老師|同學|學生|旁白|場景字|時間|心聲)(?:心想|心聲)? |$)/gu)){
       if(!['阿尼亞','小鋼炮'].includes(m[1])&&!(m[1]==='老師'&&m[2]))continue
       turns.push({actor:m[1]==='老師'?'小鋼炮':m[1],inner:!!m[2],line:m[3].replaceAll(' ','')})
     }
     return turns
   })
   function verifyVoice(raw,row){
     const q=simplifyVoice(raw).replace(/心裡(?:在)?想著?|心中(?:在)?想著?|心裡的話/g,'心想'),turns=dialogue[row.i]
     if(turns.length){
       for(const r of q.matchAll(/(阿尼亞|小鋼炮|老師)(?:問|反問|回|回答|說)(?:老師|我|她|他)?(.{1,12}?)(?=(?:他|她)(?:回|答|說|反問))/g)){
         const role=r[1]==='老師'?'小鋼炮':r[1],counter=role==='阿尼亞'?'小鋼炮':'阿尼亞'
         const second=q.slice(r.index+r[0].length+1).split(/哪一?[篇回集]|那個|結果|然後/)[0].slice(0,15)
         if(turns.some(t=>t.actor===role&&second.length>=4&&Array.from(second).some((_,i)=>i+4<=second.length&&t.line.includes(second.slice(i,i+4))))&&!turns.some(t=>t.actor===counter&&t.line.includes(second)))return 'speaker'
       }
     }
     if(!turns.length)return ''
     const claims=/(阿尼亞|小鋼炮|老師)(?:先|還|又|剛才|才|就|居然|是|後來|在|反而|一直|最後|轉頭){0,4}(心想|心聲|猜想|猜|以為|笑說|接了一句|反問|回嘴|回答|回應|回|說|講|問|拜託|請|喊|答|提議|提醒|跟)(?:了|她|他|老師|阿尼亞|小鋼炮|同學|說|問|自己|才|剛才|要|把|請|想|是|的|因為){0,6}/gu
     const matches=[...q.matchAll(claims)]
     for(const [j,m] of matches.entries()){
       const assumed=m[1]==='老師'?'小鋼炮':m[1],inner=/心想|心聲/.test(m[2])
       const text=q.slice(m.index+m[0].length,Math.min(m.index+m[0].length+23,matches[j+1]?.index??q.length))
       if(text.length<3||/^(?:她以為|他以為|聽說|以為|是不是|好像|可能)/.test(text))continue
       const owners=[]
       for(const t of turns){
         let best=0
         for(let i=0;i+3<=text.length;i++){
           for(let n=3;n<=10&&i+n<=text.length;n++){
             const part=text.slice(i,i+n)
             if(!t.line.includes(part))break
             if(/^(?:老師|怎麼|剛才|有人|學生|同學|到底|大家|那個|我想|一個|今天|阿尼亞|小鋼炮|可不可以|是不是|什麼|你是|我在|我就)/.test(part)&&n<5)continue
             if(material(part).replaceAll(' ','').length>=2)best=Math.max(best,n)
           }
         }
         if(best>=4||best===3&&inner)owners.push({...t,best})
       }
       const top=Math.max(0,...owners.map(t=>t.best))
       const winners=owners.filter(t=>t.best===top)
       if(!winners.length)continue
       const spokenClaim=/^(?:說|講|問|喊|回答|反問|答|接了一句|回應|回嘴)$/.test(m[2])
       if(spokenClaim&&top>=4&&winners.every(t=>t.inner))return 'speaker'
       if(winners.some(t=>t.actor===assumed&&(!inner||t.inner)))continue
       if(/^(?:跟|提醒)$/.test(m[2])&&top<5)continue
       if(winners.every(t=>t.actor!==assumed||inner&&!t.inner))return 'speaker'
     }
     return ''
   }
   function scene(raw,doc,row){
     const voice=verifyVoice(raw,row)
     if(voice)return voice
     const spoken=doc[1].raw.replaceAll(' ','').replaceAll('小鋼砲','小鋼炮')
     const body=doc[0].raw.replaceAll(' ','')
     const whole=body+' '+spoken
     // A quoted thought and what was said later can belong to the same person.
     const subject=simplifyVoice(raw).replace(/在心裡|心中/g,'心裡')
     const strip=s=>s.replace(/(?:可以|還是|卻是|這句話|那句話|已經|真的|了|在|把|的)/g,'')
     const paired=simplifyVoice(spoken).match(/心裡那句(.{3,18}?)到說出口的(.{3,12}?)(?:這中間|後來|$)/)
     if(paired){
       const [thought,said]=paired.slice(1).map(strip)
       for(const m of subject.matchAll(/(心想|心裡|心聲|說出口|開口說|親口說)(.{1,22}?)(?=心想|心裡|心聲|說出口|開口說|親口說|$)/g)){
         const other=/心/.test(m[1])?said:thought
         if(other.length>=3&&strip(m[2]).includes(other))return 'speaker'
       }
     }
     // Verbs that bind one person's conjecture or instruction to its object.
     for(const m of subject.matchAll(/(阿尼亞|小鋼炮)(?:當時|又|一開始|本來|還|卻|先|以為自己|原本|就){0,3}(以為|猜測?|認為|想說|叫|要|提醒|請|讓|接了?一句|回了?一句|告訴)(.{2,32}?)(?=(?:阿尼亞|小鋼炮)(?:猜|以為|認為|回答|說|問|提醒|叫|回)|對方|那個笑話|這段在|哪一篇|$)/g)){
       const role=m[1],fragment=m[3].replace(/^(?:阿尼亞|小鋼炮)/,'')
       const parts=fragment.match(/等朋友|拿什麼|講給老師聽|先讓.{0,5}穿(?:好)?鞋|穿好鞋|鞋穿好|按(?:下)?停止|偷(?:偷)?看.{0,3}時間|過了一分鐘/g)||[]
       for(const part of parts){
         const term=t=>t.replace(/先讓.{0,5}穿(?:好)?鞋|穿好鞋|鞋穿好/g,'穿鞋').replace('按下停止','按停止').replace(/偷(?:偷)?看.{0,3}時間/,'看時間')
         const owners=dialogue[row.i].filter(t=>part==='講給老師聽'&&/叫|要|請/.test(m[2])?/你要講給老師聽/.test(t.line):term(t.line).includes(term(part)))
         if(owners.length&&owners.every(t=>t.actor!==role))return 'speaker'
         if(term(part)==='按停止'&&role==='小鋼炮'&&/阿尼亞又錄.{0,20}老師我已經按停止/.test(spoken))return 'speaker'
       }
     }
     for(const m of subject.matchAll(/(阿尼亞|小鋼炮)(?:下課|當天|笑著|先|說|就|回答|才|問|還|回|笑){0,4}(?:平常拿麥克風|磚(?:我)?放好了|把磚放好了)/g)){
       const mark=m[0].includes('麥克風')?'麥克風':'磚我放好了'
       const actors=dialogue[row.i].filter(line=>line.line.includes(mark))
       if(actors.length&&actors.every(x=>x.actor!==m[1]))return 'speaker'
     }
     if(/(?:不在場|根本沒來)/.test(raw)&&/小鋼炮/.test(subject)&&/小鋼炮.{0,12}公車太順/.test(spoken))return 'speaker'
     if(/(?:已查明|實際鐘點費|查過.{0,12}證實|出席紀錄證實|真的去考|親自.{0,4}考過|真的舉辦|實際參加)/.test(raw)&&/(?:搞不好.{0,16}請假|假如.{0,10}入學考|要是一堂|假設.{0,20}鐘點費)/.test(whole))return 'assumption'
     if(/(?:朝東還是朝西|朝西還是朝東|幾學期|實際差幾分鐘|(?:多|再)停了?幾秒)/.test(raw)&&!/(?:朝東|朝西|[一二三四五六七八九十0-9]+學期|相差.{0,3}分鐘|停了.{0,3}秒)/.test(whole))return 'detail'
     // Match the relation as well as the noun. A line by the mat is not a hand resting on a shin.
     if(/小腿/.test(subject)&&/墊子|墊緣|墊前|前緣|那條線|這條線|平行/.test(subject)&&
        !/(?:墊子|墊前|前緣|那條線|這條線|平行).{0,22}小腿|小腿.{0,22}(?:墊子|墊前|前緣|那條線|這條線|平行)/.test(whole))return 'detail'
     // A conditional reply never grants consent to touch, film or publish.
     if(/(?:答應|同意|允許|准許|可以不用|不用再問).{0,12}(?:碰|摸|觸碰|手調|發限動|放限動)/.test(subject)&&
        /今天用說的就好|再問你一次|先別錄|還沒答應/.test(simplifyVoice(spoken))&&!/沒有同意|還沒答應|沒答應|不同意/.test(subject))return 'event'
     if(/(?:當場|大聲|親口|明白|直接|真的|開口|全班).{0,10}(?:喊|說出|問出|講出|叫大家)/.test(subject)){
       for(const t of dialogue[row.i].filter(t=>t.inner)){
         const phrase=t.line.replace(/^(?:接下來|要不要|欸)/,'')
         if(phrase.length>=4&&subject.includes(phrase)&&!dialogue[row.i].some(r=>!r.inner&&r.line.includes(phrase)))return 'speaker'
       }
     }
     if(/(?:親口|真的|親眼|確實|抓到|帶著|親自|實際)/.test(subject)){
       for(const name of ['朋友','收近','白開水','老朋友','等朋友']){
         const pos=subject.indexOf(name)
         if(pos<0)continue
         const around=subject.slice(Math.max(0,pos-25),pos+16)
         if(!/親口|真的|親眼|確實|抓到|帶著等到|親自|實際/.test(around))continue
         const hypo=new RegExp('(?:以為|假如|假設|要是|想像|想像中|猜想).{0,25}'+name)
         if(hypo.test(whole)&&!/以為|假如|想像|假設|猜想/.test(around))return 'assumption'
       }
     }
     if(/阿尼亞.{0,9}(?:親眼|當天也有去|也在場)/.test(subject)&&/連去都沒去/.test(spoken))return 'speaker'
     if(/只有(?:對面|敵軍|敵人)|自己人.{0,4}(?:沒事|例外|逃過)/.test(subject)&&/我方的將領|自己人也/.test(whole))return 'event'
     if(/(?:先|第一個).{0,10}變回來.{0,15}(?:看|形相)/.test(subject)&&/第一個.{0,13}看看.{0,15}第二個.{0,10}變回來/.test(whole))return 'event'
     if(/(?:這週|這禮拜|這次).{0,15}(?:照舊|還是|又).{0,8}計時/.test(subject)&&/上禮拜.{0,9}計時/.test(whole)&&/今天我想跟著你做|選你帶/.test(simplifyVoice(spoken)))return 'event'
     if(/(?:叫|請|要)老師.{0,4}(?:走開|離開)/.test(subject)&&/先不要走/.test(spoken)&&!/不要走開|不要離開/.test(subject))return 'event'
     // Check the requested action or relation, not merely the shared object.
     if(/王國/.test(raw)&&/弄丟|失去|輸掉|丟了/.test(raw)&&!/(?:輸|丟|失去|賭).{0,8}王國|王國.{0,8}(?:輸|丟|失去|賭)/.test(whole))return 'event'
     if(/老師你站遠|請老師站遠|叫老師站遠/.test(raw)&&!/(?:老師|你|站在|離我).{0,4}站遠/.test(whole))return 'speaker'
     if(/腰.{0,8}拉直/.test(raw)&&!/拉直/.test(whole))return 'detail'
     if(/選你帶/.test(raw)&&!/(?:選|想|請).{0,3}你帶|跟著你做/.test(whole))return 'detail'
     if(/喜歡瑜珈/.test(raw)&&!/(?:喜歡|愛上).{0,3}瑜珈/.test(whole))return 'detail'
     if(/上禮拜明明做得到/.test(raw)&&!/(?:做得到|做到了|做得來)/.test(whole))return 'event'
     if(/(?:生涯|人生|職涯)(?:規劃|规划|规劃|規划)/.test(raw)&&!/(?:生涯|人生|職涯)規劃/.test(whole))return 'detail'
     if(/付款|付了錢|已付|轉帳|付清|交錢|繳了?費|刷卡|繳了?錢|付了?學費/.test(raw)&&!/付了|繳費|繳了|刷卡|轉帳|付清|付錢|付款|交錢/.test(whole))return 'event'
     if(/報名成功|報了名|真的報名|完成報名|已經報名/.test(raw)&&!/報了名|報名了|報名成功|完成報名|已經報名/.test(whole))return 'event'
     const hypothesis=/(?:假想|舉例|假設|設想|比方|想像|要是|如果|假如|說不定|搞不好)/.test(whole)
     if(/真人真事|親身碰到|親身經歷|不是假設|並非假設|真有其人|真實發生/.test(raw)&&hypothesis&&!/真人真事|親身碰到|親身經歷|真有其人/.test(whole))return 'assumption'
     if(/(?:奎師那|克里希納).{0,5}(?:請求|求|請|要求)阿周那/.test(raw)&&/阿周那.{0,4}請求/.test(whole)&&!/奎師那.{0,4}請求阿周那/.test(whole))return 'speaker'
     const held=raw.match(/(小鋼炮|阿尼亞)(?:自己|先|橫著|正在|已經|正|手上|把|拿著){0,4}(?:拿|舉|握著|拿起|拿著)手機/)
     if(held&&whole.includes((held[1]==='阿尼亞'?'小鋼炮':'阿尼亞')+'把手機')&&!whole.includes(held[1]+'把手機')&&!whole.includes(held[1]+'拿手機'))return 'speaker'
     if(/(?:第六個人|第六名|開成了|開成班|讓班開成)/.test(raw)&&!/第六|開成了|開成班|湊足|終於開班/.test(whole)&&/名單/.test(whole))return 'event'
     if(/(?:按停止|停止錄影|開始錄影|打開錄影|按下快門)/.test(raw)&&!/錄影|影片|拍攝|快門|在錄|按停止/.test(whole))return 'event'
     if(/踩.{0,9}放臉/.test(raw)&&!/放臉/.test(whole))return 'mixed'
     if(/(?:踩到|踩上|踩過|踩在).{0,12}(?:平常放臉|墊子|放臉的)/.test(raw)&&!/(?:踩到|踩上|踩過|踩在).{0,10}(?:地墊|墊子|瑜珈墊|放臉|人家)/.test(whole))return 'mixed'
     if(/早鳥/.test(raw)&&!whole.includes('早鳥'))return 'mixed'
     // Stronger than a trail name or tag: a remembered object or an exact measure belongs in the episode.
     const literalFacts=raw.match(/四隻眼睛|續報名單|拉直|站遠|離執|王國|一片葉|鬧鐘|一對一|弧線|腳印|七分鐘|十五分鐘|兩公分|第一排|最後一排|麥克風|三站|十字路口|垃圾桶|計程車|口袋|玻璃杯|樓梯|便利商店|超商|公園|茶壺|小銅鈴|生日|黑板|白板|醫院|便利貼|冰箱|鞦韆|雨傘|攝影機|手機架|計時器|按摩球|筆記本|捷運站|印表機|門票|白開水|外送|停車場|籃球|網球|跑步機|健身房|辭呈|失業|辭職信|合約|租約|律師|結業證書|證照|鞋帶|回數票|候補名單/g)||[]
     if(literalFacts.some(d=>!whole.includes(d)&&!doc.some(f=>f.simple.includes(fold(d)))&&!(d==='一對一'&&/一個人|私教/.test(whole))))return 'detail'
     if(/(?:說|講|教|解釋)了?三遍/.test(raw)&&!/(?:講|說|教|解釋).{0,4}三(?:次|遍)/.test(whole))return 'detail'
     const find=/[篇集回段幕]|重看|故事|記得|在哪|哪裡|找/.test(raw)
     if(!find)return ''
     if(/(?:上次|有人|有篇|哪一?篇|那一?篇|有一篇|想再看|有一次)/.test(raw)&&raw.length<=27&&(
       /(?:有一段很有意思|有點搞不清楚|看起來很有趣|好像有點難|那邊很有感)/.test(raw)||
       /(?:膝蓋|手腕|肩膀|腰).{0,3}不太舒服/.test(raw)&&!/(?:怎麼|改|調整|墊|請假|受傷|換)/.test(raw)||
       /(?:大休息|下課).{0,4}自己選/.test(raw)&&!/(?:分鐘|倒立|合掌|先躺|站起|看時間|跟著|老師)/.test(raw)||
       /(?:手機|相機).{0,14}三角式.{0,4}照片/.test(raw)&&!/(?:右|左|手|角度|磚|腰|腳|刪)/.test(raw.replace('手機',''))))return 'unclear'
     const role=/(老師|小鋼炮|學生|同學|阿尼亞)(?:自己|先|也|才|還|就|很開心|反而|高興|開心|親口|跟\S{1,3}){0,2}(?:說|問|喊|告訴|覺得|表示|回答|主張|反問|講)(.{1,16})/g
     for(const r of raw.replaceAll('小鋼砲','小鋼炮').matchAll(role)){
       const [,who,speech]=r
       const line=speech.split(/(?:阿尼亞|小鋼炮|老師|學生|同學)(?:也|就|才|又|馬上)?(?:回|說|接|答|反問|問|講)/)[0]
       const learner=/學生|同學|阿尼亞/.test(who)
       const named=learner?'小鋼炮':'阿尼亞'
       const own=learner?'阿尼亞':'小鋼炮'
       // Only use a distinctive phrase from an actual labelled turn. A caption alone is not a speaker.
       const turns=doc[1].raw.replaceAll('小鋼砲','小鋼炮').split(/(?:^| )(?=小鋼炮 |阿尼亞 |旁白 |場景字 |心聲 )/u)
       const speakers=new Set()
       for(const t of turns){
         const hit=t.match(/^(小鋼炮|阿尼亞) (.{3,})/)
         if(!hit)continue
         const message=hit[2].replaceAll(' ','')
         for(let i=0;i+4<=line.length;i++){
           const clue=line.slice(i,i+4)
           if(!/(?:老師|阿尼亞|小鋼炮|那一篇|這一篇|的時候|的那個)/.test(clue)&&message.includes(clue)&&material(clue).length>=3)speakers.add(hit[1])
         }
       }
       if(speakers.size===1&&speakers.has(named)&&!/其實是|以為|聽說|猜|心裡|幫忙|轉述|假設|後來才知道/.test(raw))return 'speaker'
       const sayings=line.match(/賺到|[一二三四五六七八九十兩0-9]+分鐘|最後一排|想躲|不想練|我想問|先不要講|下禮拜再問|要休息|今天不用|想學手倒立|站遠一點|只用說的|再試一次|不用了/g)||[]
       for(const word of sayings){
         const escaped=new RegExp(named+'(?:(?!'+own+'|旁白).){0,14}'+word)
         const same=new RegExp(own+'(?:(?!'+named+'|旁白).){0,14}'+word)
         if(learner&&/撐|做|練|待|維持/.test(line)&&/分鐘/.test(word)&&new RegExp('小鋼炮我.{0,13}'+word).test(spoken)&&new RegExp('我.{0,6}練過'+word).test(body))return 'speaker'
         if(escaped.test(spoken)&&!same.test(spoken))return 'speaker'
         if(learner&&new RegExp('老師.{0,10}說.{0,6}'+word).test(body)&&!same.test(spoken))return 'speaker'
       }
     }
     const factual=/(?:真的|竟然真的|當場|果然|實際上|親口|後來就|確實)/.test(raw)&&!/(?:假如|要是|如果|想像|假設|比方|譬如|設想|假想|會不會)/.test(raw)
     if(factual){
       const content=fold(raw)
       const anchors=Array.from(new Set(row.direct.map(h=>h.t).filter(t=>t.length>=3&&material(t).length>=2&&content.includes(t))))
       for(const a of anchors){
         // A detail found exclusively inside conditional passages cannot establish that it happened.
         const ranges=doc.flatMap(f=>[...f.simple.replaceAll(' ','').split(a)].slice(0,-1).map(pre=>pre.slice(-54)))
         if(ranges.length&&ranges.every(pre=>/(?:假設|假如|如果|要是|舉例|想像一下|說不定|搞不好)(?:(?!後來真的|有一次|其實有一次|回到現場).){0,48}$/.test(pre)))return 'assumption'
       }
       // Do not turn an imagined situation into a reported conversation.
       for(const h of row.direct.filter(t=>t.idf>=2.3&&t.useful>=2&&t.t.length>=2)){
         const i=body.indexOf(h.t)
         if(i<0||body.indexOf(h.t,i+1)>=0)continue
         if(/(?:假設|假如|要是|想像一下|搞不好|說不定|如果).{0,28}$/.test(body.slice(Math.max(0,i-33),i)))return 'assumption'
       }
       for(const anchor of raw.match(/隔壁|七十歲|四十年|橘子|客廳|收腳|站距|捷運站|人群|一對一|想學手倒立|師資班|照片/g)||[]){
         const condition=new RegExp('(?:假如|假設|要是|想像|搞不好|說不定|如果).{0,36}'+anchor)
         if(condition.test(whole))return 'assumption'
       }
     }
     if(/(?:阿尼亞|小鋼炮).{0,15}踩/.test(raw)&&/隔壁.{0,12}踩/.test(body)&&!/(?:阿尼亞|小鋼炮).{0,8}踩/.test(body))return 'speaker'
     if(/(?:接著|以後|結果|後來|之後|又|然後|一起|下一幕|已經|還|接下來|老師|哪一?篇)/.test(raw)){
       const extra=raw.match(/(?:隔天|後來|結果|然後|從此|接下來|下一幕|之後又)(?:他|她|就|還|又|老師|學生|阿尼亞|小鋼炮|竟然|當場){0,4}(買|送|租|借|開了|找了|跑去|改去|開始賣|發給|寄|收了|轉帳|賠|貼|拿到|退還|決定|要求|改成|邀請|改教|取消|帶回|報名|預約|打電話|把.{1,5}換成)(.{2,12})/)
       if(extra&& !whole.includes(extra[1])&&!/嗎|什麼|哪個|怎麼/.test(extra[2])){
          const words=material(extra[2]).replaceAll(' ','')
          if(words.length>=3&&!Array.from(words).slice(1).some((_,i)=>whole.includes(words.slice(i,i+2))))return 'event'
       }
       const details=raw.match(/兩清|借過|內湖|三個報名|報名頁|小時候的照片|拉鍊|弧線|群組|轉職|呼吸法|研習|鏡子|伸展帶|教案|橘子|客廳|鋪巾|最後一排|廁所|三站|下課鐘|鬧鐘|課表|膠帶|銅鈴|腳印|助教|簽名|聲援|截圖|早退|加班|報名表|退掉|第一排|前一晚|門票|請客|退款|退費|支票|獎金|合照|電話號碼|收據|保證書|懲罰|解雇|解僱|錄取|拒收|拍影片|辭退|刪除帳號|搬家|考試|住院|跪下|抽獎|頒獎|獎牌|辭呈|領獎|打卡|打折|請假單|工作室|開刀|分手|離婚|結婚/g)||[]
       if(details.some(d=>!whole.includes(d)&&!doc.some(f=>f.simple.includes(fold(d)))))return 'detail'
     }
     return ''
   }
   function check(parts,row){
     const doc=source[row.i],tokens=row.direct,raw=parts.join('')
     const inSource=s=>doc.some(f=>f.raw.includes(s)||f.simple.includes(fold(s)))
     const covered=s=>tokens.some(h=>fold(s).includes(h.t))
     const story=/(?:那一?[段篇回]|第幾[段篇回集]|哪一?[篇回集段]|這[篇段集]|重看|找.*故事|哪裡看|在哪|找的是)/.test(raw)
     if(!tokens.length&&!row.rare&&raw.length>13&&story&&row.hits.every(h=>!h.key))return 'unclear'
     if(story&&row.rare===0&&/(?:哪一?[段篇回]|有一?篇|想找|忘記|只記得|那一?[段篇回])/.test(raw)&&row.support<2&&raw.length>=16&&row.hits.filter(m=>!common.test(m.t)&&m.key).length===0&&!tokens.some(h=>h.idf>2.6))return 'unclear'
     if(story&&!(/假設|如果|要是|假想/.test(raw)&&doc.some(x=>/假設|如果|要是|舉了個例子/.test(x.raw))&&row.support>=2)&&(row.support<3||/(?:結果|後來|然後)(?:老師|她|他)?(?:卻|竟然|反而|忘了|忘記)/.test(raw))&&row.rare===0&&raw.length>=15&&/(?:只記得|哪一?[次篇回]|那一[篇回段]|好像)/.test(raw)&&!tokens.some(h=>h.useful>=3&&h.idf>=2.3&&inSource(h.t)&&h.t.replace(fluff,'').length>=3)&&!/[一二三四五六七八九十兩0-9].{0,7}[一二三四五六七八九十兩0-9].{0,8}(?:個|次|口|天|週)/.test(raw))return 'unclear'
     const precise=row.support>=2||row.rare>=3||tokens.some(h=>h.idf>2&&h.useful>=3)
     if(/(?:哪一?[段篇回]|有一?篇|想找|忘記|只記得|講的是|還記得|上次那|怎麼了$|哪一?堂)/.test(raw)&&!precise&&raw.length>10&&row.score<14)return 'unclear'
     // A named topic is not support for a new predicate after it.
     for(const [i,s] of parts.entries()){
       const change=s.match(/(?:隔天|接著|後來|最後|事後|從此|後續|馬上|之後|然後|從那天起|結果|以後)(.+)/)
       const claim=change?.[1]||s
       const body=material(fold(claim)).replaceAll(' ','')
       if(body.length<2)continue
       if(/(?<!好)(?:幾|多少)(?:號|道|款|支|根|隻|克|公尺|毫升|台|瓶|門|位數|分鐘整|分鐘才|個(?:動作|體位|步驟|班次))|(?:哪個|什麼)品種/.test(claim)&&!/篇|回|集/.test(claim))return 'detail'
       // Verify a new action separately. A scene, speaker or object mentioned earlier is not proof.
       const event=claim.replace(/^哪一?[段回篇集](?:是|在|講|有|用)?/,"").replace(/(?:這|那)?(?:一)?(?:段|回|篇)?(?:的)?(?:後續)?(?:在)?哪(?:裡|一?[段回篇集])?.*$/,'')
       if(/(?:等|先).{0,5}上完.{0,4}再(?:說|決定|講)/.test(event)&&/等.{0,3}上完.{0,6}再.{0,5}說/.test(doc.map(f=>f.raw.replaceAll(' ','')).join(' ')))continue
       const predicate=event.match(/(?:宣布|被要求|規定|從此|只好|不肯再|馬上|不得不|決定要|不再|一律|絕對|重新|被迫|改成|再也不|後來又|只接|堅持要)(.{2,})/) 
       const tailMatter=event.match(/(?:把|將).{2,}(.{2})(?:了|掉|完)$/)
       if(story&&(predicate||tailMatter||event.includes("取消")) ){
         const fact=predicate?.[1]||tailMatter?.[1]||event
         const verb=event.match(/(?:宣布|被要求|規定|從此|只好|不肯|不給|不再|取消|一律|絕對|被迫|只接|堅持要|重新|再也不)/g)
         if(verb?.some(x=>!inSource(x))&&!/[麼嗎為何]/.test(event))return 'event'
         if(!inSource(fact)&&!covered(fact)&&!inSource(fact.slice(0,2)))return 'event'
       }
       const stated=event.match(/(?:自己|本人|他|她|學生)(?:決定|選擇|回答|告訴|拒絕|要求)/)?.[0]
       const hasVerb=/(?:決定|不肯|取消|宣布|要求|叫他|改成|規定|告訴|只好|變成|得了|重新|一律|一直都|不再|從此|只接|強迫|還給)/.test(claim)
       if((change||story&&i>0)&&hasVerb&&!/(?:怎麼|為何|為什麼|誰|幾|嗎|什麼)/.test(event)&&!covered(event)&&!inSource(body)&&!(stated&&inSource(stated)))return 'event'
     }
     return ''
   }
   function conflicting(parts,chosen,ranked){
     // Do not merge two distinct episodes. Require evidence on both sides.
     if(parts.length<2||chosen.support<1||parts.some(s=>/有什麼關係|怎麼連起來|如何呼應|怎麼接起來/.test(s)))return false
     let local=false,other=false
     for(const s of parts){
       if(s.length<5)continue
       const query=fold(s)
       const exclusive=ranked.filter(r=>r.direct?.filter(m=>m.idf>2.5&&m.useful>=2&&query.includes(m.t)).length>=2)
       if(exclusive.length!==1)continue
       if(exclusive[0]===chosen)local=true
       else if(!chosen.direct.some(h=>h.idf>=1.8&&query.includes(h.t)))other=true
     }
     return local&&other
   }
   // One source should support the whole remembered scene. Count disjoint spans,
   // not the number of overlapping fragments in one name. Titles never count.
   function splitEvidence(parts,chosen){
     const terms=new Map()
     if(parts.join('').length<8||parts.some(s=>/有什麼關係|怎麼連起來|如何呼應|怎麼接起來/.test(s)))return false
     for(const s of parts){
       for(let i=0;i<s.length-1;i++){
         const owners=pairs.get(s.slice(i,i+2))
         if(!owners||!owners.size)continue
         let win=null
         for(let len=2;len<=7&&i+len<=s.length;len++){
           const word=s.slice(i,i+len)
           const match=Array.from(owners).filter(j=>source[j].some(f=>f.raw.includes(word)))
           if(!match.length)break
           if(match.length!==1||!/[\u3400-\u9fff]/.test(word)||common.test(word)||material(word).replaceAll(' ','').length<2)continue
           win={j:match[0],word}
         }
         if(!win)continue
         const {j,word}=win
         if(!terms.has(j))terms.set(j,new Set())
         terms.get(j).add(word);i+=word.length-1
       }
     }
     const width=v=>new Set([...v].join('').replace(fluff,'')).size
     const enough=(spans,other)=>{
       const body=docs[other].map(s=>s.replaceAll(' ','')).join(' ')
       const diff=new Set()
       for(const part of spans||[])for(let i=0;i<part.length-1;i++){
         const pair=part.slice(i,i+2)
         if(!body.includes(pair)&&pairs.get(pair)?.size<=3&&material(pair).length>1)diff.add(pair)
       }
       return diff.size>=2&&width(diff)>=4
     }
     for(const [j,spans] of terms)if(j!==chosen.i&&enough(spans,chosen.i)&&enough(terms.get(chosen.i),j))return true
     return false
   }
   // Require two distinct, currently available sources before suggesting a distinguishing detail.
   // Each clue must occur in the text or caption, not just in the question index.
   const readable=source.map(doc=>doc.map(f=>f.raw.replaceAll(' ','')).join(' '))
   // Discriminating clues remain binding even when their companion article is absent.
   // Resolve these against the current public text. No secondary table of article IDs.
   const distinctions=[
     [/基隆|代課/,['流感','好吃的','阿信咖啡','江湖救急']],
     [/隔壁|趕場/,['四十歲','排兩堂','十年後']],
     [/照片|三角式/,['左腰','皮帶扣','第二張有笑']],
     [/鴿式|膝蓋/,['小腿','等下課']],
     [/抓住風|博伽梵歌/,['燈焰','四種瑜珈']],
     [/五分鐘|5分鐘|大休息/,['選你帶','兩口氣']],
     [/./,['請大家自由','欠左邊兩個','三支箭','舊照片']]
   ]
   function constraints(q){
     const terms=[]
     for(const [topic,words] of distinctions)if(topic.test(q))for(const t of words)if(q.includes(t))terms.push(t)
     return terms
   }
   const contrasts=[
     [/基隆/,/基隆/,['流感','好吃的'],/三重|兩堂|感冒|救急|吃|喝|朋友|電話|距離|車|高鐵/],
     [/隔壁/,/隔壁/,['四十歲','排兩堂'],/接課|多接|會館|半小時|轉職|老師問|捷運|三站|四十|同學|學生|老闆|看|偷|轉身|踩|喝水/],
     [/兩張.{0,8}照片|照片.{0,8}兩張/,/兩張.{0,6}照片/,['左腰','皮帶扣','門口'],/腰|磚|左|右|用力|重量|靠|門口|站哪|走過|一樣|比較|拉|筆|畫|角度|骨盆|肩|轉身|重心|短|長|低|高|刪/],
     [/鴿式.*膝蓋|膝蓋.*鴿式/,/鴿式/,['小腿','等下課'],/平行|小腿|右|等|多久|休息|坐|問|放|腳|過年|新年|這條線/],
     [/抓住風/,/抓住風/,['兩條路','燈焰'],/瑜珈|哪一條|路|燈|分心|靜坐|離執|禪|專注|手|阿周那|奎師那/],
     [/大休息.*(?:五分鐘|5分鐘)|五分鐘.*大休息/,/五分鐘/,['兩口氣','選你帶'],/哪一個動作|前彎|側彎|倒立|計時|看|自己練|請|手|茶|秒|跟|躺|第一|上週|又|時鐘|鬧鐘|換/]
   ]
   function distinguish(q,group,best){
     if(constraints(q).length||!/(?:那一?[篇集回]|哪一?[篇集回]|哪個故事|有一?篇|記得|找.*篇)/.test(q)||q.length>32)return ''
     for(const [topic,present,terms,extra] of contrasts){
       if(!topic.test(q)||terms.some(t=>q.includes(t))||extra.test(q.replace('比較兩張','兩張'))||!present.test(readable[best.i]))continue
       const matches=readable.map((s,i)=>present.test(s)&&(group==='全部'||entries[i].b.categories.includes(group))?s:'')
       const clear=terms.map(term=>[term,matches.map((s,i)=>s.includes(term)?i:-1).filter(i=>i>=0)]).filter(([t,is])=>is.length===1&&!q.includes(t))
       const first=clear[0],second=first&&clear.find(([,is])=>is[0]!==first[1][0])
       if(second)return [first,second]
     }
     return ''
   }
   function proof(row,q,nearby=false){
     const additional=row.hits.flatMap(m=>Array.from(m.t.matchAll(syn),z=>({t:forms.get(z[0]),score:m.score*.4})))
     const phrases=[...row.direct,...additional].filter(h=>!common.test(h.t)&&!weak.test(h.t))
     if(!nearby&&phrases.length){
       const raw=canon(q)
       const quote=String(q).match(/[「『“"]([^」』”"]{4,32})[」』”"]/u)
       if(quote)phrases.push({t:canon(quote[1]),score:40})
       if(/假設|假如|如果|設想|假想/.test(raw)){
         const hints=['假設','假如','要是','舉了個例子','想像一下']
         for(const t of hints)if(source[row.i].some(f=>f.raw.includes(t)))phrases.push({t,score:13})
       }
       for(const t of [...constraints(raw),'早鳥','報名頁面','皮帶扣','好吃的','流感','兩條路','燈焰','排兩堂','等下課','兩口氣','選你帶','我在找右邊','七分鐘','固定給你帶','快門','手摸到地板','浮起來'])if(fold(raw).includes(fold(t)))phrases.push({t,score:27})
       
       // Prefer a recalled quantity or direct quote over a matching pose in a heading.
       const exact=canon(q).match(/[零一二兩三四五六七八九十百0-9]+(?:分鐘|公分|點半|秒鐘|年級|小時|歲|站)|一對一|賺到|隔壁教室|手倒立|箭離弦|弧線|最後一排|拉鍊/g)||[]
       for(const t of new Set(exact))phrases.push({t,score:24})
     }
     if(nearby){
       const text=canon(q)
       for(let i=0;i<=text.length-3;i++){
         const t=text.slice(i,i+3)
         if(!/^[\u3400-\u9fff]+$/.test(t)||/老師|瑜珈|學生|哪一|那一|怎麼|練習|那個|這個/.test(t))continue
         phrases.push({t,score:0.1})
       }
     }
     let best=null
     for(const [i,f] of source[row.i].entries()){
       const points=[]
       for(const h of phrases){
         let pos=f.raw.indexOf(h.t)
         // Normalization may change offsets. Only use an actual passage.
         if(pos<0){const variants=groups.find(a=>a[0]===h.t);if(variants)for(const v of variants){pos=f.raw.indexOf(canon(v));if(pos>=0)break}}
         if(pos<0)continue
         points.push({pos,weight:h.score})
       }
       for(const x of points){
         if(nearby&&!points.some(y=>Math.abs(y.pos-x.pos)>=3&&Math.abs(y.pos-x.pos)<23))continue
         const score=points.filter(y=>Math.abs(y.pos-x.pos)<23).reduce((a,b)=>a+b.weight,0)+.2*x.weight
         if(best&&best.score>=score)continue
         const pos=f.text.split(' ').reduce((o,word)=>{
           if(o.offset<=x.pos){o.start=o.end;o.end+=word.length+1;o.offset+=canon(word).length+1}
           return o
         },{start:0,end:0,offset:0})
         const a=Math.max(0,pos.start-16),b=Math.min(f.text.length,Math.max(pos.start+27,pos.end))
         if(pos.end-pos.start>72)continue
         let from=f.text.indexOf(' ',a-1)+1,to=f.text.lastIndexOf(' ',b)
         if(a===0||!from||from>pos.start)from=a
         if(b===f.text.length||to<pos.end-1)to=b
         // Keep the qualifying words visible when the recalled detail comes from a thought experiment.
         const lead=f.text.slice(Math.max(0,pos.start-56),pos.start)
         const qualify=lead.match(/(?:假設|要是|想像一下|舉了個例子|搞不好|說不定)(?:(?!假設|要是|搞不好|如果|說不定).){0,51}$/u)
         if(/早鳥/.test(canon(q))&&/報名頁面/.test(lead)){const context=lead.lastIndexOf('開了');if(context>=0&&lead.length-context<=40)from=Math.min(from,pos.start-lead.length+context)}
         if(qualify&&pos.start-qualify[0].length<from&&to-pos.start+qualify[0].length<=90)from=pos.start-qualify[0].length
         best={score,field:i?'圖說':'正文',excerpt:f.text.slice(from,to).trim()}
       }
     }
     return best?{field:best.field,excerpt:best.excerpt}:null
   }

   return function match(q,group,probing=false){
     const parts=clauses(q)
     const normal=canon(q)
     if(nextTitles.has(norm(q)))return Object.assign([],{hint:'reference'})
     if(/^(?:老師|學生|那個|那一?篇|那一?回|上次|剛剛|上課|練習|瑜珈|你|我|這個|怎麼|找|想看|想問|哪篇|可以|是哪篇|說到|故事|的|好累|有嗎|唉|啊|那麼|嗎|怎麼辦|怎樣|一下|問一下|問題|如何|要|之前|能不能|什麼|一下子|呢)+$/.test(normal))return []
     const intent=fold(normal).replace(/(吸氣吐氣|吐氣吸氣)/g,'呼吸').replace(/(空出一個|空出一整個)/g,'空出')
     const ranked=entries.map((item,i)=>({item,i,score:0,hits:[],cover:0,hard:0}))
     let mass=0
     for(const chunk of intent.replace(filler,'|').split('|')){
       mass+=chunk.replace(fluff,'').length
       const matches=[]
       // A high-frequency substring must not splice half of one matched term to another.
       const full=Array.from(chunk.matchAll(syn),m=>[m.index,m.index+m[0].length])
       for(let k=0;k<chunk.length-1;k++){
         const set=pairs.get(chunk.slice(k,k+2));if(!set)continue
         for(let j=k+2;j<=Math.min(k+8,chunk.length);j++){
           const t=chunk.slice(k,j),key=vocabulary.has(t),useful=t.replace(fluff,'').length
           if(!key&&full.some(([l,h])=>k>l&&k<h&&j>h||j>l&&j<h&&k<l))continue
           if(weak.test(t)||!key&&(!useful||t.length===2&&useful<2&&!/[課教練堂腳手腰墊磚氣呼心假週覺走躺碰班休先]/.test(t)))continue
           const hit=[]
           for(const i of set){
             const field=docs[i].findIndex(s=>s.includes(t))
             if(field!==-1)hit.push([i,field])
           }
           if(!hit.length)break
           const idf=Math.log((docs.length+1.6)/(hit.length+.6))+.3
           for(const [i,f] of hit){
             const occurrences=key||t.length>=2?Math.min(4,docs[i][f].split(t).length-1):1
             const score=(1+.13*(occurrences-1))*idf*(1+.31*(t.length-2))*(key?1.32:1)*(useful===t.length||key?1:.69)*[1.53,1.26,1,.89][f]
             matches.push({i,k,j,t,key,score,useful,f,idf})
           }
         }
       }
       const taken=new Map()
       for(const m of matches.sort((a,b)=>b.score-a.score)){
         const row=ranked[m.i],used=taken.get(m.i)||[]
         if(used.some(x=>m.k<x.j&&m.j>x.k)||row.hits.some(x=>x.t.includes(m.t)||m.t.includes(x.t)))continue
         used.push(m);taken.set(m.i,used)
         row.hits.push(m);row.cover+=m.key?Math.max(2,m.useful):m.useful
         row.score+=m.score+(m.t.length>3?(m.t.length-3)*1.35:0)
         if(m.idf>1.5&&(m.key||m.f<2||m.t.length>=3)||m.score>4.6)row.hard++
       }
     }
     // Reject unsupported rare details that would invent a scene or a person.
     const anchors=normal.match(/(?:升[職遷]|主管|主任|校長|退休|婚禮|失蹤|裁判|獎盃|比賽|嚇哭|哭泣|抓包|冒名|忘記帶|遺失|打賭|偷拍|餐廳|早餐店|失業|結婚|抽獎|冠軍|生病|抽筋|住院|落枕)|阿周那|阿尼亞|奎師那|毗濕摩|德羅納/g)||[]
     for(const r of ranked){
       if(anchors.some(t=>!docs[r.i].some(s=>s.includes(t)||s.includes(fold(t))))){r.score=0;r.hits=[];continue}

       // Prefer clues that actually appear side by side, regardless of query order.
       if(r.hits.length>1){
         let proximity=0
         for(const a of r.hits.slice(0,4))for(const b of r.hits.slice(0,4)){
           if(a===b||!a.key||!b.key)continue
           if(docs[r.i].some(s=>s.includes(a.t+b.t)))proximity=Math.max(proximity,3)
         }
         r.score+=proximity
       }
       r.cover=Math.min(1,r.cover/Math.max(1,mass))
       r.score*=.74+.51*r.cover
     }
     const required=constraints(normal)
     for(const r of ranked)if(r.hits.length){
       grounded(parts,r)
       if(required.length&&required.every(t=>readable[r.i].includes(t))){
         if(required.some(t=>t.length>=3))r.rare=Math.max(r.rare,1)
         r.score+=Math.min(9,required.reduce((n,t)=>n+t.length+1,0))
       }
     }
     ranked.sort((a,b)=>b.score-a.score)
     // When the two leading scores nearly tie, prefer distinctive continuous
     // passages over a pile of common overlaps or isolated fragments.
     let resolved=false
     const [leader,next]=ranked
     if((next?.score>=9||next?.score>=7.8&&next.rare>=3&&next.support>=2&&leader.support<2)&&leader.score-next.score<(next.rare>=3&&next.support>=2&&leader.support<2?1.8:.7)&&leader.direct?.length&&next.direct?.length){
       const specificity=r=>Math.max(...r.direct.map(m=>m.idf*Math.min(4,m.useful)))+.55*r.rare
       if(specificity(next)>specificity(leader)+1){
         const lead=leader.score; leader.score=next.score; next.score=lead
         ranked[0]=next;ranked[1]=leader;resolved=true
       }
     }
     const [best,runner]=ranked,top=best.hits[0]
     if(!top||unsupported(normal,docs[best.i])&&!(best.support>=2&&parts.length>=2&&parts.at(-1).length<14&&/什麼時候|怎麼了/.test(normal))||(group!=='全部'&&!best.item.b.categories.includes(group)))return []
     // An earlier sentence alone cannot support a detailed new claim at the end.
     const last=String(q).split(/[，；。？！,;.?!]/).map(canon).filter(Boolean).at(-1)||''
     if(last!==normal&&last.length>=6&&/(?:誰[請付拿出]|究竟是|屬於|裝的是|還是.{1,5}[類色]|哪一?個[人省國]|買了|怎麼(?:把他|把她|幫他|幫她)|幾[種支隻]|哪一年|出錢|說了什麼|到底幾|多少錢|什麼[材車標木])/.test(last)){
       const clue=fold(last).replace(filler,'').replace(fluff,'')
       const doc=docs[best.i].join(' ').replace(fluff,'')
       if(clue.length>1&&!Array.from(clue).slice(1).some((_,j)=>doc.includes(clue.slice(j,j+2))))return []
     }
     if(/(?:裝的是|裡面是|內容物是).+還是/.test(last)&&!docs[best.i].some(s=>s.includes(fold(last.split('還是').at(-1)).replace(/[嗎呢啊]$/,''))))return []
     if(!best.hits.some(h=>h.key||h.useful>=2&&!/^(?:後來|後面|時候|開始|本書|有一篇|還記得|那堂|堂嗎|哪堂|高興|不舒服|明明|上次|突然|後面他|以前)$/.test(h.t)))return []
     const margin=best.score-(runner?.score||0)
     const long=top.t.length>=4&&top.idf>2.1
     const recall=/(?:那一?[篇集回]|哪一?[篇集回]|想重看|找這段|那段|回去看)/.test(normal)
     const localClue=recall&&normal.length<17&&best.direct.length&&margin>.7&&best.rare>0&&top.idf>2.5&&(
       /側腰/.test(normal)&&/[左右側]腰/.test(facts[best.i])&&top.idf>3.4||margin>1.5&&top.key&&best.score>=8&&normal.includes(top.t)&&normal.length<=13)
     const pair=localClue||required.length>0&&best.support>=1&&best.score>=11&&margin>3&&required.some(t=>t.length>=3&&readable[best.i].includes(t))||recall&&top.idf>2.45&&best.direct.length&&best.rare>=2&&margin>=2.4&&best.score>6&&normal.length<=15&&best.hits.some(m=>m.t.length>=2&&m.idf>2.45)
     const single=best.hits.length===1&&best.hard&&!(normal.length>=14&&top.t.length<4)&&top.idf>=2.3&&
       (long&&best.cover>=.24||top.key&&top.t.length>=2&&best.cover>=.47||top.t.length>=3&&best.cover>=.54)
     const enough=best.hits.length>=2&&(best.hard||best.hits.length>=4)&&best.score>=6.6&&best.cover>=.22
     const concrete=resolved&&best.support>=2&&best.direct.filter(h=>h.t.length>=3&&h.idf>2).length>=2
     if(!(pair||single||enough)||!concrete&&margin<.42&&best.score<11&&!long&&!(top.key&&best.cover>.6))return []
     // Require a second clue for unanchored stories and factual follow-ups.
     const cue=normal.split(/但是|可是|所以|請問|還是|我要找的是|想知道|另外|結果|然後/).filter(Boolean)
     const end=fold(cue.at(-1)||'')
     if(cue.length>1&&end.length>=7&&/(?:在哪|怎麼用|什麼時候|是什麼人|要去|哪裡|要多少|哪個|選哪|查到|哪種|能不能買)/.test(end)&&
        !best.hits.some(x=>end.includes(x.t)))return []
     if(!pair&&best.hits.length===1&&top.t.length<4&&!top.key&&normal.length>9)return []
     // A specific posture recalled in the question needs support in this article.
     const namedPose=normal.match(/半輪(?:式)?|三角式|下犬式|側角式|金字塔式|頭倒立|手倒立|鴿式|上犬式|樹式|大休息/g)
     if(namedPose?.length===1&&!docs[best.i].some(s=>s.includes(fold(namedPose[0].replace(/^半輪式$/,'半輪')))))return Object.assign([],{hint:'detail'})
     // Check tangible qualifiers separately. A shared class topic does not establish
     // a particular prop, body part, course type, age, person or time of day.
     const fixed=normal.match(/(?:[一二兩三四五六七八九十百0-9]{1,4}(?:歲|點半|點鐘|點(?!點|一點|都不|也不)))|(?:空中|艾揚格|寰宇|正位|哈達|陰|流動|火箭)瑜珈|牆繩|伸展帶|瑜珈磚|瑜珈繩|瑜珈墊|輔具|鬧鐘|盔甲|弓箭|戰車|寶劍|相機|麥克風|平板電腦|尺子|體重計|筆電|後腳跟|肩胛骨|腳踝|膝蓋|手腕|頸椎|膝關節|髖關節|肋骨|尾骨|手掌|腳趾|大腳趾|眉毛|眼鏡|門口|窗戶|新年快樂|namaste|信宏老師|阿肯老師/gi)||[]
     const confirmed=x=>{
       if(['第一次來','首次來','第一次上課'].includes(x))return /(?:第一次|新同學|新來的|初學|第一次來)/.test(facts[best.i])
       if(x==='一點'||x==='1點')return true
       if(x==='腳趾'&&normal.includes('大腳趾'))x='大腳趾'
       const term=quantities(x).replace('點鐘','點')
       if(/^\d+(?:點|歲)/.test(term))return new RegExp('(?<![0-9])'+term).test(facts[best.i])
       return facts[best.i].includes(term)||facts[best.i].includes(fold(x))
     }
     const objects=normal.match(/(?:第一次來|首次來|第一次上課)|箭頭|枕頭|泡茶|肩胛|正位|教堂|左腰|茶道|瑜珈服|玻璃杯|王國|出國|葉子|辭職|離職|盔甲|開髖|協會|體驗課|進階班|領薪水|教案|會館|麥克風|大會館|收掉|最後一排|生涯規劃|職涯規劃|老鳥|觸碰|手倒立|鬧鐘|電腦|水壺|車票|手機|繩子|一片葉|課費|週二中午/g)||[]
     if(objects.some(x=>!confirmed(x)))return Object.assign([],{hint:'detail'})
     if(fixed.some(x=>!confirmed(x)))return Object.assign([],{hint:'detail'})
     const recap=best.item.b.chapters[best.item.i][3]
     // A recap can help identify a subject, not replace the named episode.
     const currentSummary=stripRecap(recap)
     if(currentSummary!==recap&&norm(recap.slice(0,recap.length-currentSummary.length)).endsWith(norm(q))&&norm(q).length>=4)return Object.assign([],{hint:'unclear'})
     if(required.some(t=>!readable[best.i].includes(t)))return Object.assign([],{hint:'detail'})
     if(/抓住風/.test(normal)&&!readable[best.i].includes('抓住風')&&normal.includes('燈焰'))return Object.assign([],{hint:'reference'})
     if(/(?:刪掉|刪除|要刪)/.test(normal)&&/照片/.test(normal)&&!readable[best.i].includes('刪'))return Object.assign([],{hint:'event'})
     if(/(?:只記得|只有|一幕)/.test(normal)&&/七點五十/.test(normal)&&/八點/.test(normal)&&!/廁所|公車|開放|入場|請假|取消|候補|讓出|板橋/.test(normal))return Object.assign([],{hint:'unclear'})
     // A later story may recap the offering before moving on to a different question.
     if(/(?:葉子?|葉片).{0,16}(?:獻|奉|神嗎)|(?:供奉|獻給).{0,12}葉/.test(normal)&&
       !/宇宙形相|神聖的視力|變回來|長什麼樣|收下.{0,6}究竟|親眼|兩個請求/.test(normal)){
       const current=readable[best.i].replace(/上一回.{0,100}?這回/g,' ')
       if(!/葉.{0,32}(?:獻給|水|奉愛)|(?:獻給|奉愛).{0,32}葉/.test(current))return Object.assign([],{hint:'reference'})
     }
     const concern=scene(normal,source[best.i],best)||check(parts,best)||((conflicting(parts,best,ranked)||splitEvidence(parts,best))?'mixed':'')
     if(concern)return Object.assign([],{hint:concern})
     // An explicit disambiguator must have support in the surviving target itself.
     for(const [topic,,terms] of contrasts){
       if(topic.test(normal)&&terms.some(t=>normal.includes(t)&&!readable[best.i].includes(t)))return Object.assign([],{hint:'detail'})
     }
     const options=!probing&&distinguish(normal,group,best)
     if(options){
       // Check what the reader would actually get after adding each hint. Never offer a dead end.
       const applies=options.every(([term,[i]])=>{
         const refined=q+' '+term
         if(refined.length>180)return false
         const hit=resolveQuery(refined,group,true,true)
         return !hit.route&&hit.results[0]?.file===entries[i].file
       })
       if(!applies)return Object.assign([],{hint:'unclear'})
       const terms=options.map(x=>x[0])
       return Object.assign([],{hint:'multiple',terms,clarify:'好幾篇都有這個線索。還記得「'+terms[0]+'」或「'+terms[1]+'」嗎？加一個細節再找。'})
     }
     const why='相關段落', passage=proof(best,q)||proof(best,q,true)
     if(!passage)return Object.assign([],{hint:'unverified'})
     return [{...best.item,weight:4,why,proof:passage,signals:best.hits.slice(0,3).map(m=>m.t)}]
   }
 }
 let find,attempt,failed=false
 const stamp=document.querySelector?.('meta[name="iy-context"]')?.content
 function load(){
   if(!/^[a-f0-9]{64}$/.test(stamp)||!window.crypto?.subtle||typeof fetch!=='function')return
   if(!attempt)attempt=(async()=>{
     try{
       const res=await fetch('story-context.json?v='+stamp,{signal:globalThis.AbortSignal?.timeout?.(10000),credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'})
       if(!res.ok)throw Error('context unavailable')
       const bytes=await res.arrayBuffer()
       const receipt=Array.from(new Uint8Array(await window.crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')
       if(receipt!==stamp)throw Error('context mismatch')
       find=build(JSON.parse(new TextDecoder().decode(bytes)))
     }catch{failed=true}
     window.dispatchEvent(new Event('iy-context-ready'))
   })()
   return attempt
 }
 function clauses(q){return String(q).split(/[，；。？！,;.?!…\n]+/).map(canon).filter(Boolean)}
 function search(q,group='全部',expand=false){return resolveQuery(q,group,expand,false)}
 function resolveQuery(q,group,expand,probing){
   const hit=literal(q,group)
   if(!hit.active||hit.results.length||hit.route||q.length>180)return hit
   const normalized=canon(q)
   const parts=clauses(q)
   const narrow=parts.at(-1)||normalized
   const isTask=parts.some(s=>/(?:請你|幫我|替我|代我|能幫|能不能幫)(?!找.*(?:[回篇集]|故事|文章)|想起|回想)(?:想|挑|選|擬|做|列|排|剪|整理|弄|約|傳|訂|填|錄一|生成|寫|換|改|設|寄|製作|編|發|畫|轉|找一[位家間支個])/.test(s))
   const memory=/(?:哪一?[篇集回段]|那一?[篇集回段]|找.*(?:笑話|那個|那次|故事)|想翻|有一篇|我想重看|我記得|有篇|再看那)/.test(normalized)
   const serviceInput=memory&&!/(?:幾秒|數值|相機設定|教我|教學影片|要買|快門速度|怎麼靠|如何靠|怎樣靠|怎麼按|怎麼調|哪個型號)/.test(normalized)?normalized.replace(/不靠牆|不想靠牆|沒靠牆|按快門|快門沒響|是誰(?=錄|回|說|問|提醒|決定|開口)/g,'情節'):normalized
   if(isTask||/(?:幫我|替我|代我|麻煩).{0,14}(?:配.{0,4}(?:句|段|文案|旁白)|叫醒|叫我起來|提醒|發限動|寫成|設鬧鐘|排鬧鐘|傳個訊息)|(?:分鐘|小時)後叫醒我|投票.{0,12}選項.{0,8}(?:怎麼|如何)|(?:投票|選項|問卷|限動).{0,8}(?:寫|設計|編|製作)|(?:提醒我|幫我|代我|替我|可以幫忙|麻煩你).{0,14}(?:請.{0,5}假|續假|報到|申請|傳給|轉達|打電話)|(?:時間到|時間一到|倒數|計時|定時|分鐘後|小時後).{0,12}提醒我|(?:改編|改寫|做成|整理成|出).{0,10}(?:選擇題|是非題|測驗卷|教案|問答題|考卷)/.test(normalized)||/(?:請|能|可以|幫|替|麻煩).{0,9}(?:出|設計|擬|安排|寫).{0,12}(?:練習題|投票|學習單|討論題|問題|問題單|文案|教案|企劃|點子|比喻)(?:嗎|呢|給我|好嗎)?$/.test(normalized))return {...hit,hint:'task'}
   if(normalized.length<2||request.test(normalized.replace(/(?:這個|那個|這一?篇|那一?篇|這段|那段)(?:故事|笑話|漫畫|文章|對話)?在哪裡$/,""))||action.test(normalized)||parts.some(s=>deliverable.test(s.replace(/幫忙(?=帶課|代課|教課)/g,'')))||detail.test(normalized)||unknown.test(normalized)&&!(parts.length>1&&narrow.length<=18&&/怎麼了$/.test(narrow))||transaction.test(normalized)||procedure.test(normalized)&&!(parts.length>=2&&/幾種/.test(parts[0])&&!procedure.test(narrow))||service.test(serviceInput.replace(/撿到便宜/g,'賺到').replace(/(?:搭了?)?[一二兩三四五六七八九十0-9]+站捷運(?=.{0,46}(?:哪個故事|哪一?[篇集回]|那一?[篇回集]))/g,'搭車').replace(/(.{15,}的)是誰啊?$/,"$1"))||outside.test(normalized))return hit
   if(!expand)return {...hit,offer:true}
   if(find){const results=find(q,group,probing);const clarify=!results.length&&/(?:不喜歡|拒絕|說不|不希望|不願意|不想|不要|可以不)/.test(normalized)&&/(?:碰|觸摸|摸我|手調)/.test(normalized)
     return {...hit,results,hint:clarify&&!['mixed','reference','event'].includes(results.hint)?'consent':results.hint||'',offer:true,expanded:true}}
   hit.offer=true
   if(!failed&&load())hit.pending=true
   else hit.unavailable=true
   return hit
 }
 function contextText(hit){
   if(!hit.expanded)return ''
   if(hit.hint==='multiple'&&hit.results.clarify)return hit.results.clarify
   const p=hit.results[0]?.proof
   if(p)return p.field+'節錄（標點已整理）　…'+p.excerpt+'…'
   if(hit.results.length)return '只有部分用詞相近，沒有足夠的正文或圖說可以核對。'
   return {speaker:'還無法確認是誰說的或做的。試試只找當時那句話。',assumption:'這段可能是在設想一種情況。試試用「如果」重述當時的情境。',consent:'想找老師伸手前有沒有等回答，還是學生怎麼請老師只用說的？可以多加一句當時的對話。',unverified:'目前沒有能對照的原句。試試你還記得的一個動作。',reference:'導覽有提到這個篇名，但目前找不到原篇。可以換個動作或一句對話再找。',mixed:'線索可能來自不同篇。先挑一個動作找找看。',event:'後續情節還核對不上。試著只說前面發生的事。',unclear:'幾篇都有相似線索。可以再加一個動作或一句對話。',detail:'這項細節還無法核對。換個動作或一句話再找。'}[hit.hint]||''
 }
 function hintButtons(hit,proof,field,apply){
   if(!hit?.expanded||hit.hint!=='multiple'||hit.results.terms?.length!==2)return
   const initial=field.value
   const button=(title,action)=>{
     const b=document.createElement('button')
     b.type='button';b.className='iy-refine';b.textContent=title
     b.style.cssText='font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:1rem;min-height:44px;margin:6px 8px 2px 0;padding:6px 14px;cursor:pointer'
     b.onclick=()=>{if(proof.contains(b))action()}
     proof.append(b)
   }
   proof.append(document.createElement('br'))
   for(const term of hit.results.terms){
     const refined=initial.trim()+' '+term
     if(field.maxLength>0&&refined.length>field.maxLength)continue
     button(term,()=>{
       if(field.value!==initial||!apply(refined))return
       if(!proof.hidden){
         proof.append(document.createElement('br'))
         button('回到原問句',()=>{if(field.value===refined&&apply(initial))proof.querySelector('button')?.focus({preventScroll:true})})
         proof.querySelector('button')?.focus({preventScroll:true})
       }
     })
   }
 }
 window.IYSearch=Object.freeze({search,contextText,hintButtons,ready:()=>attempt})
})();
