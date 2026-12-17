// Narrative facts and interlocks are saved independently of scene and workshop renderers.
export const chapters = [
  {
    name:'地下能源機房', english:'The Underground Power Chamber', station:'維修工具架', archive:'能源控制台', core:'中央能源核心', exit:'運輸升降閘',
    arrival:'四道閘門同時落下。我記得自己正在量電壓……先找回工具，看看是誰斷了電。',
    task:'領取導通探棒，辨認兩條電源軌。', tool:'導通探棒', stationText:'探棒還在，接地夾卻被人拔下。值班卡寫著「紅軌供電、藍軌回流」。我把探棒扣回腰帶。',
    paper:'頁邊的兩條平行線，是我標記供電與回流的方式。', keepsake:'剪線鉗封條', keepsakeText:'封條沒有熔痕。線是切斷的。',
    archiveText:'事故前 01:17，主控制線被切斷。切口平整，絕緣皮沒有過熱痕跡。這次斷電是人為操作。',
    discovery:'紀錄 01 · 冷切口', transition:'升降閘通電了。樓上的閱覽燈亮了一盞，圖書館裡還留著交接紀錄。',
    diagnostic:{label:'斷電導通測試',fixture:'已隔離的備用麵包板：舊線把 P 軌和 N 軌短接。測試時電源保持關閉。',probes:[['P1 ↔ P6','導通，同一條電源軌'],['P1 ↔ N1','導通，兩條獨立電源軌異常相連'],['a2 ↔ f2','開路，中間溝槽隔離']],evidence:1,actions:['移除紅藍軌之間的舊跨線','把 5V 同時接到兩條軌','接通電源再檢查'],answer:0,reason:'未供電時兩軌仍相通，先移除短接線才能安全送電。'}
  },
  {
    name:'失落的地下圖書館',english:'The Forgotten Underground Library',station:'閱覽索引台',archive:'顯影牆刻',core:'水晶閱覽燈',exit:'書架暗門',
    arrival:'應急燈只照亮索引台。我的 LED 草圖夾在書裡，牆上的字卻看不清。',
    task:'在索引台找到燈具的維修頁碼。',tool:'照明索引卡',stationText:'索引卡上有兩條批註：「長腳 A、平邊 K」和「串入 330Ω」。修好吊燈，斜射光就能顯出牆刻。',
    paper:'一小片刮痕指向吊燈。畫下它的人想讓後來者看見牆刻。',keepsake:'黃銅書籤',keepsakeText:'書籤背面刻著鐘塔的檔案印記。',
    archiveText:'牆刻記載，研究團隊以電子控制器取代各自獨立的魔法機關。後來所有控制線都集中到同一處。書架後的轉軸露出，鐘塔檔案的索引也找到了。',
    discovery:'紀錄 02 · 集中的控制線',transition:'書架向一側滑開。索引上的印記和鐘塔檔案匣完全一樣。',
    diagnostic:{label:'燈具檢修台',fixture:'拆下的舊燈板已斷電。請檢查 LED 和電阻的連接方式，確認電流必須經過電阻，不能透過其他導線直接繞過電阻。電阻的作用是限制流經 LED 的電流，避免電流過大而造成元件損壞。',probes:[['陽極標記','長腳 A，朝輸出側'],['回流導線','K 到 GND 導通'],['電阻兩端','約 0Ω；銅橋直接跨過 330Ω']],evidence:2,actions:['調換電阻兩端','拆掉電阻兩端的銅橋','把陰極接回 D9'],answer:1,reason:'銅橋讓電流繞過電阻。拆掉它，電流才會流經限流電阻。'}
  },
  {
    name:'皇家警報鐘塔',english:'The Royal Alarm Tower',station:'警報監測表',archive:'封蠟檔案匣',core:'鐘擺調速器',exit:'鐘樓隔離閘',
    arrival:'整座鐘樓在報警，桌上的蜂鳴器卻沒有規律音高。我要分開檢查警報迴路和測試迴路。',
    task:'讀取監測表，比對驅動腳與電源腳。',tool:'鐘塔巡檢牌',stationText:'牆上的紅燈接的是環境警報。桌上的元件是兩腳被動壓電片，預設程式只在 D6 輸出 880Hz。',
    paper:'紙上的 D6 被圈了三次；旁邊有人又畫了一根 5V 線。',keepsake:'折斷的巡檢印章',keepsakeText:'印章缺角恰好對得上撕裂的保護紀錄。',
    archiveText:'撕裂的紀錄寫著：「出口感測器已完工。核心若持續過載，四門會永久封鎖。」鐘聲是過載保護，不是入侵通報。',
    discovery:'紀錄 03 · 封鎖倒數',transition:'擺錘回到等時節拍，紅燈熄滅。大殿的安全繼電器終於切到測試檔。',
    diagnostic:{label:'雙通道訊號探頭',fixture:'觀察原先的錯線：驅動程式執行中，但壓電片只在通電瞬間響了一下。',probes:[['D6 對 GND','方波，880Hz'],['蜂鳴器＋對 GND','固定 5V，沒有週期變化'],['蜂鳴器−對 GND','0V，共同參考地']],evidence:1,actions:['把被動壓電片長接 5V','拔掉 GND','移除 5V 舊線，改由 D6 驅動'],answer:2,reason:'固定電壓不會產生持續的測試音；正端需要 D6 的週期訊號。'}
  },
  {
    name:'古代封印大殿',english:'The Ancient Sealed Chamber',station:'感測器校準座',archive:'中央覆寫紀錄',core:'懸浮封印核心',exit:'圓形封印門',
    arrival:'安全聯鎖剛剛放行。地上的四條刻線都匯到同一顆核心，最後一條來自出口的 Echo。',
    task:'在校準座讀取測試距離與門檻。',tool:'20 cm 校準尺',stationText:'校準尺標出 20 cm。Trig 送出觸發，Echo 回報往返時間；量得時間後要除以二，才是到物體的距離。',
    paper:'最後一頁畫著四個獨立的控制迴路。有人把它們刪去，改畫成一條總線。',keepsake:'核心覆寫銘片',keepsakeText:'銘片上同時刻著能源、照明、警報及測距的接點。',
    archiveText:'覆寫者想用一顆核心接管四套設備。回授過載後，他切斷供電來阻止失控，卻觸發四門封鎖。現在四條支路已恢復獨立控制，出口能安全開啟。',
    discovery:'紀錄 04 · 覆寫命令',transition:'四條迴路各自接手負載。騎士穿過圓門，第一次聽見地下室之外的風聲。',
    diagnostic:{label:'Echo 校準尺',fixture:'拿已知距離的反射板校準維修記錄。聲速採 0.0343 cm/μs。',probes:[['10 cm 標記','Echo 約 583 μs'],['20 cm 門檻','Echo 約 1166 μs'],['40 cm 標記','Echo 約 2332 μs']],evidence:1,actions:['1166 × 0.0343，約 40 cm','1166 × 0.0343 ÷ 2，約 20 cm','用 Trig 的 10 μs 代入距離'],answer:1,reason:'Echo 時間包含去程和回程；20 cm 的反射板相當於約 40 cm 的聲波路程。'}
  }
];

