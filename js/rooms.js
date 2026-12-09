import { roomGeometry } from './room-geometry.js';
export const rooms = roomGeometry.map((room, index) => ({
  ...room, theme: ['energy', 'light', 'alarm', 'sensor'][index],
  description: ['為工坊恢復供電，讓第一道機械門重新運轉。','照明水晶失去光芒。修復 LED 的限流與回流路徑。','黃銅齒輪停止轉動。尋找警報器中的錯誤導線。','最後一道門等待回波訊號。完成測距後親自走向出口。'][index],
  supplies: ['Arduino UNO、Breadboard、Jumper Wire', 'LED、330Ω Resistor', '被動式 Buzzer', 'HC-SR04'][index]
}));
