// Paired knowledge questions keep the same concept and difficulty across stages.
export const knowledge = [
  {id:'ground', room:0, concept:'共同接地',
    pre:{prompt:'Arduino 的 GND 代表什麼？', options:['電源正端','接地'], correct:'接地'},
    post:{prompt:'Arduino 上用來表示接地的標示是哪一個？', options:['GND','5V'], correct:'GND'},
    reason:'GND 是接地端，提供共同電位參考與回流路徑。'},
  {id:'breadboard', room:0, concept:'麵包板導通',
    pre:{prompt:'麵包板上的所有孔位都互相導通。', options:['正確','錯誤'], correct:'錯誤'},
    post:{prompt:'麵包板的孔位分成不同的導通組，各組之間可能不相通。', options:['正確','錯誤'], correct:'正確'},
    reason:'中央區同一列 a–e、f–j 各自導通，跨中央溝槽及不同列不直接相通。'},
  {id:'polarity', room:1, concept:'LED 極性',
    pre:{prompt:'一般未剪腳的 LED 長腳是哪一極？', options:['正極','負極'], correct:'正極'},
    post:{prompt:'一般未剪腳的 LED 正極通常是哪一根腳？', options:['較短的腳','較長的腳'], correct:'較長的腳'},
    reason:'一般未剪腳的 LED 長腳為陽極（正極），短腳為陰極（負極）。'},
  {id:'resistor', room:1, concept:'限流電阻',
    pre:{prompt:'限流電阻的主要作用是什麼？', options:['限制電流','增加電流'], correct:'限制電流'},
    post:{prompt:'在 LED 電路中串聯適當電阻，可以避免電流過大。', options:['正確','錯誤'], correct:'正確'},
    reason:'串聯限流電阻可以限制流經 LED 的電流，減少電流過大造成損壞的風險。'},
  {id:'sound', room:2, concept:'蜂鳴器功能',
    pre:{prompt:'蜂鳴器的主要功能是什麼？', options:['發出光線','發出聲音'], correct:'發出聲音'},
    post:{prompt:'哪一種元件通常用來發出電子提示聲？', options:['LED','蜂鳴器'], correct:'蜂鳴器'},
    reason:'蜂鳴器把電訊號轉換為振動與聲音，LED 用來發光。'},
  {id:'active-buzzer', room:2, concept:'主動式蜂鳴器',
    pre:{prompt:'主動式蜂鳴器接上適當直流電源後即可發聲。', options:['正確','錯誤'], correct:'正確'},
    post:{prompt:'內建振盪電路、接上適當直流電源即可發聲的是哪種蜂鳴器？', options:['被動式蜂鳴器','主動式蜂鳴器'], correct:'主動式蜂鳴器'},
    reason:'主動式蜂鳴器內建振盪電路。本遊戲使用兩腳被動式壓電蜂鳴器，需要 D6 提供週期訊號。'},
  {id:'distance', room:3, concept:'超音波測距',
    pre:{prompt:'超音波測距器主要測量什麼？', options:['距離','溫度'], correct:'距離'},
    post:{prompt:'超音波測距器可用來得知物體離感測器有多遠。', options:['正確','錯誤'], correct:'正確'},
    reason:'超音波測距器利用發射與反射返回的聲波，估計物體距離。'},
  {id:'trig', room:3, concept:'Trig 功能',
    pre:{prompt:'Trig 腳位的主要功能是什麼？', options:['回傳測距時間訊號','觸發超音波發射'], correct:'觸發超音波發射'},
    post:{prompt:'HC-SR04 接收觸發訊號、開始發射超音波的腳位是哪一個？', options:['Echo','Trig'], correct:'Trig'},
    reason:'Trig 接收觸發訊號，Echo 回傳測距時間訊號。本遊戲分別連接 D10 與 D11。'}
];

