// ==========================================
// 1. 程序化材質生成工具 (Canvas Textures)
// ==========================================
function createCobblestoneTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#5e5852';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 16;
  const cols = 16;
  const w = 512 / cols;
  const h = 512 / rows;

  const stoneColors = ['#7c746c', '#8a8178', '#6e6760', '#968c82', '#756d65'];

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (w * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * w + offset + 2;
      const y = r * h + 2;
      ctx.fillStyle = stoneColors[(r * 7 + c * 13 + 100) % stoneColors.length];
      ctx.beginPath();
      ctx.roundRect(x, y, w - 4, h - 4, 6);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 18);
  return tex;
}

function createBookshopSignTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // 深色木頭底板
  ctx.fillStyle = '#2d1b11';
  ctx.fillRect(0, 0, 512, 256);

  // 金色雙層外框
  ctx.strokeStyle = '#e5b365';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 484, 228);
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, 460, 204);

  // 繪製打開的書本圖示
  ctx.fillStyle = '#f7ebd2';
  ctx.beginPath();
  ctx.moveTo(256, 55);
  ctx.quadraticCurveTo(215, 42, 180, 58);
  ctx.lineTo(180, 108);
  ctx.quadraticCurveTo(215, 95, 256, 112);
  ctx.quadraticCurveTo(297, 95, 332, 108);
  ctx.lineTo(332, 58);
  ctx.quadraticCurveTo(297, 42, 256, 55);
  ctx.fill();

  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(256, 55);
  ctx.lineTo(256, 112);
  ctx.stroke();

  // 文字：BOOKSHOP
  ctx.fillStyle = '#f5c76e';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BOOKSHOP', 256, 162);

  // 副標題：EST. 1884
  ctx.fillStyle = '#d9c3a3';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('— ANTIQUARIAN & BOOKS —', 256, 206);

  return new THREE.CanvasTexture(canvas);
}

function createHalfTimberWallTexture(baseColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);

  // 木條框架
  ctx.fillStyle = '#4a3222';
  ctx.fillRect(0, 0, 256, 16);
  ctx.fillRect(0, 240, 256, 16);
  ctx.fillRect(0, 0, 16, 256);
  ctx.fillRect(240, 0, 16, 256);
  ctx.fillRect(120, 0, 16, 256);
  ctx.fillRect(0, 120, 256, 16);

  // 斜撐木條
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#4a3222';
  ctx.beginPath();
  ctx.moveTo(16, 120);
  ctx.lineTo(120, 16);
  ctx.moveTo(240, 120);
  ctx.lineTo(136, 16);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// ==========================================
// 2. 建立地面、圍牆與中央噴泉廣場
// ==========================================
function buildGroundAndTownBounds(scene, TOWN_LIMIT) {
  // 石板路面
  const groundGeo = new THREE.PlaneGeometry(76, 76);
  const groundMat = new THREE.MeshStandardMaterial({
    map: createCobblestoneTexture(),
    roughness: 0.85,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // 廣場中央圓形石紋裝飾
  const plazaRingGeo = new THREE.RingGeometry(4.2, 5.2, 48);
  const plazaRingMat = new THREE.MeshStandardMaterial({
    color: '#b8afa6',
    roughness: 0.7,
    side: THREE.DoubleSide,
  });
  const plazaRing = new THREE.Mesh(plazaRingGeo, plazaRingMat);
  plazaRing.rotation.x = -Math.PI / 2;
  plazaRing.position.y = 0.02;
  plazaRing.receiveShadow = true;
  scene.add(plazaRing);

  // 歐式石砌矮牆圍繞小鎮邊界
  const wallMat = new THREE.MeshStandardMaterial({ color: '#8c837a', roughness: 0.85 });
  const pillarMat = new THREE.MeshStandardMaterial({ color: '#6e665f', roughness: 0.8 });
  const bound = TOWN_LIMIT + 1.2;

  const northWall = new THREE.Mesh(new THREE.BoxGeometry(bound * 2, 1.4, 0.8), wallMat);
  northWall.position.set(0, 0.7, -bound);
  northWall.castShadow = true;
  northWall.receiveShadow = true;
  scene.add(northWall);

  const southWall = new THREE.Mesh(new THREE.BoxGeometry(bound * 2, 1.4, 0.8), wallMat);
  southWall.position.set(0, 0.7, bound);
  southWall.castShadow = true;
  southWall.receiveShadow = true;
  scene.add(southWall);

  const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, bound * 2), wallMat);
  westWall.position.set(-bound, 0.7, 0);
  westWall.castShadow = true;
  westWall.receiveShadow = true;
  scene.add(westWall);

  const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, bound * 2), wallMat);
  eastWall.position.set(bound, 0.7, 0);
  eastWall.castShadow = true;
  eastWall.receiveShadow = true;
  scene.add(eastWall);

  // 圍牆石柱與花盆裝飾
  for (let i = -bound; i <= bound; i += 6.5) {
    [
      [i, -bound],
      [i, bound],
      [-bound, i],
      [bound, i],
    ].forEach(([px, pz]) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.8, 1.2), pillarMat);
      pillar.position.set(px, 0.9, pz);
      pillar.castShadow = true;
      scene.add(pillar);
    });
  }
}

