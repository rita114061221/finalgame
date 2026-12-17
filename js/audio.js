// Original procedural audio. One scheduler, bounded voices, persistent mix settings.
const clamp=value=>Math.max(0,Math.min(1,Number(value)||0));
export class AudioEngine {
 constructor(){
  this.settings={master:.25,background:.56,effects:.7,muted:false};
  try{Object.assign(this.settings,JSON.parse(localStorage.getItem('arcane-audio'))||{});}catch{}
  for(const key of ['master','background','effects'])this.settings[key]=clamp(this.settings[key]);
  this.voices=new Set();this.room=-1;this.focus='title';this.restored=false;this.tick=0;this.generation=0;this.testCount=0;
  this.visibility=()=>{if(document.hidden){this.stopGroup('background',.1);this.ctx?.suspend?.();}else if(this.ctx){this.ctx.resume()?.catch?.(()=>{});}};
  document.addEventListener('visibilitychange',this.visibility);
 }
 get volume(){return this.settings.master;}set volume(value){this.configure('master',value);}
 get muted(){return this.settings.muted;}set muted(value){this.configure('muted',value);}
 configure(key,value){if(!(key in this.settings))return;this.settings[key]=key==='muted'?Boolean(value):clamp(value);this.mix();try{localStorage.setItem('arcane-audio',JSON.stringify(this.settings));}catch{}}
 start(){
  if(!this.ctx){
   const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
   this.ctx=new Context();this.master=this.ctx.createGain();this.background=this.ctx.createGain();this.effects=this.ctx.createGain();
   this.background.connect(this.master);this.effects.connect(this.master);this.master.connect(this.ctx.destination);
   this.mix();this.scheduler=setInterval(()=>this.ambience(),1500);
  }
  this.ctx.resume()?.catch?.(()=>{});
 }
 ramp(param,value,seconds=.12){if(!this.ctx)return;const now=this.ctx.currentTime;param.cancelScheduledValues(now);param.setValueAtTime(param.value,now);param.linearRampToValueAtTime(value,now+seconds);}
 mix(){if(!this.ctx)return;this.ramp(this.master.gain,this.muted?0:this.volume);this.ramp(this.effects.gain,this.settings.effects);this.ramp(this.background.gain,this.settings.background*(this.focus==='work'?.22:this.focus==='notebook'?.15:this.focus==='result'?.85:.75));}
 setFocus(focus){this.focus=focus;this.mix();}
 setRoom(room,restored=false){
  const changed=this.room!==room||this.restored!==restored;this.room=room;this.restored=restored;if(!changed)return;
  this.generation++;this.tick=0;this.stopGroup('background',.4);this.nextAmbient=(this.ctx?.currentTime||0)+.45;
 }
 stopGroup(group,fade=.08){
  if(!this.ctx)return;
  for(const voice of [...this.voices])if(voice.group===group){
   voice.gain.gain.cancelScheduledValues(this.ctx.currentTime);voice.gain.gain.setValueAtTime(Math.max(.0001,voice.gain.gain.value),this.ctx.currentTime);voice.gain.gain.exponentialRampToValueAtTime(.0001,this.ctx.currentTime+fade);
   try{voice.source.stop(this.ctx.currentTime+fade+.02);}catch{}
  }
 }
 voice(source,duration,gain,group='effects',delay=0,attack=.015){
  if(this.voices.size>=32)return;
  const now=this.ctx.currentTime+delay,node=this.ctx.createGain();node.gain.setValueAtTime(.0001,now);node.gain.linearRampToValueAtTime(gain,now+attack);node.gain.exponentialRampToValueAtTime(.0001,now+duration);
  source.connect(node);node.connect(this[group]);const voice={source,gain:node,group,generation:this.generation};this.voices.add(voice);
  source.onended=()=>{source.disconnect();node.disconnect();this.voices.delete(voice);};source.start(now);source.stop(now+duration+.02);
 }
 tone(freq=500,duration=.12,type='sine',gain=.15,group='effects',delay=0){
  if(!this.ctx||this.muted||document.hidden)return;
  const oscillator=this.ctx.createOscillator();oscillator.type=type;oscillator.frequency.setValueAtTime(freq,this.ctx.currentTime+delay);this.voice(oscillator,duration,gain,group,delay);
 }
 noise(duration=.2,gain=.06,frequency=800,group='effects',delay=0){
  if(!this.ctx||this.muted||document.hidden||this.voices.size>=32)return;
  this.noiseBuffer??=(()=>{const buffer=this.ctx.createBuffer(1,this.ctx.sampleRate*2,this.ctx.sampleRate),samples=buffer.getChannelData(0);for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;return buffer;})();
  const source=this.ctx.createBufferSource(),filter=this.ctx.createBiquadFilter();source.buffer=this.noiseBuffer;source.loop=duration>2;filter.type='lowpass';filter.frequency.value=frequency;source.connect(filter);
  const proxy={connect:node=>filter.connect(node),disconnect:()=>{source.disconnect();filter.disconnect();},start:time=>source.start(time),stop:time=>source.stop(time),set onended(fn){source.onended=fn;}};
  this.voice(proxy,duration,gain,group,delay,.025);
 }
 success(delay=0){[440,554.37,659.25].forEach((frequency,index)=>this.tone(frequency,.23,'sine',.13,'effects',delay+index*.11));}
 buzzerTest(result){if(!result?.ok)return false;this.testCount++;this.tone(880,.32,'square',.055);this.tone(880,.18,'square',.055,'effects',.42);return true;}
 effect(name){
  switch(name){
   case 'chest':this.noise(.35,.16,650);this.tone(240,.3,'triangle',.18);this.noise(.7,.07,350,'effects',.2);break;
   case 'pickup':this.tone(620,.13,'sine',.16);this.tone(930,.25,'sine',.12,'effects',.1);break;
   case 'page':this.noise(.23,.1,1700);break;
   case 'insert':this.noise(.07,.11,2000);this.tone(680,.09,'sine',.08);break;
   case 'remove':this.noise(.1,.12,850);this.tone(330,.12,'triangle',.08);break;
   case 'unlock':this.noise(.65,.18,320);[90,135,180].forEach((f,i)=>this.tone(f,.6,'triangle',.15,'effects',i*.12));this.tone(440,.8,'sine',.08,'effects',.25);break;
   case 'failure':this.tone(190,.16,'triangle',.12);this.tone(150,.18,'triangle',.1,'effects',.16);break;
   case 'button':this.tone(420,.045,'sine',.045);break;
  }
 }
 ambience(){
  if(!this.ctx||this.muted||document.hidden||this.room<0||this.ctx.currentTime<this.nextAmbient)return;
  this.nextAmbient=this.ctx.currentTime+1.45;
  const room=this.room,beat=this.tick++,unstable=!this.restored;
  const hum=[55,73.42,65.41,49][room];this.tone(hum,1.45,'sine',.10,'background');this.tone(hum*2+(unstable?1.2:0),1.4,'sine',.025,'background');
  if(beat%4===0)this.tone([146.83,164.81,130.81,196][room],1.35,'sine',.035,'background');
  if(room===0){this.noise(.8,.07,unstable?380:180,'background',.2);if(unstable&&beat%3===0)this.tone(110,.12,'triangle',.07,'background',.85);}
  if(room===1){this.noise(1.35,.055,600,'background');if(beat%2===0)this.tone(660,.18,'sine',.045,'background',.4);if(unstable&&beat%5===0)this.noise(.45,.065,240,'background',.8);}
  if(room===2){this.noise(.25,.1,200,'background',unstable?(beat%2?.3:.65):.5);this.tone(170,.08,'triangle',.055,'background');if(unstable&&beat%4===0){[440,330,440,330].forEach((f,i)=>this.tone(f,.15,'triangle',.07,'background',i*.23));this.onCue?.('環境警報：控制室故障（非 Buzzer 測試聲）');}}
  if(room===3){this.tone(196,1.4,'sine',.055,'background',.02);this.tone(unstable?207.65:246.94,1.35,'sine',.026,'background',.06);if(beat%3===0)this.noise(.8,.06,220,'background',.3);}
 }
 diagnostics(){return {room:this.room,focus:this.focus,restored:this.restored,activeVoices:this.voices.size,backgroundGenerations:[...new Set([...this.voices].filter(v=>v.group==='background').map(v=>v.generation))],testCount:this.testCount,settings:{...this.settings}};}
 destroy(){clearInterval(this.scheduler);document.removeEventListener('visibilitychange',this.visibility);for(const voice of this.voices){try{voice.source.stop();}catch{}}this.voices.clear();this.ctx?.close();}
}
