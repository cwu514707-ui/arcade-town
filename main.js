// ==========================================
// 0. 檢查 Three.js 是否載入並確保 DOM 容器存在
// ==========================================
const errorBox = document.getElementById('error-box');

function showFatalError(msg) {
  if (errorBox) {
    errorBox.style.display = 'block';
    errorBox.textContent = msg;
  }
}

if (typeof THREE === 'undefined') {
  showFatalError('Three.js 無法載入，請確認網路連線或瀏覽器是否封鎖外部腳本。');
  throw new Error('THREE is not defined');
}

function ensureEl(id, tag, parent = document.body) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement(tag);
    el.id = id;
    parent.appendChild(el);
  }
  return el;
}

const container = ensureEl('canvas-container', 'div');
const promptBox = ensureEl('prompt-box', 'div');
const gameOverlay = ensureEl('game-overlay', 'div');
const gameFrame = ensureEl('game-frame', 'iframe', gameOverlay);
const hudEl = ensureEl('hud', 'div');
const scoreBanner = ensureEl('score-banner', 'div', hudEl);
const finalScoreEl = document.getElementById('final-score') || (() => {
  const s = document.createElement('span');
  s.id = 'final-score';
  scoreBanner.appendChild(s);
  return s;
})();

// ==========================================
// 1. 初始化 Three.js 場景、相機與渲染器
// ==========================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb); // 天空藍背景
scene.fog = new THREE.Fog(0x87ceeb, 30, 85);  // 遠景霧氣增加景深

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
container.innerHTML = '';
container.appendChild(renderer.domElement);

// ==========================================
// 2. 建立環境光與平行光（含陰影）
// ==========================================
const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 0.85);
dirLight.position.set(25, 40, 25);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
scene.add(dirLight);

// ==========================================
// 3. 建立小鎮地面與十字道路
// ==========================================
const TOWN_LIMIT = 28; // 小鎮邊界，限制主角不能走出小鎮

// 草地
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(70, 70),
  new THREE.MeshStandardMaterial({ color: 0x55a630 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// 十字道路
const roadMat = new THREE.MeshStandardMaterial({ color: 0x333533 });
const roadNS = new THREE.Mesh(new THREE.PlaneGeometry(8, 70), roadMat);
roadNS.rotation.x = -Math.PI / 2;
roadNS.position.y = 0.02;
roadNS.receiveShadow = true;
scene.add(roadNS);

const roadEW = new THREE.Mesh(new THREE.PlaneGeometry(70, 8), roadMat);
roadEW.rotation.x = -Math.PI / 2;
roadEW.position.y = 0.02;
roadEW.receiveShadow = true;
scene.add(roadEW);

// 道路標線
const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
for (let i = -30; i <= 30; i += 4) {
  const line1 = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 1.8), lineMat);
  line1.rotation.x = -Math.PI / 2;
  line1.position.set(0, 0.03, i);
  scene.add(line1);

  const line2 = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.3), lineMat);
  line2.rotation.x = -Math.PI / 2;
  line2.position.set(i, 0.03, 0);
  scene.add(line2);
}

// ==========================================
// 4. 建立房子、電玩店（含招牌與可旋轉門）與樹木
// ==========================================
const colliders = [];

// 建立一般房子
function createHouse(x, z, w, h, d, wallColor, roofColor) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color: wallColor })
  );
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.5, 4),
    new THREE.MeshStandardMaterial({ color: roofColor })
  );
  roof.position.y = h + h * 0.25;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  group.add(roof);

  scene.add(group);
  colliders.push({
    minX: x - w / 2 - 0.5, maxX: x + w / 2 + 0.5,
    minZ: z - d / 2 - 0.5, maxZ: z + d / 2 + 0.5
  });
}

// 建立 3 棟一般房子
createHouse(-12, -12, 7, 5, 7, 0xf4a261, 0xe76f51);
createHouse(-12, 12, 8, 6, 6, 0xe9c46a, 0x2a9d8f);
createHouse(13, 12, 7, 5.5, 7, 0xa8dadc, 0x457b9d);

// 建立第 4 棟「電玩店」
const arcadePos = { x: 12, z: -12 };
const arcadeW = 9, arcadeH = 6.5, arcadeD = 8;
const arcadeGroup = new THREE.Group();
arcadeGroup.position.set(arcadePos.x, 0, arcadePos.z);

const arcadeBody = new THREE.Mesh(
  new THREE.BoxGeometry(arcadeW, arcadeH, arcadeD),
  new THREE.MeshStandardMaterial({ color: 0x240046 })
);
arcadeBody.position.y = arcadeH / 2;
arcadeBody.castShadow = true;
arcadeGroup.add(arcadeBody);