function buildFountain(scene, addObstacle) {
  const fountainGroup = new THREE.Group();
  fountainGroup.position.set(0, 0, 4);

  const stoneMat = new THREE.MeshStandardMaterial({ color: '#a39b93', roughness: 0.7 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: '#4fa4c4',
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.85,
  });

  // 水池底座
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.7, 24), stoneMat);
  basin.position.y = 0.35;
  basin.castShadow = true;
  basin.receiveShadow = true;
  fountainGroup.add(basin);

  // 水面
  const water = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.62, 24), waterMat);
  water.position.y = 0.36;
  fountainGroup.add(water);

  // 中央石柱與上層水盤
  const centerPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.55, 1.8, 16), stoneMat);
  centerPillar.position.y = 1.1;
  centerPillar.castShadow = true;
  fountainGroup.add(centerPillar);

  const topBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.5, 0.35, 20), stoneMat);
  topBowl.position.y = 1.9;
  topBowl.castShadow = true;
  fountainGroup.add(topBowl);

  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.7, 12), stoneMat);
  spire.position.y = 2.4;
  fountainGroup.add(spire);

  scene.add(fountainGroup);
  addObstacle(-2.7, 2.7, 1.3, 6.7);
}

// ==========================================
// 3. 建立歐洲風格書店（可開門並走入內部）
// ==========================================
function buildBookshop(scene, addObstacle) {
  const shop = new THREE.Group();
  // 書店中心位於 (0, 0, -14)，寬 12 (x: -6 ~ 6)，深 10 (z: -19 ~ -9)
  const cx = 0;
  const cz = -14;
  const width = 12;
  const depth = 10;
  const wallHeight = 4.6;
  const wallThick = 0.45;

  const brickMat = new THREE.MeshStandardMaterial({ color: '#c87d55', roughness: 0.8 });
  const timberMat = new THREE.MeshStandardMaterial({
    map: createHalfTimberWallTexture('#f2e4cf'),
    roughness: 0.75,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.65 });
  const roofMat = new THREE.MeshStandardMaterial({ color: '#7a3326', roughness: 0.75 });
  const floorMat = new THREE.MeshStandardMaterial({ color: '#6e472b', roughness: 0.7 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#ffe8b3',
    emissive: '#ffaa33',
    emissiveIntensity: 0.35,
    roughness: 0.2,
    transparent: true,
    opacity: 0.75,
  });

  // 1. 室內木地板
  const floor = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, 0.12, depth - 0.2), floorMat);
  floor.position.set(cx, 0.06, cz);
  floor.receiveShadow = true;
  shop.add(floor);

  // 室內酒紅色地毯
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.03, 5.2),
    new THREE.MeshStandardMaterial({ color: '#7c2529', roughness: 0.9 })
  );
  rug.position.set(cx, 0.13, cz + 0.5);
  rug.receiveShadow = true;
  shop.add(rug);

  // 2. 後牆 (z = -19)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(width, wallHeight, wallThick), brickMat);
  backWall.position.set(cx, wallHeight / 2, cz - depth / 2);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  shop.add(backWall);
  addObstacle(-6.2, 6.2, -19.3, -18.7);

  // 3. 左牆 (x = -6)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallHeight, depth), brickMat);
  leftWall.position.set(cx - width / 2, wallHeight / 2, cz);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  shop.add(leftWall);
  addObstacle(-6.3, -5.7, -19.2, -8.8);

  // 4. 右牆 (x = +6)
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallHeight, depth), brickMat);
  rightWall.position.set(cx + width / 2, wallHeight / 2, cz);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  shop.add(rightWall);
  addObstacle(5.7, 6.3, -19.2, -8.8);

  // 5. 前牆 (z = -9)，中間留出寬 2.2 的門口 (x: -1.1 ~ +1.1, y: 0 ~ 2.9)
  const frontZ = cz + depth / 2; // -9
  const sideFrontWidth = (width - 2.2) / 2; // 4.9

  // 前左牆
  const frontLeftWall = new THREE.Mesh(new THREE.BoxGeometry(sideFrontWidth, wallHeight, wallThick), brickMat);
  frontLeftWall.position.set(cx - 1.1 - sideFrontWidth / 2, wallHeight / 2, frontZ);
  frontLeftWall.castShadow = true;
  frontLeftWall.receiveShadow = true;
  shop.add(frontLeftWall);
  addObstacle(-6.2, -1.05, -9.3, -8.7);

  // 前右牆
  const frontRightWall = new THREE.Mesh(new THREE.BoxGeometry(sideFrontWidth, wallHeight, wallThick), brickMat);
  frontRightWall.position.set(cx + 1.1 + sideFrontWidth / 2, wallHeight / 2, frontZ);
  frontRightWall.castShadow = true;
  frontRightWall.receiveShadow = true;
  shop.add(frontRightWall);
  addObstacle(1.05, 6.2, -9.3, -8.7);

  // 門楣上方牆面
  const doorHeaderWall = new THREE.Mesh(new THREE.BoxGeometry(2.2, wallHeight - 2.9, wallThick), brickMat);
  doorHeaderWall.position.set(cx, 2.9 + (wallHeight - 2.9) / 2, frontZ);
  doorHeaderWall.castShadow = true;
  shop.add(doorHeaderWall);

  // 門框裝飾
  const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.95, 0.56), darkWoodMat);
  frameLeft.position.set(-1.1, 1.475, frontZ);
  shop.add(frameLeft);

  const frameRight = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.95, 0.56), darkWoodMat);
  frameRight.position.set(1.1, 1.475, frontZ);
  shop.add(frameRight);

  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.18, 0.56), darkWoodMat);
  frameTop.position.set(0, 2.95, frontZ);
  shop.add(frameTop);

  // 6. 可旋轉的書店大門 (樞紐在左側 x = -1.02, z = -9)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-1.02, 0, frontZ);

  const doorWidth = 2.04;
  const doorHeight = 2.86;
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(doorWidth, doorHeight, 0.14), darkWoodMat);
  doorPanel.position.set(doorWidth / 2, doorHeight / 2, 0);
  doorPanel.castShadow = true;
  doorPanel.receiveShadow = true;
  doorPivot.add(doorPanel);

  // 門上的玻璃窗格
  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.4, 0.16), glassMat);
  doorGlass.position.set(doorWidth / 2, 1.85, 0);
  doorPivot.add(doorGlass);

  // 黃銅門把
  const knobMat = new THREE.MeshStandardMaterial({ color: '#f2c14e', metalness: 0.8, roughness: 0.2 });
  const knobOut = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), knobMat);
  knobOut.position.set(doorWidth - 0.22, 1.25, 0.12);
  doorPivot.add(knobOut);

  const knobIn = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), knobMat);
  knobIn.position.set(doorWidth - 0.22, 1.25, -0.12);
  doorPivot.add(knobIn);

  shop.add(doorPivot);

  // 7. 書店櫥窗（左右兩側大展示窗 + 窗台書籍）
  [-3.5, 3.5].forEach((wx) => {
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.1, 0.52), darkWoodMat);
    winFrame.position.set(wx, 1.75, frontZ);
    shop.add(winFrame);

    const winPane = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.8, 0.55), glassMat);
    winPane.position.set(wx, 1.75, frontZ);
    shop.add(winPane);

    // 櫥窗外花台
    const sill = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.18, 0.4), darkWoodMat);
    sill.position.set(wx, 0.68, frontZ + 0.32);
    shop.add(sill);

    // 櫥窗內展示書本
    const bookColors = ['#a83232', '#2b5b84', '#3d7a47', '#c98a2c'];
    for (let b = 0; b < 5; b++) {
      const displayBook = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.36, 0.18),
        new THREE.MeshStandardMaterial({ color: bookColors[b % bookColors.length] })
      );
      displayBook.position.set(wx - 0.8 + b * 0.4, 1.05, frontZ + 0.15);
      displayBook.rotation.y = (b % 2 === 0 ? 1 : -1) * 0.2;
      shop.add(displayBook);
    }
  });

  // 8. 歐式二樓半木結構閣樓與斜屋頂
  const secondFloor = new THREE.Mesh(new THREE.BoxGeometry(width + 0.4, 2.6, depth + 0.4), timberMat);
  secondFloor.position.set(cx, wallHeight + 1.3, cz);
  secondFloor.castShadow = true;
  shop.add(secondFloor);

  // 二樓小窗戶
  [-3.6, 0, 3.6].forEach((wx) => {
    const upWin = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.4, 0.2), darkWoodMat);
    upWin.position.set(wx, wallHeight + 1.3, frontZ + 0.22);
    shop.add(upWin);

    const upGlass = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.24), glassMat);
    upGlass.position.set(wx, wallHeight + 1.3, frontZ + 0.22);
    shop.add(upGlass);
  });

  // 三角斜屋頂 (Prism)
  const roofShape = new THREE.Shape();
  const rw = (width + 1.4) / 2;
  const rh = 3.2;
  roofShape.moveTo(-rw, 0);
  roofShape.lineTo(rw, 0);
  roofShape.lineTo(0, rh);
  roofShape.closePath();

  const extrudeSettings = { depth: depth + 1.4, bevelEnabled: false };
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, extrudeSettings);
  const roofMesh = new THREE.Mesh(roofGeo, roofMat);
  roofMesh.position.set(cx, wallHeight + 2.6, cz - (depth + 1.4) / 2);
  roofMesh.castShadow = true;
  shop.add(roofMesh);

  // 9. 顯眼的「BOOKSHOP」懸掛招牌與門楣大招牌
  const signTex = createBookshopSignTexture();
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 });

  // 門上方橫幅大招牌
  const mainSignBoard = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.4, 0.2), darkWoodMat);
  mainSignBoard.position.set(0, 3.85, frontZ + 0.35);
  mainSignBoard.castShadow = true;
  shop.add(mainSignBoard);

  const mainSignFace = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.25), signMat);
  mainSignFace.position.set(0, 3.85, frontZ + 0.46);
  shop.add(mainSignFace);

  // 右側垂直街邊鍛鐵懸掛招牌（從遠處街道也能一眼認出書店）
  const bracketBar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.12), darkWoodMat);
  bracketBar.position.set(2.4, 3.7, frontZ + 0.6);
  shop.add(bracketBar);

  const hangingSign = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.95, 0.12), signMat);
  hangingSign.position.set(2.7, 3.1, frontZ + 0.6);
  hangingSign.castShadow = true;
  shop.add(hangingSign);

  // 門口戶外小書架攤位（增加書店辨識度）
  const outdoorStand = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 0.65), darkWoodMat);
  outdoorStand.position.set(-2.3, 0.45, frontZ + 0.65);
  outdoorStand.castShadow = true;
  shop.add(outdoorStand);
  addObstacle(-3.15, -1.45, -8.75, -7.95);

  const standBookColors = ['#c94a4a', '#3b73a8', '#e0a93b', '#4d8c57', '#8c5299'];
  for (let i = 0; i < 6; i++) {
    const bMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.32, 0.24),
      new THREE.MeshStandardMaterial({ color: standBookColors[i % standBookColors.length] })
    );
    bMesh.position.set(-2.85 + i * 0.22, 1.05, frontZ + 0.65);
    bMesh.rotation.x = -0.25;
    shop.add(bMesh);
  }

  // 10. 書店內部裝潢（書架、結帳櫃檯、閱讀桌椅、暖色吊燈）
  buildBookshopInterior(shop, cx, cz, darkWoodMat, addObstacle);

  scene.add(shop);
  return doorPivot;
}