export function newCampaign(mode='classroom') {
  return {mode,stations:[],records:[],keepsakes:[],diagnosed:[],relay:false};
}
export function mark(list,value) {
  if(!list.includes(value)) list.push(value);
}
export function suppliesActive(game,room) {
  if(room===0 || game.learning?.assigned===room) return true;
  if(!game.completed.includes(room-1)) return false;
  if(room===1) return game.story.relay;
  if(room===2) return game.story.records.includes(1);
  return true;
}
export function benchBlock(game,room) {
  if(!suppliesActive(game,room)) return ['','先恢復機房能源並合上繼電器。','需要圖書館牆刻提供的鐘塔索引。','鐘塔警報必須先解除，安全迴路才能測試。'][room];
  if(!game.story.stations.includes(room)) return '先調查'+chapters[room].station+'，取得'+chapters[room].tool+'。';
  if(!game.collected.includes(room)) return '先到收納箱，取齊這間房的電子元件。';
  if(!game.notes.includes(room)) return '先翻閱本房研究手冊，辨認元件與接腳。';
  if(game.story.mode==='adventure'&&!game.story.diagnosed.includes(room)) return '進入'+chapters[room].core+'的診斷台，量測備用線路並排除故障。';
  return '';
}
export function archiveBlock(game,room) {
  if(!suppliesActive(game,room)) return '上游機關尚未啟用，檔案無法讀取。';
  if(!game.completed.includes(room)) return ['控制台尚無電源。','缺少斜射燈光，看不清石壁上的細刻。','警報仍響，檔案匣處於保護狀態。','待感測器確認 20 cm 內的物體後才能解密。'][room];
  if(room===0&&!game.story.relay) return '供電軌已修好。請到中央能源核心合上繼電器。';
  return '';
}
export function apparatusOn(game,room) {
  return game.completed.includes(room)&&(room!==0||game.story.relay);
}
export function passageOpen(game,room) {
  return apparatusOn(game,room)&&game.story.records.includes(room)&&suppliesActive(game,room);
}
export function guideTarget(game,room) {
  const s=game.story;
  if(!s.stations.includes(room))return 'station';
  if(!game.collected.includes(room))return 'box';
  if(!game.notes.includes(room))return 'notes';
  if(!game.completed.includes(room))return 'work';
  if(room===0&&!s.relay)return 'core';
  return s.records.includes(room)?'exit':'archive';
}
export function objective(game,room) {
  const story=game.story;
  if(!story.stations.includes(room)) return chapters[room].task;
  if(!game.collected.includes(room)) return '從收納箱逐件取出本房的元件。';
  if(!game.notes.includes(room)) return '到研究桌讀取散落的手冊頁。';
  if(story.mode==='adventure'&&!story.keepsakes.includes(room)) return '檢查空箱的夾層，取出事故證物。';
  if(story.mode==='adventure'&&!story.diagnosed.includes(room)) return '到'+chapters[room].core+'量測故障並判讀紀錄。';
  if(!game.completed.includes(room)) return '到維修桌接線並測試電路。';
  return archiveBlock(game,room)||(!story.records.includes(room)?'調查'+chapters[room].archive+'，取回事故紀錄。':'前往'+chapters[room].exit+'離開。');
}