// 電玩店招牌
const signCanvas = document.createElement('canvas');
signCanvas.width = 512;
signCanvas.height = 160;
const sCtx = signCanvas.getContext('2d');
sCtx.fillStyle = '#10002b';
sCtx.fillRect(0, 0, 512, 160);
sCtx.strokeStyle = '#00f5d4';
sCtx.lineWidth = 10;
sCtx.strokeRect(8, 8, 496, 144);
sCtx.fillStyle = '#ff007f';
sCtx.font = 'bold 52px "Microsoft JhengHei", sans-serif';
sCtx.textAlign = 'center';
sCtx.fillText('電玩店 ARCADE', 256, 75);
sCtx.fillStyle = '#fee440';
sCtx.font = 'bold 28px monospace';
sCtx.fillText('GAME CENTER • PLAY', 256, 125);

const signTex = new THREE.CanvasTexture(signCanvas);
const signMesh = new THREE.Mesh(
  new THREE.BoxGeometry(7.2, 2.2, 0.4),
  new THREE.MeshBasicMaterial({ map: signTex })
);
signMesh.position.set(0, 5.2, arcadeD / 2 + 0.25);
arcadeGroup.add(signMesh);

// 門框後方深色入口
const doorHole = new THREE.Mesh(
  new THREE.PlaneGeometry(2.2, 3.2),
  new THREE.MeshBasicMaterial({ color: 0x050505 })
);
doorHole.position.set(0, 1.6, arcadeD / 2 + 0.02);
arcadeGroup.add(doorHole);

// 可旋轉開啟的電玩店大門
const doorPivot = new THREE.Group();
doorPivot.position.set(-1.1, 0, arcadeD / 2 + 0.05);
const doorMesh = new THREE.Mesh(
  new THREE.BoxGeometry(2.2, 3.2, 0.15),
  new THREE.MeshStandardMaterial({ color: 0x00bbf9 })
);
doorMesh.position.set(1.1, 1.6, 0);
doorPivot.add(doorMesh);
arcadeGroup.add(doorPivot);

scene.add(arcadeGroup);
colliders.push({
  minX: arcadePos.x - arcadeW / 2 - 0.5, maxX: arcadePos.x + arcadeW / 2 + 0.5,
  minZ: arcadePos.z - arcadeD / 2 - 0.5, maxZ: arcadePos.z + arcadeD / 2 + 0.5
});

// 建立樹木
function createTree(x, z) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.4, 2, 8),
    new THREE.MeshStandardMaterial({ color: 0x6f4e37 })
  );
  trunk.position.y = 1;
  trunk.castShadow = true;
  tree.add(trunk);

  const leaves = new THREE.Mesh(
    new THREE.ConeGeometry(1.8, 3.8, 8),
    new THREE.MeshStandardMaterial({ color: 0x2b9348 })
  );
  leaves.position.y = 3.5;
  leaves.castShadow = true;
  tree.add(leaves);

  scene.add(tree);
  colliders.push({ minX: x - 0.7, maxX: x + 0.7, minZ: z - 0.7, maxZ: z + 0.7 });
}

const treeCoords = [
  [-6, -18], [-18, -6], [-18, 6], [-6, 18],
  [6, 18], [18, 6], [19, -6], [6, -19], [-20, -20], [20, 20]
];
treeCoords.forEach(([tx, tz]) => createTree(tx, tz));

// ==========================================
// 5. 建立主角模型（含可擺動的手臂與腿部）
// ==========================================
const player = new THREE.Group();
player.position.set(0, 0, 4);

const skinMat = new THREE.MeshStandardMaterial({ color: 0xffcdb2 });
const shirtMat = new THREE.MeshStandardMaterial({ color: 0xe63946 });
const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1d3557 });

const head = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), skinMat);
head.position.y = 2.15;
head.castShadow = true;
player.add(head);

const torso = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.0, 0.45), shirtMat);
torso.position.y = 1.3;
torso.castShadow = true;
player.add(torso);

function createLimb(w, h, d, mat, x, y) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, 0);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.y = -h / 2;
  mesh.castShadow = true;
  pivot.add(mesh);
  player.add(pivot);
  return pivot;
}

const leftArm = createLimb(0.28, 0.85, 0.28, skinMat, -0.58, 1.75);
const rightArm = createLimb(0.28, 0.85, 0.28, skinMat, 0.58, 1.75);
const leftLeg = createLimb(0.32, 0.8, 0.32, pantsMat, -0.22, 0.8);
const rightLeg = createLimb(0.32, 0.8, 0.32, pantsMat, 0.22, 0.8);

scene.add(player);

// ==========================================
// 6. 鍵盤與手機方向／開門按鈕控制
// ==========================================
const keys = { up: false, down: false, left: false, right: false };

window.addEventListener('keydown', (e) => {
  if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.up = true;
  if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = true;
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
  if (e.code === 'KeyE') tryOpenDoor();
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.up = false;
  if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = false;
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
});

function bindTouchBtn(id, keyName) {
  const btn = document.getElementById(id);
  if (!btn) return;
  const start = (e) => { e.preventDefault(); keys[keyName] = true; btn.classList.add('active'); };
  const end = (e) => { e.preventDefault(); keys[keyName] = false; btn.classList.remove('active'); };
  btn.addEventListener('touchstart', start, { passive: false });
  btn.addEventListener('touchend', end);
  btn.addEventListener('mousedown', start);
  btn.addEventListener('mouseup', end);
  btn.addEventListener('mouseleave', end);
}
bindTouchBtn('btn-up', 'up');
bindTouchBtn('btn-down', 'down');
bindTouchBtn('btn-left', 'left');
bindTouchBtn('btn-right', 'right');