function buildBookshopInterior(shop, cx, cz, woodMat, addObstacle) {
  const bookPalette = ['#9e2a2b', '#335c67', '#e09f3e', '#540b0e', '#2a6f97', '#4f772d', '#6d597a'];

  function createBookshelf(x, z, rotY) {
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(x, 0, z);
    shelfGroup.rotation.y = rotY;

    // 書架主體 (寬 2.4, 高 3.2, 深 0.6)
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.2, 0.55), woodMat);
    frame.position.y = 1.6;
    frame.castShadow = true;
    frame.receiveShadow = true;
    shelfGroup.add(frame);

    // 4層書本
    for (let row = 0; row < 4; row++) {
      const yPos = 0.55 + row * 0.72;
      for (let col = 0; col < 10; col++) {
        const bh = 0.42 + ((row + col) % 3) * 0.06;
        const book = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, bh, 0.36),
          new THREE.MeshStandardMaterial({
            color: bookPalette[(row * 5 + col * 3) % bookPalette.length],
            roughness: 0.7,
          })
        );
        book.position.set(-0.95 + col * 0.21, yPos, 0.14);
        shelfGroup.add(book);
      }
    }
    shop.add(shelfGroup);
  }

  // 左牆書架 (x = -5.4)
  createBookshelf(-5.4, -12.0, Math.PI / 2);
  createBookshelf(-5.4, -15.5, Math.PI / 2);
  addObstacle(-5.8, -5.0, -17.0, -10.5);

  // 右牆書架 (x = +5.4)
  createBookshelf(5.4, -12.0, -Math.PI / 2);
  createBookshelf(5.4, -15.5, -Math.PI / 2);
  addObstacle(5.0, 5.8, -17.0, -10.5);

  // 後牆書架與結帳櫃檯 (z = -18.3)
  createBookshelf(-3.2, -18.3, 0);
  createBookshelf(3.2, -18.3, 0);
  addObstacle(-4.6, 4.6, -18.8, -17.8);

  // 結帳櫃檯 (位於後方偏右)
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.05, 0.9), woodMat);
  counter.position.set(2.4, 0.525, -16.4);
  counter.castShadow = true;
  counter.receiveShadow = true;
  shop.add(counter);
  addObstacle(1.0, 3.8, -17.0, -15.8);

  // 櫃檯上的檯燈與一疊書
  const lampBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.16, 0.35, 12),
    new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 0.7 })
  );
  lampBase.position.set(1.6, 1.22, -16.4);
  shop.add(lampBase);

  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.26, 0.25, 16),
    new THREE.MeshStandardMaterial({ color: '#2d6a4f', emissive: '#1b4332', emissiveIntensity: 0.4 })
  );
  lampShade.position.set(1.6, 1.45, -16.4);
  shop.add(lampShade);

  // 中央偏左閱讀圓桌
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.1, 24), woodMat);
  tableTop.position.set(-2.2, 0.82, -13.8);
  tableTop.castShadow = true;
  shop.add(tableTop);

  const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.25, 0.8, 16), woodMat);
  tableLeg.position.set(-2.2, 0.4, -13.8);
  shop.add(tableLeg);
  addObstacle(-3.2, -1.2, -14.8, -12.8);

  // 桌上的書本
  const tableBook = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.08, 0.35),
    new THREE.MeshStandardMaterial({ color: '#f4e8c1' })
  );
  tableBook.position.set(-2.1, 0.91, -13.7);
  tableBook.rotation.y = 0.4;
  shop.add(tableBook);

  // 書店內部暖黃色點光源
  const interiorLight = new THREE.PointLight(0xffb85c, 1.35, 16);
  interiorLight.position.set(cx, 3.6, cz);
  shop.add(interiorLight);
}

