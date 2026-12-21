
import {componentImage} from './inventory.js';
const sketch=(id,caption)=>`<figure class="field-sketch"><img src="${componentImage(id)}" alt="${caption}"><figcaption>${caption}</figcaption></figure>`;
const lines=(pairs)=>`<svg class="circuit-diagram" viewBox="0 0 430 ${pairs.length*55+55}" role="img" aria-label="${pairs.map(p=>p.join(' 連接 ')).join('；')}"><rect x="3" y="5" width="122" height="${pairs.length*55+35}" rx="8"/><text x="64" y="29" text-anchor="middle">Arduino UNO</text>${pairs.map(([from,to],i)=>`<text x="64" y="${i*55+63}" text-anchor="middle">${from}</text><path d="M125 ${i*55+58} H265"/><circle cx="125" cy="${i*55+58}" r="4"/><circle cx="265" cy="${i*55+58}" r="4"/><text x="280" y="${i*55+63}">${to}</text>`).join('')}</svg>`;
const breadboard=`<svg class="circuit-diagram breadboard-map" viewBox="0 0 430 235" role="img" aria-label="P 電源軌全段相通，N 電源軌全段相通。第 2 列 a 到 e 相通，第 2 列 f 到 j 相通；兩組跨溝不通。不同列不相通。"><text x="15" y="24">P 電源軌：P1 ━ P2 ━ … ━ P12</text><text x="15" y="55">N 電源軌：N1 ━ N2 ━ … ━ N12</text><path d="M40 112 H385 M40 181 H385"/><text x="15" y="92">同一列的五孔導通</text>${['a2','b2','c2','d2','e2'].map((s,i)=>`<circle cx="${40+i*86}" cy="112" r="5"/><text x="${28+i*86}" y="134">${s}</text>`).join('')}<text x="145" y="160">中央溝槽：不相通</text>${['f2','g2','h2','i2','j2'].map((s,i)=>`<circle cx="${40+i*86}" cy="181" r="5"/><text x="${28+i*86}" y="208">${s}</text>`).join('')}</svg>`;
export const chapters=[
 {name:'Arduino 與麵包板',pages:[
  {title:'讓電流找到回家的路',html:`${sketch('uno','Arduino UNO · 5V 微控制器板')}<p>Arduino 依預先載入的程式讀取感測器、控制輸出。本遊戲已設定程式，你只需專注於硬體接線。</p><p><b>5V</b> 是相對於 <b>GND（0V 參考點）</b>的供電。GND 並不是把電流丟掉的地方，而是電路共同的回流與電位參考。</p><p>電源、負載與回流路徑要形成完整電路，負載才有持續電流。未接 GND 常會造成開路；直接把 5V 與 GND 相連則是短路，可能因電流過大而損壞元件。</p><p class="margin-note">本關先建立供電幹線：5V → P 電源軌；GND → N 電源軌。後續負載才接入這兩條幹線。</p>`},
  {title:'看得見的孔，看不見的連通',html:`${breadboard}<p>本遊戲 P1–P12 全段相通，N1–N12 全段相通，但 P 與 N 互不相通。一般區每一列 a–e 五孔相通、f–j 五孔相通；中央溝槽分隔兩側，不同列也不相通。</p>${lines([['5V','P1（任一 P 孔）'],['GND','N1（任一 N 孔）']])}<p><b>除錯：</b>同一組孔上的兩根線視為同一個電氣節點。電源軌不是每個普通孔都會自動相通！實體麵包板的長電源軌也可能中途斷開，應先確認型號或量測。</p>`}
 ]},
 {name:'LED 與電阻',pages:[
  {title:'一顆有方向的光',html:`${sketch('led','LED · 陽極 A（+），陰極 K（−）')}<p>LED 是發光二極體。正向偏壓使載子在半導體中結合並釋放光；反向連接時通常不導通，所以接反會不亮。</p><p>未剪腳的常見 LED：長腳是陽極 A，短腳是陰極 K；外殼平邊通常標示陰極。若引腳已剪短，應查元件資料表確認。</p><p>LED 不是電阻，不能直接跨接 5V 或直接由輸出腳供電而不限制電流。必須<b>串聯限流電阻</b>，讓同一股電流流經 LED 與電阻。</p><p class="margin-note">本關 D9 輸出 HIGH。D9 → 330Ω → LED A → LED K → GND，形成完整電路。</p>`},
  {title:'用電阻保護魔力之光',html:`${sketch('resistor','330Ω · 橙、橙、棕、金（±5%）')}<div class="series-diagram" role="img" aria-label="D9 接 330 歐姆電阻，再接 LED 陽極 A，LED 陰極 K 接 GND"><b>D9</b><span>─ [ 330Ω ] ─</span><b>LED A → K</b><span>─ GND</span></div><p>以上是串聯示意。電阻也可以放在 LED 陰極與 GND 之間；同樣能限制整條支路的電流。麵包板的電氣等效接法也可通過測試。</p><p>近似公式：<b>I = (5V − LED 正向壓降) ÷ R</b>。例如紅色 LED 壓降約 2V，330Ω 約為 9mA；實際數值依 LED 而變。</p><p>電阻過大：電流較小、亮度較低。過小：電流可能過大，損壞 LED 或輸出腳。本遊戲使用固定 330Ω。</p><p><b>除錯：</b>確認 A/K 方向、GND 回路，及電阻兩端沒有被同組孔或導線短接。跨接電阻兩端的多餘導線會讓電流繞過電阻，使限流效果失效。並聯在 LED 旁邊的電阻不能取代串聯限流。</p>`}
 ]},
 {name:'蜂鳴器',pages:[
  {title:'聲音來自振動',html:`${sketch('buzzer','兩腳被動式壓電 Buzzer')}<p>蜂鳴器把電訊號轉換為振動及聲波。<b>主動式</b>通常內含振盪電路，施加指定直流電壓即可發聲；<b>被動式</b>需要外部週期訊號，在正常工作範圍內，提高訊號頻率會使音調升高。</p><p>本遊戲是<b>低電流、兩腳被動壓電蜂鳴器</b>：＋腳接 D6，−腳接 GND。它沒有獨立的 VCC 和訊號腳；D6 同時提供交變驅動訊號。</p><p>預設程式以 <b>tone(D6, 880)</b> 產生方波，使壓電片振動。固定接到 5V 不會產生持續 880Hz 音調，可能只有接通瞬間的喀聲。</p><p>要發出間歇的「嗶、嗶、嗶」，程式交替使用 tone 啟動、noTone 停止發聲。啟停控制節奏，頻率控制音高。本遊戲程式已預先設定。</p><p class="margin-note">房間中的交替警報是遊戲環境音，不代表桌上的蜂鳴器已經接對。只有測試成功才會播放 880Hz 教學測試音。</p>`},
  {title:'把訊號送進正確的腳',html:`${lines([['D6','Buzzer ＋'],['GND','Buzzer −']])}<p><b>先找錯：</b>本關預設一條 5V → Buzzer ＋ 的錯誤導線。先移除，再接 D6；不是在錯線上再補一條 D6。</p><p><b>無聲時：</b>檢查 D6 是否接到＋、GND 是否接到−、元件是否放置。兩腳被同一節點短接，也無法形成正確驅動。</p><p>較大電流的蜂鳴器或喇叭可能需要電晶體驅動，不能直接套用本關低電流壓電元件的接法。三腳模組的 VCC／SIG／GND 也屬於另一種硬體。</p><p>測試成功會同時顯示文字與發聲狀態；靜音仍可完成關卡。環境警報、測試蜂鳴及修復確認音有不同用途。</p>`}
 ]},
 {name:'超音波測距器',pages:[
  {title:'傾聽看不見的回聲',html:`${sketch('sonar','HC-SR04 · 正面由左至右：VCC、Trig、Echo、GND')}<p><b>VCC</b> 接 5V 提供電源，<b>GND</b> 是共同參考。<b>Trig</b> 接收 Arduino 發出的觸發脈衝；<b>Echo</b> 回傳與往返時間相關的高電位脈衝。</p><p>預設程式由 D10 送出至少 10μs 的觸發訊號，模組發射 40kHz 超音波，再由 D11 讀取 Echo 脈衝寬度。</p><p>聲波先到物體，再反射回接收器。因此量到的時間包含<b>去程與回程</b>，不能直接當成單程距離。</p><p class="margin-note">距離（cm）≈ Echo 時間（μs）× 0.0343 ÷ 2。這是約 20°C 的聲速近似；溫度會影響實際讀值。</p>`},
  {title:'四根線，開啟最後一道門',html:`${lines([['5V','VCC'],['D10','Trig'],['D11','Echo'],['GND','GND']])}<p>例如 Echo 約 1166μs：1166 × 0.0343 ÷ 2 ≈ 20cm。接線成功後移動測試物體，觀察距離與 Echo 時間一起改變。聲速近似固定時，物體越靠近，聲波往返路程越短，Echo 對應時間也越短。</p><p><b>除錯：</b>Trig 與 Echo 功能不同，不能交換。確認 5V 與共同 GND，不要把訊號腳直接接到電源或地。</p><p>本關測試範圍 2–200cm，需感測到 <b>20cm 以內</b>才可啟動出口。實體 HC-SR04 常見標稱範圍為 2–400cm；物體角度、材質及環境會影響回波。</p><p>這裡使用 5V Arduino UNO。若換成 3.3V 控制板，必須重新確認 Echo 電壓與輸入耐壓，不能直接照抄。</p>`}
 ]}
];
export function openNotebook({unlocked,chapter=0,audio,onClose=()=>{}}){
 if(!unlocked.length)return;
 let current=unlocked.includes(chapter)?chapter:unlocked[0],page=0;
 const previousFocus=audio.focus,dialog=document.createElement('dialog');dialog.id='notebook-dialog';dialog.className='notebook-dialog';
 dialog.innerHTML=`<div class="book-cover"><div class="overlay-heading"><div><span class="eyebrow">CODEX OF ARCANE ENGINEERING</span><h2>魔導工程研究手冊</h2></div><button class="overlay-close" aria-label="關閉研究手冊">收起手冊 ×</button></div><details class="book-index"><summary>章節目錄</summary><nav aria-label="章節目錄">${chapters.map((c,i)=>`<button data-chapter="${i}" ${unlocked.includes(i)?'':'disabled'}>${i+1}. ${c.name}${unlocked.includes(i)?'':' · 尚未取得'}</button>`).join('')}</nav></details><div class="book-spread"></div><div class="book-opening-cover" aria-hidden="true"><span>魔導工程<br>研究手冊</span><i></i></div><nav class="page-controls" aria-label="翻頁"><button id="book-prev">← 上一頁</button><span id="book-page" aria-live="polite"></span><button id="book-next">下一頁 →</button></nav></div>`;
 document.body.append(dialog);dialog.showModal();audio.setFocus('notebook');audio.effect('page');
 const compact=window.matchMedia('(max-width: 650px)'),spread=dialog.querySelector('.book-spread');
 function sheets(){
  const result=[];
  for(const original of chapters[current].pages){
   const template=document.createElement('div');template.innerHTML=original.html;
   const text=[...template.querySelectorAll('p')],pictures=[...template.children].filter(el=>el.tagName!=='P');
   for(let i=0;i<text.length;i+=2)result.push({title:original.title,text:text.slice(i,i+2).map(p=>p.outerHTML).join(''),visual:pictures[Math.min(i/2,pictures.length-1)]?.outerHTML||sketch(['uno','led','buzzer','sonar'][current],chapters[current].name)});
  }
  return result;
 }
 function render(turn=false){
  const spreads=sheets(),single=compact.matches,total=spreads.length*(single?2:1);
  page=Math.min(page,total-1);const item=spreads[single?Math.floor(page/2):page];
  spread.innerHTML=[['原理與觀察',item.text],['元件與接線',item.visual]].map(([label,html],i)=>'<article class="book-page '+(single&&page%2!==i?'page-hidden':'')+'"><small>'+label+'</small><h3>'+item.title+'</h3>'+html+'</article>').join('');
  dialog.querySelector('#book-page').textContent='第 '+(current+1)+' 章 · '+(page+1)+' / '+total;
  dialog.querySelector('#book-prev').disabled=page===0&&!unlocked.some(i=>i<current);
  dialog.querySelector('#book-next').disabled=page===total-1&&!unlocked.some(i=>i>current);
  if(turn){audio.effect('page');spread.classList.remove('page-turn');void spread.offsetWidth;spread.classList.add('page-turn');}
 }
 function step(direction){
  const count=sheets().length*(compact.matches?2:1),to=page+direction;
  if(to>=0&&to<count)page=to;else{const list=[...unlocked].sort((a,b)=>a-b),next=list[list.indexOf(current)+direction];if(next===undefined)return;current=next;page=direction>0?0:sheets().length*(compact.matches?2:1)-1;}
  render(true);
 }
 dialog.querySelector('#book-prev').onclick=()=>step(-1);dialog.querySelector('#book-next').onclick=()=>step(1);
 dialog.querySelectorAll('[data-chapter]').forEach(button=>button.onclick=()=>{current=+button.dataset.chapter;page=0;dialog.querySelector('.book-index').open=false;render(true);});
 function resize(){page=0;render();}compact.addEventListener('change',resize);
 function close(){compact.removeEventListener('change',resize);dialog.close();dialog.remove();audio.setFocus(previousFocus);onClose();}
 dialog.querySelector('.overlay-close').onclick=close;dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
 dialog.addEventListener('keydown',event=>{if(event.key==='ArrowRight'){event.preventDefault();step(1);}if(event.key==='ArrowLeft'){event.preventDefault();step(-1);}});render();
}
