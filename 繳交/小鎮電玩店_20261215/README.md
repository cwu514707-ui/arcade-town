---
title: 程式設計與實習（一）：小鎮電玩店（三小時實作）　作業筆記

---


# 程式設計與實習（一）：小鎮電玩店（三小時實作）　作業筆記

:::info
🌐 **作品網站（可直接執行）**：https://cwu514707-ui.github.io/arcade-town/
📦 **程式碼壓縮檔下載**：https://cwu514707-ui.github.io/arcade-town/%E7%B9%B3%E4%BA%A4/%E5%B0%8F%E9%8E%AE%E9%9B%BB%E7%8E%A9%E5%BA%97_20261215/%E5%B0%8F%E9%8E%AE%E9%9B%BB%E7%8E%A9%E5%BA%97_20261215_%E7%A8%8B%E5%BC%8F%E7%A2%BC.zip
💻 **GitHub 原始碼**：https://github.com/cwu514707-ui/arcade-town
📝 **HackMD 筆記**：https://hackmd.io/@Wu970702/Syt6SE0x7l
:::

## 詢問AI_1

> 需求卡｜結果：失敗｜2026/12/15 10:23:02

:::success
```tex!


【本專案需求書】
1. 用 three.js 做一塊 3D 小鎮街區：有道路、至少 3 棟房子和一些樹，其中一棟是「電玩店」，招牌要看得出是電玩店。
2. 主角可以在小鎮裡走動，走路時手腳會擺動，相機跟在主角後面；主角不能穿過房子，也不能走出小鎮。
3. 主角靠近電玩店門口時，畫面提示可以開門；開門時門要真的轉開，主角再走進去。
4. 進到店裡後，畫面換成 game 資料夾的 p5.js 電動玩具遊戲（角色闖關測驗）。
5. 在遊戲裡答完三位關主的題目、走到遊戲最右邊的「出口」，就回到 three.js 小鎮。
6. 回到小鎮時，主角從電玩店的門跑出來，畫面上顯示闖關完成和得分。
7. 手機上也能玩：要有方向按鈕和開門按鈕。
8. 每段程式都有中文註解，最後放上 GitHub Pages。

【回覆方式】
請提供修改後「完整」的檔案內容（不要只給片段），並註明檔名；最後用繁體中文三行以內說明你改了什麼。
```
:::