// ==========================================
// 4. 建立小鎮其他歐洲建築、路燈、長椅與樹木
// ==========================================
function buildOtherTownHouses(scene, addObstacle) {
  const houseConfigs = [
    { x: -16, z: -12, w: 8, d: 8, h: 4.5, wall: '#e8d5b7', roof: '#8f3d2e', rotY: 0.15 },
    { x: 16, z: -12, w: 8.5, d: 7.5, h: 4.8, wall: '#d9c2a3', roof: '#594236', rotY: -0.15 },
    { x: -17, z: 4, w: 7.5, d: 9, h: 4.4, wall: '#f0dfca', roof: '#9e4733', rotY: 0 },
    { x: 17, z: 5, w: 8, d: 8.5, h: 4.6, wall: '#e3cbb0', roof: '#7a3326', rotY: 0 },
    { x: -12, z: 18, w: 9, d: 7, h: 4.2, wall: '#ebd9c1', roof: '#6b4c3b', rotY: 0 },
    { x: 12, z: 18, w: 9, d: 7, h: 4.4, wall: '#dfc7a7', roof: '#8c3b2b', rotY: 0 },
  ];

  houseConfigs.forEach((cfg) => {
    const house = new THREE.Group();
    house.position.set(cfg.x, 0, cfg.z);
    house.rotation.y = cfg.rotY;

    const wallMat = new THREE.MeshStandardMaterial({
      map: createHalfTimberWallTexture(cfg.wall),
      roughness: 0.8,
    });
    const roofMat = new THREE.MeshStandardMaterial({ color: cfg.roof, roughness: 0.75 });
    const woodMat = new THREE.MeshStandardMaterial({ color: '#422918', roughness: 0.7 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(cfg.w, cfg.h, cfg.d), wallMat);
    body.position.y = cfg.h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    house.add(body);

    // 屋頂
    const roofShape = new THREE.Shape();
    const rw = (cfg.w + 1.0) / 2;
    const rh = 2.6;
    roofShape.moveTo(-rw, 0);
    roofShape.lineTo(rw, 0);
    roofShape.lineTo(0, rh);
    roofShape.closePath();

    const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: cfg.d + 1.0, bevelEnabled: false });
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(0, cfg.h, -(cfg.d + 1.0) / 2);
    roof.castShadow = true;
    house.add(roof);

    // 門與窗戶裝飾
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.2, 0.15), woodMat);
    door.position.set(0, 1.1, cfg.d / 2 + 0.05);
    house.add(door);

    const winMat = new THREE.MeshStandardMaterial({
      color: '#ffe3a3',
      emissive: '#ff9922',
      emissiveIntensity: 0.25,
    });
    [-cfg.w * 0.28, cfg.w * 0.28].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.2, 0.15), winMat);
      win.position.set(wx, 2.5, cfg.d / 2 + 0.05);
      house.add(win);
    });

    scene.add(house);

    // 碰撞箱（依旋轉略微加大邊界以防穿牆）
    const pad = cfg.rotY !== 0 ? 0.5 : 0.15;
    addObstacle(
      cfg.x - cfg.w / 2 - pad,
      cfg.x + cfg.w / 2 + pad,
      cfg.z - cfg.d / 2 - pad,
      cfg.z + cfg.d / 2 + pad
    );
  });
}

