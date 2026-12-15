import { direction, move, blocked } from './movement.js';
import { nearestObject, canInteract } from './interactions.js';

let spritePromise;
export function characterSheet() {
  spritePromise ??= new Promise(resolve => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = image.width; canvas.height = image.height;
      const ctx = canvas.getContext('2d'); ctx.drawImage(image, 0, 0);
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < pixels.data.length; i += 4) {
        const minimum = Math.min(pixels.data[i], pixels.data[i + 1], pixels.data[i + 2]);
        if (minimum > 224) pixels.data[i + 3] = Math.max(0, (246 - minimum) * 12);
      }
      ctx.putImageData(pixels, 0, 0); resolve(canvas);
    };
    image.onerror = () => resolve(null);
    image.src = '素材/角色-2.jpg';
  });
  return spritePromise;
}

export class SceneController {
  constructor({ element, room, guide=null, position, onInteract, onPosition, audio }) {
    this.element = element; this.room = room; this.onInteract = onInteract; this.onPosition = onPosition;
    this.guide=room.objects.find(object=>object.id===guide);this.audio = audio; this.position = position && !blocked(position, room) ? { ...position } : { ...room.spawn };
    this.dir = 1; this.keys = new Set(); this.pointers = new Map(); this.clock = 0;
    this.viewport = element.querySelector('.room-viewport'); this.world = element.querySelector('.room-world');
    this.canvas = element.querySelector('.knight'); this.ctx = this.canvas.getContext('2d');
    this.shadow = element.querySelector('.knight-shadow');
    characterSheet().then(sheet => { this.sheet = sheet; });
    this.down = event => {
      if (document.querySelector('dialog[open]') || ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Shift','e'].includes(key)) {
        event.preventDefault(); this.keys.add(key);
        if (key === 'e' && !event.repeat) this.interact();
      }
    };
    this.up = event => this.keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key);
    this.clear = () => { this.keys.clear(); this.pointers.clear(); };
    window.addEventListener('keydown', this.down); window.addEventListener('keyup', this.up);
    window.addEventListener('blur', this.clear); document.addEventListener('visibilitychange', this.clear);
    element.querySelectorAll('[data-move]').forEach(button => {
      button.onpointerdown = event => { event.preventDefault(); button.setPointerCapture?.(event.pointerId); this.pointers.set(event.pointerId, button.dataset.move); };
      button.onpointerup = button.onpointercancel = button.onlostpointercapture = event => this.pointers.delete(event.pointerId);
      button.oncontextmenu = event => event.preventDefault();
    });
    element.querySelector('[data-interact]').onclick = () => this.interact();
    element.querySelectorAll('[data-object]').forEach(button => {
      button.onclick = () => {
        const object = room.objects.find(item => item.id === button.dataset.object);
        if (canInteract(object, this.position)) this.interact(object); else onInteract('far');
      };
    });
    this.last = performance.now(); this.tick(this.last);
  }
  interact(object = nearestObject(this.room, this.position)) {
    if (this.dead || document.querySelector('dialog[open]')) return;
    this.clear(); this.actionUntil = this.clock + .6; this.onPosition?.({ ...this.position });
    this.onInteract(object ? object.id : 'far');
  }
  tick(time) {
    if (this.dead) return;
    const dt = Math.max(0, Math.min((time - this.last) / 1000, .05)); this.last = time; this.clock += dt;
    const allKeys = new Set([...this.keys, ...this.pointers.values()]);
    const vector = document.querySelector('dialog[open]') ? { x: 0, y: 0 } : direction(allKeys);
    const old = this.position;
    this.position = move(old, vector, dt, this.room, this.keys.has('Shift') ? 220 : 155);
    const moving = Math.hypot(old.x - this.position.x, old.y - this.position.y) > .01;
    if (vector.x) this.dir = Math.sign(vector.x);
    if (moving) {
      this.onPosition?.({ ...this.position });
      if (this.clock - (this.foot || 0) > .45) { this.audio.tone(110,.06,'triangle',.1); this.foot = this.clock; }
    }
    this.render(moving); this.frame = requestAnimationFrame(next => this.tick(next));
  }
  render(moving) {
    const { x, y } = this.position, t = this.clock;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const hover = reduced ? 0 : Math.sin(t * 2.7) * 3;
    this.canvas.style.left = `${x - 48}px`; this.canvas.style.top = `${y - 126 + hover}px`;
    this.canvas.style.zIndex = Math.round(y);
    this.canvas.dataset.x = x.toFixed(2); this.canvas.dataset.y = y.toFixed(2);
    this.canvas.dataset.motion = moving ? 'walk' : 'idle';
    this.shadow.style.left = `${x}px`; this.shadow.style.top = `${y}px`;
    this.shadow.style.transform = `translate(-50%,-50%) scale(${1 - hover / 35})`;
    this.ctx.clearRect(0,0,96,140);
    if (this.sheet) {
      const walking = [[392,360,155,200],[552,360,145,200],[695,360,155,200],[850,360,160,200],[1010,360,150,200],[1170,360,170,200],[1350,360,180,200]];
      const running = [[385,575,175,185],[558,575,190,185],[760,575,195,185],[953,575,185,185],[1140,575,180,185],[1340,575,190,185]];
      const frames = this.keys.has('Shift') ? running : walking;
      const frame = moving ? frames[Math.floor(t * (this.keys.has('Shift') ? 10 : 7)) % frames.length] : t < this.actionUntil ? [652,805,155,215] : [388,12,155,320];
      this.ctx.save();
      if (this.dir < 0) { this.ctx.translate(96,0); this.ctx.scale(-1,1); }
      const height = 118 + (reduced ? 0 : Math.sin(t * 2) * .7), width = frame[2] / frame[3] * height;
      this.ctx.drawImage(this.sheet,...frame,(96-width)/2,4,width,height); this.ctx.restore();
    }
    const near = nearestObject(this.room, this.position);
    this.element.querySelectorAll('[data-object]').forEach(button => button.classList.toggle('near', button.dataset.object === near?.id));
    const prompt=this.element.querySelector('.proximity');
    if(near){prompt.textContent='E · '+near.label;}
    else if(this.guide){
      const dx=this.guide.x-x,dy=this.guide.y-y;
      const directions=['東','東南','南','西南','西','西北','北','東北'];
      const heading=(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8;
      prompt.textContent=this.guide.label+' · 往'+directions[heading]+'方';
    }else{prompt.textContent='WASD／方向鍵探索 · 靠近設備互動';}
    this.element.querySelector('[data-interact]').textContent = near ? `互動 · ${near.label}` : 'E 互動';
    const width = this.viewport.clientWidth || 1200, height = this.viewport.clientHeight || 800;
    const scale = Math.max(.62, Math.min(width/1200,height/800));
    const tx = Math.min(0,Math.max(width-1200*scale,width/2-x*scale));
    const ty = Math.min(0,Math.max(height-800*scale,height/2-y*scale));
    this.world.style.transform = `translate(${width>=1200*scale?(width-1200*scale)/2:tx}px,${height>=800*scale?(height-800*scale)/2:ty}px) scale(${scale})`;
  }
  destroy() {
    this.dead = true; this.clear(); cancelAnimationFrame(this.frame);
    window.removeEventListener('keydown',this.down); window.removeEventListener('keyup',this.up);
    window.removeEventListener('blur',this.clear); document.removeEventListener('visibilitychange',this.clear);
  }
}