## 詢問後_程式碼_1
::::spoiler 按下顯示_程式碼_1
:::info
**game/assets/index.html**
```html=
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">
<title>電玩店・闖關測驗</title>
<style>
  /* 畫面置中並依螢幕等比例縮放 */
  html, body { margin: 0; height: 100%; background: #000; overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; }
  #wrap { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; }
  canvas { width: min(100vw, calc(100vh * 16 / 9)) !important; height: auto !important; image-rendering: pixelated; }
  /* 手機按鈕：左右移動與跳躍，答題時隱藏 */
  #btns { position: fixed; inset: auto 0 14px 0; display: none; justify-content: space-between; padding: 0 16px; pointer-events: none; }
  body.touch #btns { display: flex; } body.quiz #btns { display: none; }
  #btns div { display: flex; gap: 12px; pointer-events: auto; }
  #btns button { width: 72px; height: 72px; border-radius: 50%; border: 2px solid #fff8; background: #0007; color: #fff; font-size: 28px; }
</style>
</head>
<body>
<div id="wrap"></div>
<div id="btns">
  <div><button data-k="left">◀</button><button data-k="right">▶</button></div>
  <div><button data-k="jump">⤒</button></div>
</div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.9.4/p5.min.js"></script>
<script src="sketch.js"></script>
</body>
</html>
```
:::
:::info
**index.html**
```html=
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">
<title>3D 小鎮・電玩店</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<!-- three.js 的畫布由 main.js 放進這裡 -->
<div id="stage"></div>

<!-- 操作說明、最近得分、提示文字 -->
<div id="tip">↑↓ 前進／後退　←→ 轉向　靠近電玩店門口按 E 開門</div>
<div id="score">最近得分：—</div>
<div id="hint"></div>

<!-- 開門按鈕（靠近門口才會出現）與手機方向鍵 -->
<button id="openBtn">開門</button>
<div id="dpad">
  <button data-k="up">▲</button>
  <button data-k="left">◀</button>
  <button data-k="down">▼</button>
  <button data-k="right">▶</button>
</div>

<!-- 闖關完成與得分的面板 -->
<div id="banner">
  <h2>🎉 闖關完成！</h2>
  <p>得分：<b id="bScore">0</b></p>
  <p id="bInfo"></p>
  <button id="bClose">繼續逛小鎮</button>
</div>

<!-- p5.js 電動玩具遊戲（game 資料夾）會載入到這個 iframe -->
<iframe id="gameFrame" title="電動玩具遊戲"></iframe>
<!-- 轉場用的黑幕 -->
<div id="fade"></div>
<script type="module" src="main.js"></script>
</body>
</html>
```
:::
:::info
**main.js**
```javascript=
// ============ 基本設定import * as THREE from './lib/three.module.js'; ============
const $ = id => document.getElementById(id);            // 用 id 取元素的小工具
const BOUND_X = 31, BOUND_Z = 21;                       // 小鎮可走範圍，超出就走不出去
const R = 0.45;                                         // 主角碰撞半徑
const DOOR_W = 2.4, DOOR_H = 3.2, OPEN = 1.55;          // 門的寬、高、開門角度（弧度）
const AX = 0, AZ = -13, AW = 11, AD = 9, AH = 6, T = 0.4; // 電玩店中心、寬、深、高、牆厚
const FRONT_Z = AZ + AD / 2;                            // 電玩店正面（門所在牆）的 z
const ZB = AZ - AD / 2, XL = AX - AW / 2, XR = AX + AW / 2;

// ============ 場景、相機、燈光 ============
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fd8ff);
scene.fog = new THREE.Fog(0x9fd8ff, 40, 110);
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 200);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('stage').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff, 0x6a8a5a, 0.75));   // 環境光
const sun = new THREE.DirectionalLight(0xfff2d0, 0.8);            // 太陽光（產生陰影）
sun.position.set(25, 40, 20);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 35, bottom: -35, near: 1, far: 120 });
sun.shadow.camera.updateProjectionMatrix();
scene.add(sun);
addEventListener('resize', () => {                                // 視窗大小改變時調整
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// ============ 工具函式 ============
const colliders = [];   // 主角不能穿過的長方形範圍 {x0,x1,z0,z1}
const solids = [];      // 相機不能穿進去的建築範圍
// 建立一個方塊：尺寸、顏色、位置、父物件、是否不受光（發光材質）
function box(w, h, d, c, x, y, z, p = scene, basic = false) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
    basic ? new THREE.MeshBasicMaterial({ color: c }) : new THREE.MeshLambertMaterial({ color: c }));
  m.position.set(x, y, z); m.castShadow = !basic; m.receiveShadow = true; p.add(m); return m;
}
const addCollider = (x0, x1, z0, z1) => { const c = { x0, x1, z0, z1 }; colliders.push(c); return c; };

// ============ 地面、道路、圍籬 ============
box(200, 0.2, 200, 0x4f7f45, 0, -0.3, 0).castShadow = false;       // 遠處草地
box(66, 0.3, 46, 0x7ec850, 0, -0.15, 0).castShadow = false;        // 小鎮草地
box(66, 0.06, 8, 0x3a3a3f, 0, 0.03, 0).castShadow = false;         // 馬路
box(66, 0.1, 4.5, 0xbdbdbd, 0, 0.05, -6.25).castShadow = false;    // 北側人行道
box(66, 0.1, 5, 0xbdbdbd, 0, 0.05, 6.5).castShadow = false;        // 南側人行道
for (let x = -30; x <= 30; x += 6) box(2.5, 0.02, 0.2, 0xffffff, x, 0.07, 0, scene, true); // 道路虛線
for (const s of [-1, 1]) {                                          // 四周綠籬（小鎮邊界）
  box(1, 1.2, 46, 0x2f7d32, s * 33.5, 0.6, 0);
  box(68, 1.2, 1, 0x2f7d32, 0, 0.6, s * 23.5);
}

// ============ 一般房子（dir=1 門朝 +z，dir=-1 門朝 -z） ============
function makeHouse(x, z, w, d, h, wall, roof, dir) {
  box(w, h, d, wall, x, h / 2, z);                                  // 牆身
  const r = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4),
    new THREE.MeshLambertMaterial({ color: roof }));                // 四角錐屋頂
  r.scale.set(w * 0.78, 2.4, d * 0.78); r.position.set(x, h + 1.2, z); r.castShadow = true; scene.add(r);
  const fz = z + dir * d / 2;                                       // 正面位置
  box(1.4, 2.4, 0.12, 0x6b3f1d, x, 1.2, fz + dir * 0.06);           // 門
  for (const s of [-1, 1]) box(1.5, 1.3, 0.1, 0xcfeeff, x + s * w * 0.3, h * 0.6, fz + dir * 0.05, scene, true); // 窗
  addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2);          // 碰撞範圍
  solids.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
}
makeHouse(-19, -13, 9, 9, 5, 0xf2c46d, 0xc0392b, 1);
makeHouse(19, -13, 9, 9, 5, 0x9fd3f2, 0x2c5aa0, 1);
makeHouse(-17, 13, 9, 8, 4.5, 0xf29fb3, 0x7d3c98, -1);
makeHouse(17, 13, 9, 8, 4.5, 0xb9e3a0, 0xb5651d, -1);

// ============ 電玩店（中空的建築，門可以真的轉開） ============
const WALL = 0x3b2a6e, wl = AW / 2 - DOOR_W / 2;                    // wl：門左右兩段牆的寬
box(wl, AH, T, WALL, XL + wl / 2, AH / 2, FRONT_Z - T / 2);         // 前牆左段
box(wl, AH, T, WALL, XR - wl / 2, AH / 2, FRONT_Z - T / 2);         // 前牆右段
box(DOOR_W, AH - DOOR_H, T, WALL, AX, DOOR_H + (AH - DOOR_H) / 2, FRONT_Z - T / 2); // 門楣
box(T, AH, AD, WALL, XL + T / 2, AH / 2, AZ);                       // 左牆
box(T, AH, AD, WALL, XR - T / 2, AH / 2, AZ);                       // 右牆
box(AW, AH, T, WALL, AX, AH / 2, ZB + T / 2);                       // 後牆
box(AW + 0.6, 0.4, AD + 0.6, 0x241a4a, AX, AH + 0.2, AZ);           // 屋頂
box(AW - 2 * T, 0.05, AD - 2 * T, 0x1a1230, AX, 0.07, AZ);          // 室內地板
const glowCols = [0xff4d6d, 0x4dd2ff, 0xffd24d, 0x6dff7a, 0xc77dff];
for (let i = -2; i <= 2; i++) {                                     // 室內的街機台，螢幕會發光
  box(1.2, 2.2, 1.0, 0x2b2f8f, AX + i * 1.8, 1.1, ZB + T + 0.5);
  box(0.9, 0.7, 0.05, glowCols[i + 2], AX + i * 1.8, 1.7, ZB + T + 1.02, scene, true);
}
const lamp = new THREE.PointLight(0xff88ff, 1.2, 14); lamp.position.set(AX, 4, AZ); scene.add(lamp); // 室內彩色燈光
// 碰撞：前牆左右段、左右牆、後牆；門口另有一塊「門板」碰撞，開門後才會關閉
addCollider(XL, -DOOR_W / 2, FRONT_Z - T, FRONT_Z); addCollider(DOOR_W / 2, XR, FRONT_Z - T, FRONT_Z);
addCollider(XL, XL + T, ZB, FRONT_Z); addCollider(XR - T, XR, ZB, FRONT_Z); addCollider(XL, XR, ZB, ZB + T);
const doorCol = addCollider(-DOOR_W / 2, DOOR_W / 2, FRONT_Z - T, FRONT_Z);
solids.push({ x0: XL, x1: XR, z0: ZB, z1: FRONT_Z });

// 招牌：用 canvas 畫出「電玩店」文字與遊戲手把圖示
(function makeSign() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#14082e'; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = '#ff4dd2'; g.lineWidth = 10; g.strokeRect(8, 8, 1008, 240);
  g.fillStyle = '#4dd2ff'; g.fillRect(60, 95, 130, 70);              // 手把本體
  g.beginPath(); g.arc(60, 130, 35, 0, 7); g.arc(190, 130, 35, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.fillRect(85, 122, 40, 14); g.fillRect(98, 109, 14, 40); // 方向鍵
  g.fillStyle = '#ff4d6d'; g.beginPath(); g.arc(158, 122, 9, 0, 7); g.fill();     // 按鈕
  g.fillStyle = '#ffd24d'; g.beginPath(); g.arc(178, 142, 9, 0, 7); g.fill();
  g.shadowColor = '#ff4dd2'; g.shadowBlur = 20; g.fillStyle = '#ffe14d';
  g.font = 'bold 120px "Noto Sans TC","Microsoft JhengHei","PingFang TC",sans-serif';
  g.fillText('電玩店', 260, 160);
  g.font = 'bold 56px sans-serif'; g.fillStyle = '#4dd2ff';
  g.fillText('GAME', 660, 110); g.fillText('ARCADE', 660, 185);
  box(8, 2.2, 0.3, 0x14082e, AX, 4.7, FRONT_Z + 0.05);               // 招牌底板
  const s = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }));
  s.position.set(AX, 4.7, FRONT_Z + 0.21); scene.add(s);
})();

// 門：以左側門軸為中心旋轉，向店內轉開
const doorPivot = new THREE.Group(); doorPivot.position.set(-DOOR_W / 2, 0, FRONT_Z - T / 2); scene.add(doorPivot);
box(DOOR_W - 0.05, DOOR_H, 0.12, 0xff7a3d, DOOR_W / 2, DOOR_H / 2, 0, doorPivot);
box(0.18, 0.18, 0.2, 0xffe14d, DOOR_W - 0.3, DOOR_H / 2, 0.1, doorPivot);   // 門把
let doorAngle = 0, doorTarget = 0;                                          // 目前角度／目標角度

// ============ 樹木 ============
function tree(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  box(0.5, 1.6, 0.5, 0x7a4a24, 0, 0.8, 0, g);                               // 樹幹
  for (const [rad, hh, y] of [[1.5, 3, 3], [1.1, 2.2, 4.4]]) {              // 兩層樹葉
    const l = new THREE.Mesh(new THREE.ConeGeometry(rad, hh, 8), new THREE.MeshLambertMaterial({ color: 0x2e8b3a }));
    l.position.y = y; l.castShadow = true; g.add(l);
  }
  scene.add(g); addCollider(x - 0.5, x + 0.5, z - 0.5, z + 0.5);
}
[[-10,-12],[10,-12],[-9,-6.2],[9,-6.2],[-28,-6],[28,-6],[-8.5,6.5],[8.5,6.5],[0,7.5],
 [-29,19],[0,19],[29,19],[-27,-19],[-10,-20],[10,-20],[27,-19]].forEach(p => tree(p[0], p[1]));

// ============ 主角（手腳可以擺動） ============
const hero = new THREE.Group(), model = new THREE.Group(); hero.add(model); scene.add(hero);
const limbs = {};
function limb(w, h, d, c, x, y, name) {                                     // 手腳：以肩／髖為軸心
  const p = new THREE.Group(); p.position.set(x, y, 0); box(w, h, d, c, 0, -h / 2, 0, p); model.add(p); limbs[name] = p;
}
box(0.7, 0.9, 0.4, 0x2f6fdf, 0, 1.2, 0, model);                             // 身體
box(0.55, 0.55, 0.55, 0xffd2a6, 0, 1.95, 0, model);                         // 頭
box(0.6, 0.2, 0.6, 0xd23b3b, 0, 2.3, 0, model); box(0.6, 0.08, 0.3, 0xd23b3b, 0, 2.2, 0.4, model); // 帽子與帽簷
box(0.1, 0.1, 0.05, 0x000000, -0.14, 1.98, 0.28, model, true); box(0.1, 0.1, 0.05, 0x000000, 0.14, 1.98, 0.28, model, true); // 眼睛
box(0.55, 0.7, 0.2, 0xf0a030, 0, 1.25, -0.3, model);                        // 背包
limb(0.22, 0.8, 0.22, 0xffd2a6, -0.5, 1.6, 'armL'); limb(0.22, 0.8, 0.22, 0xffd2a6, 0.5, 1.6, 'armR');
limb(0.28, 0.8, 0.28, 0x333a55, -0.18, 0.8, 'legL'); limb(0.28, 0.8, 0.28, 0x333a55, 0.18, 0.8, 'legR');
hero.position.set(14, 0, 2); hero.rotation.y = -Math.PI / 2;                // 起始位置與朝向
let phase = 0, amp = 0;
function animateHero(dt, speed) {                                           // speed：移動速度，0 代表站著
  amp += ((speed > 0.1 ? 1 : 0) - amp) * Math.min(1, dt * 10);              // 擺動幅度平滑變化
  phase += dt * speed * 2.2;
  const s = Math.sin(phase) * 0.9 * amp;
  limbs.armL.rotation.x = s; limbs.armR.rotation.x = -s;                    // 手臂與腿反向擺動
  limbs.legL.rotation.x = -s; limbs.legR.rotation.x = s;
  model.position.y = Math.abs(Math.sin(phase)) * 0.08 * amp;                // 走路時上下輕微彈跳
}

// ============ 輸入：鍵盤與手機按鈕 ============
const key = { up: 0, down: 0, left: 0, right: 0 };
const keyMap = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
addEventListener('keydown', e => { if (keyMap[e.code]) { key[keyMap[e.code]] = 1; e.preventDefault(); } if (e.code === 'KeyE') tryOpen(); });
addEventListener('keyup', e => { if (keyMap[e.code]) key[keyMap[e.code]] = 0; });
addEventListener('contextmenu', e => e.preventDefault());
document.querySelectorAll('#dpad button').forEach(b => {                    // 手機方向鍵：按住有效，可多指同按
  const k = b.dataset.k;
  b.addEventListener('pointerdown', e => { key[k] = 1; e.preventDefault(); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, () => key[k] = 0));
});
$('openBtn').addEventListener('pointerdown', e => { e.preventDefault(); tryOpen(); });
$('bClose').onclick = () => $('banner').classList.remove('on');

// ============ 碰撞與移動 ============
function blocked(x, z) {                                                    // 該位置能不能站（牆、樹、邊界）
  if (x < -BOUND_X || x > BOUND_X || z < -BOUND_Z || z > BOUND_Z) return true;
  return colliders.some(c => !c.off && x > c.x0 - R && x < c.x1 + R && z > c.z0 - R && z < c.z1 + R);
}
function tryMove(dx, dz) {                                                  // x、z 分開試，碰到牆會沿著牆滑
  const nx = hero.position.x + dx, nz = hero.position.z + dz;
  if (!blocked(nx, nz)) { hero.position.x = nx; hero.position.z = nz; }
}
function moveHero(dt) {
  const turn = key.left - key.right, dir = key.up - key.down;               // ←→ 轉向，↑↓ 前進後退
  hero.rotation.y += turn * 2.4 * dt;
  const sp = dir * (dir > 0 ? 4.2 : 2.2);
  tryMove(Math.sin(hero.rotation.y) * sp * dt, 0);
  tryMove(0, Math.cos(hero.rotation.y) * sp * dt);
  animateHero(dt, Math.max(Math.abs(sp), Math.abs(turn) * 2));
}

// ============ 流程：開門 → 走進去 → 遊戲 → 跑出來 ============
let state = 'explore', runGo = false;      // explore 探索／entering 轉場／game 遊戲中／exiting 跑出店門
const nearDoor = () => Math.abs(hero.position.x) < 3.2 && hero.position.z > FRONT_Z && hero.position.z < FRONT_Z + 4.5;
function tryOpen() { if (state === 'explore' && nearDoor() && doorTarget === 0) doorTarget = OPEN; }

function enterGame() {                                                      // 主角走進店內 → 黑幕 → 顯示 p5 遊戲
  state = 'entering'; Object.keys(key).forEach(k => key[k] = 0);
  $('fade').classList.add('on');
  setTimeout(() => {
    const f = $('gameFrame');f.src = 'game/assets/index.html?t=' + Date.now(); f.classList.add('on');
    state = 'game'; $('fade').classList.remove('on');
    f.addEventListener('load', () => { try { f.contentWindow.focus(); } catch (e) {} }, { once: true });
  }, 650);
}
addEventListener('message', e => {                                          // 遊戲通關後會傳來 arcade-exit
  const d = e.data;
  if (!d || d.type !== 'arcade-exit' || state !== 'game' || e.source !== $('gameFrame').contentWindow) return;
  state = 'exiting'; runGo = false; $('fade').classList.add('on');
  setTimeout(() => {
    const f = $('gameFrame'); f.classList.remove('on'); f.src = 'about:blank';
    hero.position.set(0, 0, FRONT_Z - 3); hero.rotation.y = 0;              // 主角站在店內門後，面向門外
    doorAngle = doorTarget = OPEN; applyDoor();                             // 門先開著
    updateCamera(0, true);
    $('bScore').textContent = d.score ?? 0;                                 // 顯示闖關完成與得分
    $('bInfo').textContent = '答對 ' + (d.correct ?? 0) + ' / ' + (d.total ?? 0) + ' 題';
    $('score').textContent = '最近得分：' + (d.score ?? 0);
    $('banner').classList.add('on');
    $('fade').classList.remove('on'); window.focus();
    setTimeout(() => runGo = true, 500);                                    // 黑幕退去後開始往外跑
  }, 650);
});

function applyDoor() { doorPivot.rotation.y = doorAngle; doorCol.off = doorAngle > 0.6; }
function updateDoor(dt) {
  doorAngle += (doorTarget - doorAngle) * Math.min(1, dt * 5);              // 平滑轉動
  if (Math.abs(doorTarget - doorAngle) < 0.002) doorAngle = doorTarget;
  applyDoor();
}

// ============ 相機：跟在主角後面（被建築擋住時會拉近） ============
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
function updateCamera(dt, snap) {
  let tp, tl;
  if (state === 'exiting') {                                                // 出店動畫：固定機位拍門口
    tp = new THREE.Vector3(2.8, 2.4, -0.8); tl = new THREE.Vector3(0, 1.6, FRONT_Z - 1.5);
  } else {
    const fx = Math.sin(hero.rotation.y), fz = Math.cos(hero.rotation.y), hp = hero.position;
    let d = 7;
    for (; d > 1.5; d -= 0.5) {                                             // 相機在建築裡就往主角靠近
      const cx = hp.x - fx * d, cz = hp.z - fz * d;
      if (!solids.some(s => cx > s.x0 - 0.5 && cx < s.x1 + 0.5 && cz > s.z0 - 0.5 && cz < s.z1 + 0.5)) break;
    }
    tp = new THREE.Vector3(hp.x - fx * d, 1.2 + 3 * d / 7, hp.z - fz * d); tl = new THREE.Vector3(hp.x, 1.5, hp.z);
  }
  const k = snap ? 1 : 1 - Math.exp(-dt * 6);
  camPos.lerp(tp, k); camLook.lerp(tl, k); camera.position.copy(camPos); camera.lookAt(camLook);
}

// ============ 主迴圈 ============
let last = performance.now();
updateCamera(0, true);
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  if (state === 'game') return;                                             // 遊戲中不繪製 3D，省電
  updateDoor(dt);
  if (state === 'explore') {
    moveHero(dt);
    const p = hero.position;
    if (p.z < FRONT_Z - 2.4 && Math.abs(p.x) < XR - T) enterGame();         // 走進店內 → 進入遊戲
    if (doorTarget === OPEN && Math.hypot(p.x, p.z - FRONT_Z) > 8) doorTarget = 0; // 離開太遠就把門關上
    const near = nearDoor();
    $('openBtn').classList.toggle('show', near && doorTarget === 0);
    $('hint').textContent = near ? (doorTarget === 0 ? '按 E 或點「開門」打開電玩店的門' : '門開了，走進去吧！') : '';
  } else {
    $('openBtn').classList.remove('show'); $('hint').textContent = '';
    if (state === 'exiting' && runGo) {                                     // 主角從門裡跑出來
      hero.position.z += 7 * dt; animateHero(dt, 7);
      if (hero.position.z >= FRONT_Z + 3.6) { state = 'explore'; doorTarget = 0; }
    } else animateHero(dt, 0);
  }
  updateCamera(dt);
  renderer.render(scene, camera);
}
requestAnimationFrame(loop);
```
:::
:::info
**manifest.json**
```json=
// ============ 基本設定 ============
const $ = id => document.getElementById(id);            // 用 id 取元素的小工具
const BOUND_X = 31, BOUND_Z = 21;                       // 小鎮可走範圍，超出就走不出去
const R = 0.45;                                         // 主角碰撞半徑
const DOOR_W = 2.4, DOOR_H = 3.2, OPEN = 1.55;          // 門的寬、高、開門角度（弧度）
const AX = 0, AZ = -13, AW = 11, AD = 9, AH = 6, T = 0.4; // 電玩店中心、寬、深、高、牆厚
const FRONT_Z = AZ + AD / 2;                            // 電玩店正面（門所在牆）的 z
const ZB = AZ - AD / 2, XL = AX - AW / 2, XR = AX + AW / 2;

// ============ 場景、相機、燈光 ============
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fd8ff);
scene.fog = new THREE.Fog(0x9fd8ff, 40, 110);
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 200);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('stage').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff, 0x6a8a5a, 0.75));   // 環境光
const sun = new THREE.DirectionalLight(0xfff2d0, 0.8);            // 太陽光（產生陰影）
sun.position.set(25, 40, 20);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 35, bottom: -35, near: 1, far: 120 });
sun.shadow.camera.updateProjectionMatrix();
scene.add(sun);
addEventListener('resize', () => {                                // 視窗大小改變時調整
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// ============ 工具函式 ============
const colliders = [];   // 主角不能穿過的長方形範圍 {x0,x1,z0,z1}
const solids = [];      // 相機不能穿進去的建築範圍
// 建立一個方塊：尺寸、顏色、位置、父物件、是否不受光（發光材質）
function box(w, h, d, c, x, y, z, p = scene, basic = false) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
    basic ? new THREE.MeshBasicMaterial({ color: c }) : new THREE.MeshLambertMaterial({ color: c }));
  m.position.set(x, y, z); m.castShadow = !basic; m.receiveShadow = true; p.add(m); return m;
}
const addCollider = (x0, x1, z0, z1) => { const c = { x0, x1, z0, z1 }; colliders.push(c); return c; };

// ============ 地面、道路、圍籬 ============
box(200, 0.2, 200, 0x4f7f45, 0, -0.3, 0).castShadow = false;       // 遠處草地
box(66, 0.3, 46, 0x7ec850, 0, -0.15, 0).castShadow = false;        // 小鎮草地
box(66, 0.06, 8, 0x3a3a3f, 0, 0.03, 0).castShadow = false;         // 馬路
box(66, 0.1, 4.5, 0xbdbdbd, 0, 0.05, -6.25).castShadow = false;    // 北側人行道
box(66, 0.1, 5, 0xbdbdbd, 0, 0.05, 6.5).castShadow = false;        // 南側人行道
for (let x = -30; x <= 30; x += 6) box(2.5, 0.02, 0.2, 0xffffff, x, 0.07, 0, scene, true); // 道路虛線
for (const s of [-1, 1]) {                                          // 四周綠籬（小鎮邊界）
  box(1, 1.2, 46, 0x2f7d32, s * 33.5, 0.6, 0);
  box(68, 1.2, 1, 0x2f7d32, 0, 0.6, s * 23.5);
}

// ============ 一般房子（dir=1 門朝 +z，dir=-1 門朝 -z） ============
function makeHouse(x, z, w, d, h, wall, roof, dir) {
  box(w, h, d, wall, x, h / 2, z);                                  // 牆身
  const r = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4),
    new THREE.MeshLambertMaterial({ color: roof }));                // 四角錐屋頂
  r.scale.set(w * 0.78, 2.4, d * 0.78); r.position.set(x, h + 1.2, z); r.castShadow = true; scene.add(r);
  const fz = z + dir * d / 2;                                       // 正面位置
  box(1.4, 2.4, 0.12, 0x6b3f1d, x, 1.2, fz + dir * 0.06);           // 門
  for (const s of [-1, 1]) box(1.5, 1.3, 0.1, 0xcfeeff, x + s * w * 0.3, h * 0.6, fz + dir * 0.05, scene, true); // 窗
  addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2);          // 碰撞範圍
  solids.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
}
makeHouse(-19, -13, 9, 9, 5, 0xf2c46d, 0xc0392b, 1);
makeHouse(19, -13, 9, 9, 5, 0x9fd3f2, 0x2c5aa0, 1);
makeHouse(-17, 13, 9, 8, 4.5, 0xf29fb3, 0x7d3c98, -1);
makeHouse(17, 13, 9, 8, 4.5, 0xb9e3a0, 0xb5651d, -1);

// ============ 電玩店（中空的建築，門可以真的轉開） ============
const WALL = 0x3b2a6e, wl = AW / 2 - DOOR_W / 2;                    // wl：門左右兩段牆的寬
box(wl, AH, T, WALL, XL + wl / 2, AH / 2, FRONT_Z - T / 2);         // 前牆左段
box(wl, AH, T, WALL, XR - wl / 2, AH / 2, FRONT_Z - T / 2);         // 前牆右段
box(DOOR_W, AH - DOOR_H, T, WALL, AX, DOOR_H + (AH - DOOR_H) / 2, FRONT_Z - T / 2); // 門楣
box(T, AH, AD, WALL, XL + T / 2, AH / 2, AZ);                       // 左牆
box(T, AH, AD, WALL, XR - T / 2, AH / 2, AZ);                       // 右牆
box(AW, AH, T, WALL, AX, AH / 2, ZB + T / 2);                       // 後牆
box(AW + 0.6, 0.4, AD + 0.6, 0x241a4a, AX, AH + 0.2, AZ);           // 屋頂
box(AW - 2 * T, 0.05, AD - 2 * T, 0x1a1230, AX, 0.07, AZ);          // 室內地板
const glowCols = [0xff4d6d, 0x4dd2ff, 0xffd24d, 0x6dff7a, 0xc77dff];
for (let i = -2; i <= 2; i++) {                                     // 室內的街機台，螢幕會發光
  box(1.2, 2.2, 1.0, 0x2b2f8f, AX + i * 1.8, 1.1, ZB + T + 0.5);
  box(0.9, 0.7, 0.05, glowCols[i + 2], AX + i * 1.8, 1.7, ZB + T + 1.02, scene, true);
}
const lamp = new THREE.PointLight(0xff88ff, 1.2, 14); lamp.position.set(AX, 4, AZ); scene.add(lamp); // 室內彩色燈光
// 碰撞：前牆左右段、左右牆、後牆；門口另有一塊「門板」碰撞，開門後才會關閉
addCollider(XL, -DOOR_W / 2, FRONT_Z - T, FRONT_Z); addCollider(DOOR_W / 2, XR, FRONT_Z - T, FRONT_Z);
addCollider(XL, XL + T, ZB, FRONT_Z); addCollider(XR - T, XR, ZB, FRONT_Z); addCollider(XL, XR, ZB, ZB + T);
const doorCol = addCollider(-DOOR_W / 2, DOOR_W / 2, FRONT_Z - T, FRONT_Z);
solids.push({ x0: XL, x1: XR, z0: ZB, z1: FRONT_Z });

// 招牌：用 canvas 畫出「電玩店」文字與遊戲手把圖示
(function makeSign() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#14082e'; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = '#ff4dd2'; g.lineWidth = 10; g.strokeRect(8, 8, 1008, 240);
  g.fillStyle = '#4dd2ff'; g.fillRect(60, 95, 130, 70);              // 手把本體
  g.beginPath(); g.arc(60, 130, 35, 0, 7); g.arc(190, 130, 35, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.fillRect(85, 122, 40, 14); g.fillRect(98, 109, 14, 40); // 方向鍵
  g.fillStyle = '#ff4d6d'; g.beginPath(); g.arc(158, 122, 9, 0, 7); g.fill();     // 按鈕
  g.fillStyle = '#ffd24d'; g.beginPath(); g.arc(178, 142, 9, 0, 7); g.fill();
  g.shadowColor = '#ff4dd2'; g.shadowBlur = 20; g.fillStyle = '#ffe14d';
  g.font = 'bold 120px "Noto Sans TC","Microsoft JhengHei","PingFang TC",sans-serif';
  g.fillText('電玩店', 260, 160);
  g.font = 'bold 56px sans-serif'; g.fillStyle = '#4dd2ff';
  g.fillText('GAME', 660, 110); g.fillText('ARCADE', 660, 185);
  box(8, 2.2, 0.3, 0x14082e, AX, 4.7, FRONT_Z + 0.05);               // 招牌底板
  const s = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }));
  s.position.set(AX, 4.7, FRONT_Z + 0.21); scene.add(s);
})();

// 門：以左側門軸為中心旋轉，向店內轉開
const doorPivot = new THREE.Group(); doorPivot.position.set(-DOOR_W / 2, 0, FRONT_Z - T / 2); scene.add(doorPivot);
box(DOOR_W - 0.05, DOOR_H, 0.12, 0xff7a3d, DOOR_W / 2, DOOR_H / 2, 0, doorPivot);
box(0.18, 0.18, 0.2, 0xffe14d, DOOR_W - 0.3, DOOR_H / 2, 0.1, doorPivot);   // 門把
let doorAngle = 0, doorTarget = 0;                                          // 目前角度／目標角度

// ============ 樹木 ============
function tree(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  box(0.5, 1.6, 0.5, 0x7a4a24, 0, 0.8, 0, g);                               // 樹幹
  for (const [rad, hh, y] of [[1.5, 3, 3], [1.1, 2.2, 4.4]]) {              // 兩層樹葉
    const l = new THREE.Mesh(new THREE.ConeGeometry(rad, hh, 8), new THREE.MeshLambertMaterial({ color: 0x2e8b3a }));
    l.position.y = y; l.castShadow = true; g.add(l);
  }
  scene.add(g); addCollider(x - 0.5, x + 0.5, z - 0.5, z + 0.5);
}
[[-10,-12],[10,-12],[-9,-6.2],[9,-6.2],[-28,-6],[28,-6],[-8.5,6.5],[8.5,6.5],[0,7.5],
 [-29,19],[0,19],[29,19],[-27,-19],[-10,-20],[10,-20],[27,-19]].forEach(p => tree(p[0], p[1]));

// ============ 主角（手腳可以擺動） ============
const hero = new THREE.Group(), model = new THREE.Group(); hero.add(model); scene.add(hero);
const limbs = {};
function limb(w, h, d, c, x, y, name) {                                     // 手腳：以肩／髖為軸心
  const p = new THREE.Group(); p.position.set(x, y, 0); box(w, h, d, c, 0, -h / 2, 0, p); model.add(p); limbs[name] = p;
}
box(0.7, 0.9, 0.4, 0x2f6fdf, 0, 1.2, 0, model);                             // 身體
box(0.55, 0.55, 0.55, 0xffd2a6, 0, 1.95, 0, model);                         // 頭
box(0.6, 0.2, 0.6, 0xd23b3b, 0, 2.3, 0, model); box(0.6, 0.08, 0.3, 0xd23b3b, 0, 2.2, 0.4, model); // 帽子與帽簷
box(0.1, 0.1, 0.05, 0x000000, -0.14, 1.98, 0.28, model, true); box(0.1, 0.1, 0.05, 0x000000, 0.14, 1.98, 0.28, model, true); // 眼睛
box(0.55, 0.7, 0.2, 0xf0a030, 0, 1.25, -0.3, model);                        // 背包
limb(0.22, 0.8, 0.22, 0xffd2a6, -0.5, 1.6, 'armL'); limb(0.22, 0.8, 0.22, 0xffd2a6, 0.5, 1.6, 'armR');
limb(0.28, 0.8, 0.28, 0x333a55, -0.18, 0.8, 'legL'); limb(0.28, 0.8, 0.28, 0x333a55, 0.18, 0.8, 'legR');
hero.position.set(14, 0, 2); hero.rotation.y = -Math.PI / 2;                // 起始位置與朝向
let phase = 0, amp = 0;
function animateHero(dt, speed) {                                           // speed：移動速度，0 代表站著
  amp += ((speed > 0.1 ? 1 : 0) - amp) * Math.min(1, dt * 10);              // 擺動幅度平滑變化
  phase += dt * speed * 2.2;
  const s = Math.sin(phase) * 0.9 * amp;
  limbs.armL.rotation.x = s; limbs.armR.rotation.x = -s;                    // 手臂與腿反向擺動
  limbs.legL.rotation.x = -s; limbs.legR.rotation.x = s;
  model.position.y = Math.abs(Math.sin(phase)) * 0.08 * amp;                // 走路時上下輕微彈跳
}

// ============ 輸入：鍵盤與手機按鈕 ============
const key = { up: 0, down: 0, left: 0, right: 0 };
const keyMap = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
addEventListener('keydown', e => { if (keyMap[e.code]) { key[keyMap[e.code]] = 1; e.preventDefault(); } if (e.code === 'KeyE') tryOpen(); });
addEventListener('keyup', e => { if (keyMap[e.code]) key[keyMap[e.code]] = 0; });
addEventListener('contextmenu', e => e.preventDefault());
document.querySelectorAll('#dpad button').forEach(b => {                    // 手機方向鍵：按住有效，可多指同按
  const k = b.dataset.k;
  b.addEventListener('pointerdown', e => { key[k] = 1; e.preventDefault(); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, () => key[k] = 0));
});
$('openBtn').addEventListener('pointerdown', e => { e.preventDefault(); tryOpen(); });
$('bClose').onclick = () => $('banner').classList.remove('on');

// ============ 碰撞與移動 ============
function blocked(x, z) {                                                    // 該位置能不能站（牆、樹、邊界）
  if (x < -BOUND_X || x > BOUND_X || z < -BOUND_Z || z > BOUND_Z) return true;
  return colliders.some(c => !c.off && x > c.x0 - R && x < c.x1 + R && z > c.z0 - R && z < c.z1 + R);
}
function tryMove(dx, dz) {                                                  // x、z 分開試，碰到牆會沿著牆滑
  const nx = hero.position.x + dx, nz = hero.position.z + dz;
  if (!blocked(nx, nz)) { hero.position.x = nx; hero.position.z = nz; }
}
function moveHero(dt) {
  const turn = key.left - key.right, dir = key.up - key.down;               // ←→ 轉向，↑↓ 前進後退
  hero.rotation.y += turn * 2.4 * dt;
  const sp = dir * (dir > 0 ? 4.2 : 2.2);
  tryMove(Math.sin(hero.rotation.y) * sp * dt, 0);
  tryMove(0, Math.cos(hero.rotation.y) * sp * dt);
  animateHero(dt, Math.max(Math.abs(sp), Math.abs(turn) * 2));
}

// ============ 流程：開門 → 走進去 → 遊戲 → 跑出來 ============
let state = 'explore', runGo = false;      // explore 探索／entering 轉場／game 遊戲中／exiting 跑出店門
const nearDoor = () => Math.abs(hero.position.x) < 3.2 && hero.position.z > FRONT_Z && hero.position.z < FRONT_Z + 4.5;
function tryOpen() { if (state === 'explore' && nearDoor() && doorTarget === 0) doorTarget = OPEN; }

function enterGame() {                                                      // 主角走進店內 → 黑幕 → 顯示 p5 遊戲
  state = 'entering'; Object.keys(key).forEach(k => key[k] = 0);
  $('fade').classList.add('on');
  setTimeout(() => {
    const f = $('gameFrame'); f.src = 'game/index.html?t=' + Date.now(); f.classList.add('on');
    state = 'game'; $('fade').classList.remove('on');
    f.addEventListener('load', () => { try { f.contentWindow.focus(); } catch (e) {} }, { once: true });
  }, 650);
}
addEventListener('message', e => {                                          // 遊戲通關後會傳來 arcade-exit
  const d = e.data;
  if (!d || d.type !== 'arcade-exit' || state !== 'game' || e.source !== $('gameFrame').contentWindow) return;
  state = 'exiting'; runGo = false; $('fade').classList.add('on');
  setTimeout(() => {
    const f = $('gameFrame'); f.classList.remove('on'); f.src = 'about:blank';
    hero.position.set(0, 0, FRONT_Z - 3); hero.rotation.y = 0;              // 主角站在店內門後，面向門外
    doorAngle = doorTarget = OPEN; applyDoor();                             // 門先開著
    updateCamera(0, true);
    $('bScore').textContent = d.score ?? 0;                                 // 顯示闖關完成與得分
    $('bInfo').textContent = '答對 ' + (d.correct ?? 0) + ' / ' + (d.total ?? 0) + ' 題';
    $('score').textContent = '最近得分：' + (d.score ?? 0);
    $('banner').classList.add('on');
    $('fade').classList.remove('on'); window.focus();
    setTimeout(() => runGo = true, 500);                                    // 黑幕退去後開始往外跑
  }, 650);
});

function applyDoor() { doorPivot.rotation.y = doorAngle; doorCol.off = doorAngle > 0.6; }
function updateDoor(dt) {
  doorAngle += (doorTarget - doorAngle) * Math.min(1, dt * 5);              // 平滑轉動
  if (Math.abs(doorTarget - doorAngle) < 0.002) doorAngle = doorTarget;
  applyDoor();
}

// ============ 相機：跟在主角後面（被建築擋住時會拉近） ============
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
function updateCamera(dt, snap) {
  let tp, tl;
  if (state === 'exiting') {                                                // 出店動畫：固定機位拍門口
    tp = new THREE.Vector3(2.8, 2.4, -0.8); tl = new THREE.Vector3(0, 1.6, FRONT_Z - 1.5);
  } else {
    const fx = Math.sin(hero.rotation.y), fz = Math.cos(hero.rotation.y), hp = hero.position;
    let d = 7;
    for (; d > 1.5; d -= 0.5) {                                             // 相機在建築裡就往主角靠近
      const cx = hp.x - fx * d, cz = hp.z - fz * d;
      if (!solids.some(s => cx > s.x0 - 0.5 && cx < s.x1 + 0.5 && cz > s.z0 - 0.5 && cz < s.z1 + 0.5)) break;
    }
    tp = new THREE.Vector3(hp.x - fx * d, 1.2 + 3 * d / 7, hp.z - fz * d); tl = new THREE.Vector3(hp.x, 1.5, hp.z);
  }
  const k = snap ? 1 : 1 - Math.exp(-dt * 6);
  camPos.lerp(tp, k); camLook.lerp(tl, k); camera.position.copy(camPos); camera.lookAt(camLook);
}

// ============ 主迴圈 ============
let last = performance.now();
updateCamera(0, true);
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  if (state === 'game') return;                                             // 遊戲中不繪製 3D，省電
  updateDoor(dt);
  if (state === 'explore') {
    moveHero(dt);
    const p = hero.position;
    if (p.z < FRONT_Z - 2.4 && Math.abs(p.x) < XR - T) enterGame();         // 走進店內 → 進入遊戲
    if (doorTarget === OPEN && Math.hypot(p.x, p.z - FRONT_Z) > 8) doorTarget = 0; // 離開太遠就把門關上
    const near = nearDoor();
    $('openBtn').classList.toggle('show', near && doorTarget === 0);
    $('hint').textContent = near ? (doorTarget === 0 ? '按 E 或點「開門」打開電玩店的門' : '門開了，走進去吧！') : '';
  } else {
    $('openBtn').classList.remove('show'); $('hint').textContent = '';
    if (state === 'exiting' && runGo) {                                     // 主角從門裡跑出來
      hero.position.z += 7 * dt; animateHero(dt, 7);
      if (hero.position.z >= FRONT_Z + 3.6) { state = 'explore'; doorTarget = 0; }
    } else animateHero(dt, 0);
  }
  updateCamera(dt);
  renderer.render(scene, camera);
}
requestAnimationFrame(loop);
```
:::
::::

![貼圖_1]()

---


## 作業檢核清單

> 完成 6 / 8 項（打包時間：2026/12/15 11:37:18）

- [x] 有詢問 AI 的筆記紀錄（1 段）
- [ ] 驗收條件全部通過（0 / 0）
- [ ] 筆記有網頁截圖（0 張）
- [x] 反思三題都寫了（3 / 3）
- [x] GitHub Pages 網址打得開，電腦和手機都能玩　*自行勾選*
- [x] 程式每一段都有中文註解　*自行勾選*
- [x] 筆記裡有每一次詢問 AI 的提示和截圖　*自行勾選*
- [x] 繳交資料夾已上傳到學校作業區　*自行勾選*
