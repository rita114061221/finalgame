import * as THREE from 'three';
// Small generated surface maps keep the prototype self-contained.
export function surfaceTexture(wood=false){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const context=canvas.getContext('2d'),pixels=context.createImageData(128,128);
 let seed=42;
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  seed=(seed*1664525+1013904223)>>>0;
  const grain=wood?Math.sin(x*.55+Math.sin(y*.04)*2)*22:0;
  const shade=185+(seed%45)+grain,index=(y*128+x)*4;
  pixels.data[index]=pixels.data[index+1]=pixels.data[index+2]=shade;pixels.data[index+3]=255;
 }
 context.putImageData(pixels,0,0);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;return texture;
}
