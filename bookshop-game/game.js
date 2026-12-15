const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const scoreHud = document.getElementById('score-hud');
const actionHint = document.getElementById('action-hint');
const quizModal = document.getElementById('quiz-modal');
const keeperTitleEl = document.getElementById('keeper-title');
const questionTextEl = document.getElementById('question-text');
const optionsListEl = document.getElementById('options-list');
const quizFeedbackEl = document.getElementById('quiz-feedback');

// ==========================================
// 1. 遊戲狀態與角色設定
// ==========================================
const FLOOR_Y = 445;

const player = {
  x: 75, // 一開始生成在畫面左方
  y: FLOOR_Y,
  width: 38,
  height: 68,
  speed: 4.5,
  facing: 1, // 1 = 向右, -1 = 向左
  walkCycle: 0,
  isMoving: false,
};

let score = 0;
let isQuizOpen = false;
let activeKeeperIndex = -1;
let isExiting = false;

// 三位歐洲歷史關主與題目
const keepers = [
  {
    x: 270,
    name: '第一關關主・古典時代學者',
    robeColor: '#8f2d2d',
    hatColor: '#d4af37',
    solved: false,
    question: '建造著名的「帕德嫩神殿」並被譽為西方民主發源地的古希臘城邦是哪一座？',
    options: ['A. 斯巴達（Sparta）', 'B. 雅典（Athens）', 'C. 龐貝（Pompeii）'],
    answerIndex: 1,
  },
  {
    x: 510,
    name: '第二關關主・文藝復興畫師',
    robeColor: '#2d5a88',
    hatColor: '#4a2e1b',
    solved: false,
    question: '14 至 16 世紀歐洲「文藝復興（Renaissance）」最早發源於哪一個國家？',
    options: ['A. 義大利', 'B. 英國', 'C. 挪威'],
    answerIndex: 0,
  },
  {
    x: 740,
    name: '第三關關主・啟蒙時代館長',
    robeColor: '#3b6e4c',
    hatColor: '#2b2623',
    solved: false,
    question: '1789 年巴黎民眾攻佔「巴士底監獄」，象徵哪一場重大歐洲歷史事件的開端？',
    options: ['A. 工業革命', 'B. 百年戰爭', 'C. 法國大革命'],
    answerIndex: 2,
  },
];

// ==========================================
// 2. 鍵盤輸入控制（左右方向鍵移動 + 互動鍵）
// ==========================================
const keys = {
  ArrowLeft: false,
  ArrowRight: false,
};

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    keys[e.key] = true;
  }

  // 按空白鍵或 E 觸發與關主對話
  if ((e.key === ' ' || e.key.toLowerCase() === 'e') && !isQuizOpen) {
    const nearbyIdx = getNearbyUnsolvedKeeper();
    if (nearbyIdx !== -1) {
      openQuiz(nearbyIdx);
    }
  }
});

window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    keys[e.key] = false;
  }
});

// ==========================================
// 3. 問答系統邏輯
// ==========================================
function getNearbyUnsolvedKeeper() {
  for (let i = 0; i < keepers.length; i++) {
    if (!keepers[i].solved && Math.abs(player.x - keepers[i].x) < 58) {
      return i;
    }
  }
  return -1;
}

function updateHud() {
  const solvedCount = keepers.filter((k) => k.solved).length;
  scoreHud.textContent = `已通過關主：${solvedCount} / 3 ｜ 得分：${score}`;
}

function openQuiz(index) {
  isQuizOpen = true;
  keys.ArrowLeft = false;
  keys.ArrowRight = false;
  activeKeeperIndex = index;

  const keeper = keepers[index];
  keeperTitleEl.textContent = keeper.name;
  questionTextEl.textContent = keeper.question;
  quizFeedbackEl.textContent = '';
  optionsListEl.innerHTML = '';

  keeper.options.forEach((optText, optIdx) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = optText;
    btn.onclick = () => handleAnswer(optIdx, btn);
    optionsListEl.appendChild(btn);
  });

  quizModal.style.display = 'flex';
}

