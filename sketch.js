// ==========================================
// 1. 初始化場景、相機與渲染器
// ==========================================
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#9ec5e6');
scene.fog = new THREE.FogExp2('#9ec5e6', 0.011);

const camera = new THREE.PerspectiveCamera(
  52,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;
container.appendChild(renderer.domElement);

// ==========================================
// 2. 燈光設置（歐洲午後暖陽）
// ==========================================
const hemiLight = new THREE.HemisphereLight(0xfff5e4, 0x6b7c85, 0.72);
hemiLight.position.set(0, 40, 0);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xffe7c2, 1.15);
dirLight.position.set(22, 36, 24);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
dirLight.shadow.camera.near = 5;
dirLight.shadow.camera.far = 95;
const d = 34;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
dirLight.shadow.bias = -0.0005;
scene.add(dirLight);

// ==========================================
// 3. 碰撞系統設定與建構小鎮場景
// ==========================================
const obstacles = [];
const TOWN_LIMIT = 27.5;
const PLAYER_RADIUS = 0.42;

function addObstacle(minX, maxX, minZ, maxZ) {
  obstacles.push({ minX, maxX, minZ, maxZ });
}

buildGroundAndTownBounds(scene, TOWN_LIMIT);
buildFountain(scene, addObstacle);
const bookshopDoorPivot = buildBookshop(scene, addObstacle);
buildOtherTownHouses(scene, addObstacle);
buildTownProps(scene, addObstacle);
const playerRig = createPlayer(scene);

// ==========================================
// 4. 書店門開關狀態與互動控制
// ==========================================
let isDoorOpen = false;
let doorAngle = 0;
const DOOR_CENTER = new THREE.Vector3(0, 0, -9.0);
const doorPromptEl = document.getElementById('door-prompt');
const locationBadgeEl = document.getElementById('location-badge');

function toggleDoor() {
  isDoorOpen = !isDoorOpen;
  updateDoorPromptText();
}

function updateDoorPromptText() {
  if (isDoorOpen) {
    doorPromptEl.innerHTML = '按 <span class="key-badge">E</span> 關上書店大門';
  } else {
    doorPromptEl.innerHTML = '按 <span class="key-badge">E</span> 打開書店大門';
  }
}

doorPromptEl.addEventListener('click', () => {
  if (doorPromptEl.classList.contains('visible')) {
    toggleDoor();
  }
});

// ==========================================
// 5. 檢查是否剛從書店平面小遊戲通關回來
// ==========================================
let isRunningOutOfShop = false;
let hasEnteredMiniGame = false;
let gameCooldownTimer = 0;

function showQuestCompleteBanner(finalScore) {
  const banner = document.createElement('div');
  banner.style.cssText = `
    position: fixed;
    top: 82px;
    left: 50%;
    transform: translateX(-50%);
    background: linear-gradient(135deg, rgba(44, 28, 16, 0.95), rgba(74, 46, 24, 0.95));
    border: 2px solid #f3c677;
    color: #fff8ea;
    padding: 16px 32px;
    border-radius: 16px;
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5);
    text-align: center;
    z-index: 30;
    animation: fadeInDown 0.4s ease;
  `;
  banner.innerHTML = `
    <div style="font-size: 20px; font-weight: 800; color: #ffd166; margin-bottom: 4px;">
      🎉 闖關完成！通過古典書店試煉
    </div>
    <div style="font-size: 16px; font-weight: 600;">
      最終得分：<span style="color: #7ae582; font-size: 20px;">${finalScore}</span> 分
    </div>
  `;
  document.body.appendChild(banner);
}

const questCompleted = sessionStorage.getItem('bookshopQuestCompleted') === 'true';
if (questCompleted) {
  const finalScore = sessionStorage.getItem('bookshopQuestScore') || '0';
  sessionStorage.removeItem('bookshopQuestCompleted');
  sessionStorage.removeItem('bookshopQuestScore');

  // 設定門為打開狀態，主角初始在書店內部門口，準備往外跑出
  isDoorOpen = true;
  doorAngle = -Math.PI * 0.58;
  bookshopDoorPivot.rotation.y = doorAngle;

  playerRig.mesh.position.set(0, 0, -10.8);
  playerRig.mesh.rotation.y = Math.PI; // 面向南方（門外）
  isRunningOutOfShop = true;
  gameCooldownTimer = 2.5; // 跑出來後短暫冷卻，避免立刻又觸發進入

  showQuestCompleteBanner(finalScore);
}

// ==========================================
// 6. 鍵盤輸入控制
// ==========================================
const keys = {
  w: false,
  a: false,
  s: false,
  d: false,
  ArrowUp: false,
  ArrowLeft: false,
  ArrowDown: false,
  ArrowRight: false,
};

window.addEventListener('keydown', (e) => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (k in keys) {
    keys[k] = true;
  }
  if (k === 'e' && !isRunningOutOfShop) {
    const dist = playerRig.mesh.position.distanceTo(DOOR_CENTER);
    if (dist < 3.4) {
      toggleDoor();
    }
  }
});

window.addEventListener('keyup', (e) => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (k in keys) {
    keys[k] = false;
  }
});