function buildTownProps(scene, addObstacle) {
  const ironMat = new THREE.MeshStandardMaterial({ color: '#24272b', metalness: 0.7, roughness: 0.4 });
  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff1c2',
    emissive: '#ffae34',
    emissiveIntensity: 0.9,
  });

  // 歐式復古路燈
  const lampCoords = [
    [-6.5, -5.5],
    [6.5, -5.5],
    [-7.5, 9.5],
    [7.5, 9.5],
  ];

  lampCoords.forEach(([lx, lz]) => {
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0, lz);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.5, 12), ironMat);
    base.position.y = 0.25;
    lamp.add(base);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 3.4, 12), ironMat);
    pole.position.y = 1.9;
    pole.castShadow = true;
    lamp.add(pole);

    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.18, 0.55, 6), lampGlowMat);
    lantern.position.y = 3.7;
    lamp.add(lantern);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.28, 6), ironMat);
    cap.position.y = 4.1;
    lamp.add(cap);

    scene.add(lamp);
    addObstacle(lx - 0.35, lx + 0.35, lz - 0.35, lz + 0.35);
  });

  // 廣場木長椅
  const woodMat = new THREE.MeshStandardMaterial({ color: '#7a4b2a', roughness: 0.7 });
  [
    [-5.8, 4.0, Math.PI / 2],
    [5.8, 4.0, -Math.PI / 2],
  ].forEach(([bx, bz, rot]) => {
    const bench = new THREE.Group();
    bench.position.set(bx, 0, bz);
    bench.rotation.y = rot;

    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.1, 0.65), woodMat);
    seat.position.y = 0.48;
    seat.castShadow = true;
    bench.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.55, 0.1), woodMat);
    back.position.set(0, 0.78, -0.28);
    back.castShadow = true;
    bench.add(back);

    [-0.8, 0.8].forEach((legX) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.48, 0.6), ironMat);
      leg.position.set(legX, 0.24, 0);
      bench.add(leg);
    });

    scene.add(bench);
    addObstacle(bx - 0.55, bx + 0.55, bz - 1.05, bz + 1.05);
  });

  // 歐式修剪圓樹
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#5c3c24', roughness: 0.9 });
  const leavesMat = new THREE.MeshStandardMaterial({ color: '#487a3d', roughness: 0.8 });

  [
    [-10, -4],
    [10, -4],
    [-10, 12],
    [10, 12],
  ].forEach(([tx, tz]) => {
    const tree = new THREE.Group();
    tree.position.set(tx, 0, tz);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 1.8, 12), trunkMat);
    trunk.position.y = 0.9;
    trunk.castShadow = true;
    tree.add(trunk);

    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35, 1), leavesMat);
    crown.position.y = 2.5;
    crown.castShadow = true;
    tree.add(crown);

    scene.add(tree);
    addObstacle(tx - 0.5, tx + 0.5, tz - 0.5, tz + 0.5);
  });
}