function handleAnswer(selectedIndex, clickedBtn) {
  const keeper = keepers[activeKeeperIndex];
  const allBtns = optionsListEl.querySelectorAll('.option-btn');

  if (selectedIndex === keeper.answerIndex) {
    // 答對加 100 分並標記通過
    allBtns.forEach((b) => (b.disabled = true));
    clickedBtn.classList.add('correct');
    keeper.solved = true;
    score += 100;
    updateHud();
    quizFeedbackEl.style.color = '#2f6f3e';
    quizFeedbackEl.textContent = '答對了！獲得 100 分，請繼續向右前進！';

    setTimeout(() => {
      quizModal.style.display = 'none';
      isQuizOpen = false;
    }, 950);
  } else {
    // 答錯扣 20 分（最低 0 分），可重新選擇直到答對
    clickedBtn.classList.add('wrong');
    clickedBtn.disabled = true;
    score = Math.max(0, score - 20);
    updateHud();
    quizFeedbackEl.style.color = '#a83228';
    quizFeedbackEl.textContent = '答案不對喔（-20 分），請再試一次！';
  }
}

// ==========================================
// 4. 場景與角色繪製
// ==========================================
function drawBackground() {
  // 書店暖色木牆背景
  ctx.fillStyle = '#3b2618';
  ctx.fillRect(0, 0, canvas.width, FLOOR_Y);

  // 背景大型古典書櫃裝飾
  const shelfXs = [60, 220, 380, 540, 700];
  const bookColors = ['#a83838', '#33658a', '#d99b26', '#4c7a47', '#7b4b94'];

  shelfXs.forEach((sx, idx) => {
    ctx.fillStyle = '#26170e';
    ctx.fillRect(sx, 85, 120, FLOOR_Y - 85);
    ctx.strokeStyle = '#634128';
    ctx.lineWidth = 4;
    ctx.strokeRect(sx, 85, 120, FLOOR_Y - 85);

    // 畫書本層架
    for (let row = 0; row < 4; row++) {
      const sy = 155 + row * 72;
      ctx.fillStyle = '#52341f';
      ctx.fillRect(sx + 4, sy, 112, 8);

      for (let b = 0; b < 6; b++) {
        ctx.fillStyle = bookColors[(idx + row + b) % bookColors.length];
        ctx.fillRect(sx + 10 + b * 17, sy - 42, 13, 42);
      }
    }
  });

  // 吊燈暖光
  [240, 480, 720].forEach((lx) => {
    const grad = ctx.createRadialGradient(lx, 75, 10, lx, 160, 170);
    grad.addColorStop(0, 'rgba(255, 210, 120, 0.35)');
    grad.addColorStop(1, 'rgba(255, 210, 120, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(lx - 170, 0, 340, 350);

    ctx.fillStyle = '#e5b365';
    ctx.beginPath();
    ctx.arc(lx, 65, 12, 0, Math.PI * 2);
    ctx.fill();
  });

  // 地板
  ctx.fillStyle = '#6e472b';
  ctx.fillRect(0, FLOOR_Y, canvas.width, canvas.height - FLOOR_Y);
  ctx.fillStyle = '#8c5d3c';
  ctx.fillRect(0, FLOOR_Y, canvas.width, 6);

  // 最右邊出口大門（通往 3D 小鎮）
  const allSolved = keepers.every((k) => k.solved);
  const doorX = 875;
  const doorY = FLOOR_Y - 145;
  const doorW = 68;
  const doorH = 145;

  ctx.fillStyle = allSolved ? '#3f7d4c' : '#4a3222';
  ctx.fillRect(doorX, doorY, doorW, doorH);
  ctx.strokeStyle = allSolved ? '#9be0a8' : '#8a6240';
  ctx.lineWidth = 4;
  ctx.strokeRect(doorX, doorY, doorW, doorH);

  // 出口指示牌
  ctx.fillStyle = allSolved ? '#e6ffea' : '#d4c2ae';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(allSolved ? 'EXIT 出口' : '已上鎖', doorX + doorW / 2, doorY - 10);
}

function drawKeeper(keeper) {
  const kx = keeper.x;
  const ky = FLOOR_Y;

  // 身體長袍
  ctx.fillStyle = keeper.robeColor;
  ctx.beginPath();
  ctx.moveTo(kx - 18, ky);
  ctx.lineTo(kx - 13, ky - 46);
  ctx.lineTo(kx + 13, ky - 46);
  ctx.lineTo(kx + 18, ky);
  ctx.closePath();
  ctx.fill();

  // 頭部
  ctx.fillStyle = '#f5cbb0';
  ctx.beginPath();
  ctx.arc(kx, ky - 58, 13, 0, Math.PI * 2);
  ctx.fill();

  // 學者帽
  ctx.fillStyle = keeper.hatColor;
  ctx.fillRect(kx - 16, ky - 72, 32, 5);
  ctx.fillRect(kx - 10, ky - 82, 20, 10);

  // 頭頂狀態標記（！表示待答題，✓ 表示已通過）
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  if (keeper.solved) {
    ctx.fillStyle = '#7ae582';
    ctx.fillText('✔', kx, ky - 92);
  } else {
    ctx.fillStyle = '#ffd166';
    ctx.fillText('！', kx, ky - 92);
  }
}

function drawPlayer() {
  const px = player.x;
  const py = player.y;
  const swing = player.isMoving ? Math.sin(player.walkCycle) * 7 : 0;

  // 雙腳擺動
  ctx.strokeStyle = '#241710';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(px - 5, py - 22);
  ctx.lineTo(px - 5 + swing, py);
  ctx.moveTo(px + 5, py - 22);
  ctx.lineTo(px + 5 - swing, py);
  ctx.stroke();

  // 深藍大衣（與 3D 主角一致）
  ctx.fillStyle = '#2b547e';
  ctx.fillRect(px - 14, py - 50, 28, 30);

  // 紅圍巾
  ctx.fillStyle = '#b83b3b';
  ctx.fillRect(px - 15, py - 53, 30, 6);

  // 頭部
  ctx.fillStyle = '#f5cbb0';
  ctx.beginPath();
  ctx.arc(px, py - 64, 12, 0, Math.PI * 2);
  ctx.fill();

  // 眼睛（朝向移動方向）
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(px + player.facing * 4, py - 66, 3, 4);

  // 旅人帽
  ctx.fillStyle = '#5c3822';
  ctx.fillRect(px - 16, py - 76, 32, 4);
  ctx.fillRect(px - 10, py - 85, 20, 9);

  // 手臂擺動
  ctx.strokeStyle = '#3d6ea1';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(px, py - 46);
  ctx.lineTo(px - swing * 0.9, py - 26);
  ctx.stroke();
}

// ==========================================
// 5. 主遊戲迴圈
// ==========================================
function update() {
  if (isQuizOpen || isExiting) return;

  player.isMoving = false;

  if (keys.ArrowLeft) {
    player.x -= player.speed;
    player.facing = -1;
    player.isMoving = true;
  }
  if (keys.ArrowRight) {
    player.x += player.speed;
    player.facing = 1;
    player.isMoving = true;
  }

  // 限制不超出左側牆壁
  if (player.x < 35) player.x = 35;

  if (player.isMoving) {
    player.walkCycle += 0.25;
  } else {
    player.walkCycle = 0;
  }

  // 檢查是否靠近未答題的關主
  const nearbyIdx = getNearbyUnsolvedKeeper();
  const allSolved = keepers.every((k) => k.solved);

  if (nearbyIdx !== -1) {
    actionHint.style.display = 'block';
    actionHint.textContent = `按 空白鍵 或 E 回答「${keepers[nearbyIdx].name}」的題目`;
  } else if (player.x > 840 && !allSolved) {
    actionHint.style.display = 'block';
    actionHint.textContent = '必須先答完三位關主的題目，才能打開出口回到小鎮！';
  } else {
    actionHint.style.display = 'none';
  }

  // 檢查是否到達最右邊出口且三位關主都已通過
  if (player.x >= 895) {
    if (allSolved) {
      isExiting = true;
      // 記錄通關狀態與最終得分，供 3D 小鎮讀取
      sessionStorage.setItem('bookshopQuestCompleted', 'true');
      sessionStorage.setItem('bookshopQuestScore', String(score));
      // 跳轉回 3D 小鎮主頁
      window.location.href = '../index.html';
    } else {
      player.x = 895;
    }
  }
}

function loop() {
  update();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground();
  keepers.forEach(drawKeeper);
  drawPlayer();
  requestAnimationFrame(loop);
}

updateHud();
loop();