export const checkpoints = [
  [
    {id:'connected-holes', concept:'麵包板接點', graphic:'holes',
      prompt:'能源機房的兩條導線需要互相連接。麵包板中央區域每組五孔互相導通，應如何插線？',
      options:['插入同一組互相導通的孔位','插入中央溝槽兩側的任意孔位','插入相鄰兩列的任意孔位','把第二條線插入正電源軌'],
      correct:'插入同一組互相導通的孔位',
      reason:'同組孔位由板內金屬片連接。例如 a2 與 e2 相通；a2 與 f2、a3 都不直接相通。正、負電源軌也彼此分隔。'},
    {id:'return-rail', concept:'供電與回流', graphic:'power',
      prompt:'能源機房的 Arduino 5V 已接到正電源軌，還需要完成什麼操作？',
      options:['將 GND 接到負電源軌','將 GND 也接到正電源軌','用導線連接正、負電源軌','將另一條 5V 接到負電源軌'],
      correct:'將 GND 接到負電源軌',
      reason:'將 GND 接到負電源軌，建立共同接地。之後負載接在兩軌之間才有供電與回流路徑；直接把兩軌相連會短路。'},
    {id:'supply-short', concept:'電源短路',
      prompt:'檢查能源控制箱時，發現導線直接連接 5V 與 GND。可能發生什麼情況？',
      options:['發生短路，可能造成元件損壞','電源軌會自動限制電流','效果等同於在兩端接上限流電阻','沒有接負載，因此完全沒有電流'],
      correct:'發生短路，可能造成元件損壞',
      reason:'導線的電阻很小，直接連接 5V 與 GND 可能產生過大電流。應移除短接線，再讓電流經過設計好的負載回到 GND。'}
  ],
  [
    {id:'reverse-led', concept:'LED 極性修復', graphic:'reverse-led',
      prompt:'地下圖書館的照明 LED 因正負極接反而無法發光，應如何修復？',
      options:['將 LED 調整為正確極性','移除串聯電阻','把 LED 兩腳短接','再將輸出電壓提高一倍'],
      correct:'將 LED 調整為正確極性',
      reason:'LED 具有方向性。本關應讓 D9 的電流經過限流電阻，從 LED 陽極 A 流向陰極 K，再回到 GND。移除電阻無法修正極性。'},
    {id:'bypass-resistor', concept:'電阻被導線繞過', graphic:'bypass',
      prompt:'圖書館燈板上有一條多餘導線，直接連接限流電阻兩端。會造成什麼問題？',
      options:['電流繞過電阻，使限流效果失效','電阻值變大，使 LED 更安全','導線與電阻會分別限制一半的支路電流','只要電阻仍插在板上，限流效果就相同'],
      correct:'電流繞過電阻，使限流效果失效',
      reason:'這條低電阻導線跨過限流電阻，讓電流繞過它。應移除多餘導線，讓流經 LED 的電流必須經過串聯電阻。'},
    {id:'series-order', concept:'串聯電阻位置', graphic:'series',
      prompt:'比較圖書館備用燈板的電路 A 與 B。假設 LED 極性正確且電阻阻值相同，哪一種具有正確的限流效果？',
      options:['兩種皆可，因為串聯電路中的電流相同','只有 A，電阻一定要在 LED 前面','只有 B，電阻一定要在 LED 後面','兩種皆不可，電阻必須並聯在 LED 旁'],
      correct:'兩種皆可，因為串聯電路中的電流相同',
      reason:'A 是 5V → 電阻 → LED → GND，B 是 5V → LED → 電阻 → GND。兩者都讓同一股電流經過 LED 與電阻。本關以 D9 輸出 HIGH 驅動，也接受電阻放在 LED 任一側的串聯接法。'}
  ],
  [
    {id:'buzzer-ground', concept:'蜂鳴器回流', graphic:'buzzer',
      prompt:'皇家警報鐘塔的被動式蜂鳴器已接 D6，但尚未連接 GND，應如何修復？',
      options:['正確連接 GND，建立回流路徑','把負端再接到 D6','改接固定 5V 並留下負端懸空','只把音量設定調高'],
      correct:'正確連接 GND，建立回流路徑',
      reason:'正端接 D6，負端接 GND 才能建立驅動迴路。只有訊號線、沒有回流路徑時，無法正確驅動壓電片。'},
    {id:'buzzer-pitch', concept:'頻率與音高',
      prompt:'鐘塔改用較高音調的被動式蜂鳴器提示音時，應如何調整控制訊號？',
      options:['在正常工作範圍內提高訊號頻率','只增加每次鳴叫的時間','把 GND 拔掉','改成固定直流電壓'],
      correct:'在正常工作範圍內提高訊號頻率',
      reason:'被動式蜂鳴器的音高主要隨驅動頻率改變，正常範圍內較高頻率對應較高音調。本關預設程式使用 880 Hz，延長時間只改變鳴叫長度。'},
    {id:'buzzer-rhythm', concept:'間歇警報',
      prompt:'若希望鐘塔蜂鳴器發出間歇性的「嗶、嗶、嗶」警報，Arduino 應如何控制？',
      options:['交替啟動及停止蜂鳴器','持續輸出同一個音調且不停頓','持續交替輸出兩種頻率，全程發聲','只把訊號頻率提高'],
      correct:'交替啟動及停止蜂鳴器',
      reason:'間歇警報需要有聲與無聲交替，例如 tone 啟動後使用 noTone 停止，再重複。頻率控制音高，啟停節奏控制間隔；本遊戲程式已預先設定。'}
  ],
  [
    {id:'swapped-sonar', concept:'Trig 與 Echo 接線', graphic:'sonar',
      prompt:'古代封印大殿的 Trig 與 Echo 接反後測距失敗，原因是什麼？',
      options:['兩個腳位功能不同，分別負責觸發及回傳測距時間訊號','兩個腳位都只負責供電','兩個訊號腳都只能輸出，無法接收脈衝','兩個訊號腳功能相同，只需延長等待時間'],
      correct:'兩個腳位功能不同，分別負責觸發及回傳測距時間訊號',
      reason:'Arduino 由 D10 送觸發脈衝到 Trig，並從 D11 讀 Echo 回傳的時間。接反後，觸發及讀取訊號的路徑都不符合預設程式。'},
    {id:'closer-time', concept:'距離與回波時間',
      prompt:'測試封印大門時，物體逐漸靠近超音波測距器，聲波往返時間會如何變化？',
      options:['變短','變長','保持不變','只由觸發脈衝的長度決定'],
      correct:'變短',
      reason:'聲速近似不變時，物體越近，聲波去程與回程越短，Echo 對應的往返時間也越短。'},
    {id:'round-trip', concept:'聲波往返',
      prompt:'大殿的測距程式使用 d = vt/2。為什麼需要除以 2？',
      options:['測量時間包含超音波發射及反射返回的過程','聲波經過物體時速度會減半','Trig 和 Echo 各測量一半距離','感測器有兩個圓形探頭，所以任何公式都除以 2'],
      correct:'測量時間包含超音波發射及反射返回的過程',
      reason:'v × t 是聲波從感測器到物體再返回的總路程。物體距離只有單程，因此除以 2。'}
  ]
];

export function assessmentQuestions(run,stage,room){
  if(stage!=='check'){
    return knowledge.filter(q=>run.scope.includes(q.room)).map(q=>({
      id:q.id, room:q.room, concept:q.concept, reason:q.reason, ...q[stage]
    }));
  }
  const indices=run.mode==='adventure'?[0,1,2]:room===2?[0,2]:[0,1];
  return indices.map(index=>{
    const q=checkpoints[room][index],shift=(room+index)%4;
    return {...q, room, options:[...q.options.slice(shift),...q.options.slice(0,shift)]};
  });
}