const doorBtn = document.getElementById('btn-door');
if (doorBtn) doorBtn.addEventListener('click', tryOpenDoor);

// ==========================================
// 7. 開門動畫、進店切換與過關返回
// ==========================================
const doorFrontPos = new THREE.Vector3(arcadePos.x, 0, arcadePos.z + arcadeD / 2 + 1.2);
let isDoorOpen = false;
let targetDoorAngle = 0;
let isEnteringStore = false;
let isExitingStore = false;
let inMiniGame = false;

function tryOpenDoor() {
  if (inMiniGame || isEnteringStore || isExitingStore) return;
  const dist = player.position.distanceTo(doorFrontPos);
  if (dist < 3.2 && !isDoorOpen) {
    isDoorOpen = true;
    targetDoorAngle = -Math.PI * 0.55;
    promptBox.innerText = '大門已開啟！正在走進電玩店...';
    setTimeout(() => {
      isEnteringStore = true;
    }, 400);
  }
}

function enterArcadeGame() {
  inMiniGame = true;
  isEnteringStore = false;
  promptBox.style.display = 'none';
  gameFrame.src = 'game/index.html';
  gameOverlay.style.display = 'block';
}

window.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'GAME_COMPLETE') {
    const score = event.data.score;
    gameOverlay.style.display = 'none';
    gameFrame.src = '';
    inMiniGame = false;

    finalScoreEl.innerText = score;
    scoreBanner.style.display = 'block';

    isDoorOpen = true;
    targetDoorAngle = -Math.PI * 0.55;
    player.position.set(arcadePos.x, 0, arcadePos.z + arcadeD / 2 - 0.5);
    player.rotation.y = 0;
    isExitingStore = true;
  }
});

// ==========================================
// 8. 碰撞偵測與主動畫迴圈
// ==========================================
function checkCollision(nextX, nextZ) {
  if (Math.abs(nextX) > TOWN_LIMIT || Math.abs(nextZ) > TOWN_LIMIT) return true;
  const r = 0.45;
  for (const box of colliders) {
    if (nextX + r > box.minX && nextX - r < box.maxX &&
        nextZ + r > box.minZ && nextZ - r < box.maxZ) {
      return true;
    }
  }
  return false;
}

let walkCycle = 0;
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.1);

  doorPivot.rotation.y += (targetDoorAngle - doorPivot.rotation.y) * 8 * delta;

  if (!inMiniGame) {
    let isMoving = false;

    if (isEnteringStore) {
      isMoving = true;
      player.rotation.y = Math.PI;
      player.position.z -= 4.5 * delta;
      if (player.position.z <= arcadePos.z + arcadeD / 2 - 0.5) {
        enterArcadeGame();
      }
    } else if (isExitingStore) {
      isMoving = true;
      player.rotation.y = 0;
      player.position.z += 6.0 * delta;
      if (player.position.z >= doorFrontPos.z + 1.5) {
        isExitingStore = false;
        isDoorOpen = false;
        targetDoorAngle = 0;
      }
    } else {
      const speed = 7.5 * delta;
      let dx = 0, dz = 0;
      if (keys.up) dz -= 1;
      if (keys.down) dz += 1;
      if (keys.left) dx -= 1;
      if (keys.right) dx += 1;

      if (dx !== 0 || dz !== 0) {
        isMoving = true;
        const len = Math.hypot(dx, dz);
        dx = (dx / len) * speed;
        dz = (dz / len) * speed;

        if (!checkCollision(player.position.x + dx, player.position.z)) {
          player.position.x += dx;
        }
        if (!checkCollision(player.position.x, player.position.z + dz)) {
          player.position.z += dz;
        }
        player.rotation.y = Math.atan2(dx, dz);
      }

      const distToDoor = player.position.distanceTo(doorFrontPos);
      if (distToDoor < 3.2) {
        promptBox.style.display = 'block';
        if (!isDoorOpen) {
          promptBox.innerText = '靠近電玩店門口！按「開門」或 E 鍵開門';
        }
      } else {
        promptBox.style.display = 'none';
      }
    }

    if (isMoving) {
      walkCycle += delta * (isExitingStore ? 16 : 11);
      const swing = Math.sin(walkCycle) * 0.65;
      leftArm.rotation.x = swing;
      rightArm.rotation.x = -swing;
      leftLeg.rotation.x = -swing;
      rightLeg.rotation.x = swing;
    } else {
      leftArm.rotation.x *= 0.8;
      rightArm.rotation.x *= 0.8;
      leftLeg.rotation.x *= 0.8;
      rightLeg.rotation.x *= 0.8;
    }

    const desiredCamPos = new THREE.Vector3(
      player.position.x,
      player.position.y + 6.5,
      player.position.z + 10.5
    );
    camera.position.lerp(desiredCamPos, 0.1);
    camera.lookAt(player.position.x, player.position.y + 1.5, player.position.z);
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();