// ==========================================
// 5. 建立主角（含獨立四肢關節以便行走擺動）
// ==========================================
function createPlayer(scene) {
  const player = new THREE.Group();
  player.position.set(0, 0, 11); // 初始站在廣場南側面向北方書店

  const skinMat = new THREE.MeshStandardMaterial({ color: '#f5cbb0', roughness: 0.6 });
  const coatMat = new THREE.MeshStandardMaterial({ color: '#2b547e', roughness: 0.7 }); // 歐風深藍大衣
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#3b322c', roughness: 0.8 });
  const bootMat = new THREE.MeshStandardMaterial({ color: '#241710', roughness: 0.6 });
  const hatMat = new THREE.MeshStandardMaterial({ color: '#5c3822', roughness: 0.75 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: '#b83b3b', roughness: 0.8 });

  // 軀幹（大衣）
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.85, 0.36), coatMat);
  torso.position.y = 1.15;
  torso.castShadow = true;
  player.add(torso);

  // 紅圍巾
  const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.16, 0.42), scarfMat);
  scarf.position.y = 1.56;
  scarf.castShadow = true;
  player.add(scarf);

  // 頭部
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), skinMat);
  head.position.y = 1.88;
  head.castShadow = true;
  player.add(head);

  // 眼睛（讓角色正面方向更明顯）
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#1a1a1a' });
  const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.04), eyeMat);
  leftEye.position.set(-0.11, 1.9, -0.24);
  player.add(leftEye);

  const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.04), eyeMat);
  rightEye.position.set(0.11, 1.9, -0.24);
  player.add(rightEye);

  // 歐式紳士/旅人帽
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 20), hatMat);
  hatBrim.position.y = 2.13;
  hatBrim.castShadow = true;
  player.add(hatBrim);

  const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 0.28, 20), hatMat);
  hatTop.position.y = 2.28;
  hatTop.castShadow = true;
  player.add(hatTop);

  // 左手臂關節（樞紐在肩膀）
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.42, 1.5, 0);
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.68, 0.2), coatMat);
  leftArm.position.y = -0.3;
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);
  const leftHand = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.16, 0.16), skinMat);
  leftHand.position.y = -0.68;
  leftArmPivot.add(leftHand);
  player.add(leftArmPivot);

  // 右手臂關節
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.42, 1.5, 0);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.68, 0.2), coatMat);
  rightArm.position.y = -0.3;
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);
  const rightHand = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.16, 0.16), skinMat);
  rightHand.position.y = -0.68;
  rightArmPivot.add(rightHand);
  player.add(rightArmPivot);

  // 左腿關節（樞紐在髖部）
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.17, 0.74, 0);
  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.54, 0.24), pantsMat);
  leftLeg.position.y = -0.27;
  leftLeg.castShadow = true;
  leftLegPivot.add(leftLeg);
  const leftBoot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.3), bootMat);
  leftBoot.position.set(0, -0.64, -0.03);
  leftBoot.castShadow = true;
  leftLegPivot.add(leftBoot);
  player.add(leftLegPivot);

  // 右腿關節
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.17, 0.74, 0);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.54, 0.24), pantsMat);
  rightLeg.position.y = -0.27;
  rightLeg.castShadow = true;
  rightLegPivot.add(rightLeg);
  const rightBoot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.3), bootMat);
  rightBoot.position.set(0, -0.64, -0.03);
  rightBoot.castShadow = true;
  rightLegPivot.add(rightBoot);
  player.add(rightLegPivot);

  scene.add(player);

  return {
    mesh: player,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
  };
}