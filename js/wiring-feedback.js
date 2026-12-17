import {network} from './circuit.js';
import {levels} from './levels.js';
// Reconstruct one real conductive path. Internal breadboard groups cost no jumper.
function trace(wires,start,end){
 const board=network([]),from=board.find(start),to=board.find(end),queue=[[from,[]]],seen=new Set([from]);
 for(const [node,path] of queue){
  if(node===to)return path;
  wires.forEach(([a,b],i)=>{
   const u=board.find(a),v=board.find(b),next=u===node?v:v===node?u:null;
   if(next!==null&&!seen.has(next)){seen.add(next);queue.push([next,[...path,i]]);}
  });
 }
 return null;
}
export function inspectWiring(level,wires,placed){
 const expected=levels[level].solution,net=network(wires),badPairs=[['5V','GND'],['P1','N1']];
 if(level===1)badPairs.push(['D9','GND'],['R1','R2'],['LED.A','LED.K'],['D9','5V']);
 if(level===1&&net.same('D9','LED.A')&&net.same('LED.K','GND'))badPairs.push(['D9','LED.A'],['LED.K','GND']);
 if(level===2)badPairs.push(['D6','GND'],['BZ.+','5V'],['BZ.+','BZ.-']);
 if(level===3){badPairs.push(['D10','GND'],['D10','5V'],['D11','5V'],['D11','GND'],['D10','US.Echo'],['D11','US.Trig']);const pins=['US.VCC','US.GND','US.Trig','US.Echo'];pins.forEach((p,i)=>pins.slice(i+1).forEach(q=>badPairs.push([p,q])));}
 const implicated=new Set(),terminals=new Set();
 for(const [a,b] of badPairs){const found=trace(wires,a,b);if(found!==null){found.forEach(i=>implicated.add(i));terminals.add(a);terminals.add(b);}}
 let description=implicated.size?'橘色虛線標出不應直接相通的路徑。':'';
 if(!implicated.size&&placed){
  // LED may have the resistor on either side and in either orientation.
  if(level===1){for(const pin of ['D9','R1','R2','LED.A','LED.K','GND'])if(!wires.some(w=>w.some(x=>net.same(x,pin))))terminals.add(pin);
   if(!terminals.size){['LED.A','LED.K','R1','R2'].forEach(p=>terminals.add(p));description='請沿電路檢查標示的 LED 與電阻接腳方向。';}}
  else for(const [a,b] of expected)if(!net.same(a,b)){terminals.add(a);terminals.add(b);}
 }
 return {indices:[...implicated],pins:[...terminals],description:description||(!placed?'先放置本關元件。':'檢查框起接點之間是否形成連續路徑。同列 a–e、f–j 各自相通，跨中央溝槽不通。'),example:expected.map(w=>w.join(' → ')).join('　｜　')};
}