// ==========================================
// 7. 碰撞檢測函式
// ==========================================
function canMoveTo(nx, nz) {
  if (
    nx < -TOWN_LIMIT + PLAYER_RADIUS ||
    nx > TOWN_LIMIT - PLAYER_RADIUS ||
    nz < -TOWN_LIMIT + PLAYER_RADIUS ||
    nz > TOWN_LIMIT - PLAYER_RADIUS
  ) {
    return false;
  }

  for (let i = 0; i < obstacles.length; i++) {
    const box = obstacles[i];
    if (
      nx + PLAYER_RADIUS > box.minX &&
      nx - PLAYER_RADIUS < box.maxX &&
      nz + PLAYER_RADIUS > box.minZ &&
      nz - PLAYER_RADIUS < box.maxZ
    ) {
      return false;
    }
  }

  if (Math.abs(doorAngle) < 1.1) {
    if (
      nx + PLAYER_RADIUS > -1.05 &&
      nx - PLAYER_RADIUS < 1.05 &&
      nz + PLAYER_RADIUS > -9.25 &&
      nz - PLAYER_RADIUS < -8.75
    ) {
      return false;
    }
  }

  return true;
}

// ==========================================
// 8. 主動畫迴圈
// ==========================================
const clock = new THREE.Clock();
let walkCycle = 0;
let targetRotationY = playerRig.mesh.rotation.y;
const currentCameraPos = new THREE.Vector3(
  playerRig.mesh.position.x,
  6.5,
  playerRig.mesh.position.z + 8
);
const currentLookAt = new THREE.Vector3(
  playerRig.mesh.position.x,
  1.5,
  playerRig.mesh.position.z
);

function shortestAngleDiff(from, to) {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  return diff < -Math.PI ? diff + Math.PI * 2 : diff;
}

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);
  const pPos = playerRig.mesh.position;

  if (gameCooldownTimer > 0) {
    gameCooldownTimer -= dt;
  }

  let moveX = 0;
  let moveZ = 0;
  let speed = 5.4;

  // 若剛通關回來，自動執行「從書店門內跑出來」的動畫
  if (isRunningOutOfShop) {
    moveX = 0;
    moveZ = 1; // 往 +Z（門外廣場）跑
    speed = 6.2;

    if (pPos.z >= -6.2) {
      isRunningOutOfShop = false;
    }
  } else {
    if (keys.w || keys.ArrowUp) moveZ -= 1;
    if (keys.s || keys.ArrowDown) moveZ += 1;
    if (keys.a || keys.ArrowLeft) moveX -= 1;
    if (keys.d || keys.ArrowRight) moveX += 1;
  }

  const isMoving = moveX !== 0 || moveZ !== 0;

  if (isMoving) {
    const len = Math.hypot(moveX, moveZ);
    moveX /= len;
    moveZ /= len;

    const stepX = moveX * speed * dt;
    const stepZ = moveZ * speed * dt;

    if (canMoveTo(pPos.x + stepX, pPos.z)) {
      pPos.x += stepX;
    }
    if (canMoveTo(pPos.x, pPos.z + stepZ)) {
      pPos.z += stepZ;
    }

    targetRotationY = Math.atan2(-moveX, -moveZ);
    playerRig.mesh.rotation.y +=
      shortestAngleDiff(playerRig.mesh.rotation.y, targetRotationY) * 14 * dt;

    walkCycle += dt * (isRunningOutOfShop ? 15 : 11);
    const swing = Math.sin(walkCycle) * 0.72;
    playerRig.leftLegPivot.rotation.x = swing;
    playerRig.rightLegPivot.rotation.x = -swing;
    playerRig.leftArmPivot.rotation.x = -swing * 0.85;
    playerRig.rightArmPivot.rotation.x = swing * 0.85;
    playerRig.mesh.position.y = Math.abs(Math.sin(walkCycle)) * 0.08;
  } else {
    playerRig.leftLegPivot.rotation.x *= 0.82;
    playerRig.rightLegPivot.rotation.x *= 0.82;
    playerRig.leftArmPivot.rotation.x *= 0.82;
    playerRig.rightArmPivot.rotation.x *= 0.82;
    playerRig.mesh.position.y *= 0.82;
  }

  // 門扇平滑旋轉
  const targetDoorAngle = isDoorOpen ? -Math.PI * 0.58 : 0;
  doorAngle += (targetDoorAngle - doorAngle) * 7 * dt;
  bookshopDoorPivot.rotation.y = doorAngle;

  // 開門提示
  const distToDoor = pPos.distanceTo(DOOR_CENTER);
  if (distToDoor < 3.2 && !isRunningOutOfShop) {
    doorPromptEl.classList.add('visible');
    updateDoorPromptText();
  } else {
    doorPromptEl.classList.remove('visible');
  }

  // 判斷主角是否進入書店內部
  const isInsideBookshop =
    pPos.x > -5.9 && pPos.x < 5.9 && pPos.z > -18.9 && pPos.z < -9.3;

  if (isInsideBookshop) {
    locationBadgeEl.textContent = '📚 古典書店內部';

    // 主角踏入書店內部時，切換至 2D 平面問答小遊戲
    if (!isRunningOutOfShop && !hasEnteredMiniGame && gameCooldownTimer <= 0) {
      hasEnteredMiniGame = true;
      window.location.href = './bookshop-game/index.html';
    }
  } else {
    locationBadgeEl.textContent = '📍 歐洲小鎮街道';
  }

  // 攝影機跟隨
  const camOffsetZ = isInsideBookshop ? 4.8 : 7.6;
  const camOffsetY = isInsideBookshop ? 3.1 : 5.2;

  const desiredCamPos = new THREE.Vector3(
    pPos.x,
    pPos.y + camOffsetY,
    pPos.z + camOffsetZ
  );
  const desiredLookAt = new THREE.Vector3(
    pPos.x,
    pPos.y + 1.45,
    pPos.z - 1.2
  );

  currentCameraPos.lerp(desiredCamPos, 6.5 * dt);
  currentLookAt.lerp(desiredLookAt, 8.5 * dt);

  camera.position.copy(currentCameraPos);
  camera.lookAt(currentLookAt);

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();