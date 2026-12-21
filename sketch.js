/*
 * Transformasi Geometri 2D Interaktif - Pesawat Sederhana (p5.js)
 *
 * Objek : pesawat dari kombinasi segitiga dan persegi panjang
 * Kontrol:
 *   W / A / S / D : translasi (atas / kiri / bawah / kanan)
 *   R             : rotasi
 *   + / -         : skala (perbesar / perkecil)
 *   X             : refleksi horizontal (toggle)
 *   H             : shear / kemiringan (toggle)
 *   Spasi         : reset (tambahan)
 */

const W = 960, H = 600;

// ---------- Status transformasi ----------
const AWAL = { x: W / 2, y: H / 2 - 20, sudut: 0, skala: 1, cermin: 1, shear: false };
let tr = { ...AWAL };

// ---------- Parameter ----------
const KECEPATAN = 4;                 // piksel per frame
const LANGKAH_ROTASI = 0.04;         // radian per frame
const LANGKAH_SKALA = 0.015;
const SKALA_MIN = 0.3, SKALA_MAX = 3;
const SUDUT_SHEAR = 0.45;            // radian (~26 derajat)

const PALET = {
  badan: [236, 240, 245], aksen: [214, 69, 65], sayap: [52, 99, 163],
  sayapGelap: [36, 72, 122], kaca: [130, 200, 240], garis: [25, 35, 55]
};

let awan = [];
let jejak = [];

function setup() {
  createCanvas(W, H);
  textFont('Helvetica, Arial, sans-serif');
  for (let i = 0; i < 7; i++) {
    awan.push({ x: random(W), y: random(40, H - 160), s: random(0.6, 1.4), v: random(0.2, 0.6) });
  }
}

function draw() {
  gambarLatar();
  perbaruiStatus();

  // Bayangan di tanah (ikut translasi saja)
  noStroke();
  fill(0, 0, 0, 45);
  ellipse(tr.x, H - 40, 170 * tr.skala, 18 * tr.skala);

  // Jejak mesin
  jejak.push({ x: tr.x, y: tr.y });
  if (jejak.length > 40) jejak.shift();

  // ---- Transformasi pada pesawat ----
  push();
  translate(tr.x, tr.y);                       // 1. translasi
  rotate(tr.sudut);                            // 2. rotasi
  shearX(tr.shear ? SUDUT_SHEAR : 0);          // 3. shear
  scale(tr.cermin * tr.skala, tr.skala);       // 4. refleksi (cermin = -1) dan skala
  gambarPesawat();
  pop();

  // Titik pusat transformasi
  noFill();
  stroke(255, 255, 255, 140);
  strokeWeight(1);
  line(tr.x - 8, tr.y, tr.x + 8, tr.y);
  line(tr.x, tr.y - 8, tr.x, tr.y + 8);

  gambarHUD();
}

function perbaruiStatus() {
  if (keyIsDown(65)) tr.x -= KECEPATAN;          // A
  if (keyIsDown(68)) tr.x += KECEPATAN;          // D
  if (keyIsDown(87)) tr.y -= KECEPATAN;          // W
  if (keyIsDown(83)) tr.y += KECEPATAN;          // S
  if (keyIsDown(82)) tr.sudut += LANGKAH_ROTASI; // R
  if (keyIsDown(187) || keyIsDown(107)) tr.skala += LANGKAH_SKALA; // +
  if (keyIsDown(189) || keyIsDown(109)) tr.skala -= LANGKAH_SKALA; // -
  tr.skala = constrain(tr.skala, SKALA_MIN, SKALA_MAX);
  tr.x = constrain(tr.x, 0, W);
  tr.y = constrain(tr.y, 0, H - 60);
}

function keyPressed() {
  if (key === 'x' || key === 'X') tr.cermin *= -1;
  if (key === 'h' || key === 'H') tr.shear = !tr.shear;
  if (key === ' ') { tr = { ...AWAL }; jejak = []; return false; }
}

// ---------- Objek: pesawat (menghadap kanan, pusat di 0,0) ----------
function gambarPesawat() {
  stroke(...PALET.garis);
  strokeWeight(2);
  strokeJoin(ROUND);

  // Sayap belakang (segitiga)
  fill(...PALET.sayapGelap);
  triangle(-70, -14, -108, -52, -92, -14);
  triangle(-70, 14, -108, 52, -92, 14);

  // Sayap utama (segitiga)
  fill(...PALET.sayap);
  triangle(-20, -22, 18, -86, 36, -22);
  triangle(-20, 22, 18, 86, 36, 22);

  // Ekor vertikal (segitiga)
  fill(...PALET.aksen);
  triangle(-108, -22, -108, -66, -74, -22);

  // Mesin di bawah sayap (persegi panjang)
  fill(...PALET.sayapGelap);
  rect(-2, -52, 34, 12, 5);
  rect(-2, 40, 34, 12, 5);

  // Badan (persegi panjang)
  fill(...PALET.badan);
  rect(-108, -24, 192, 48, 12);

  // Garis aksen pada badan (persegi panjang)
  noStroke();
  fill(...PALET.aksen);
  rect(-100, 6, 176, 6);
  stroke(...PALET.garis);

  // Hidung (segitiga)
  fill(...PALET.aksen);
  triangle(84, -24, 84, 24, 130, 0);

  // Jendela kokpit dan penumpang (persegi panjang)
  fill(...PALET.kaca);
  rect(46, -16, 30, 14, 4);
  for (let i = 0; i < 5; i++) rect(-84 + i * 26, -14, 14, 10, 3);
}

// ---------- Latar belakang ----------
function gambarLatar() {
  for (let y = 0; y < H; y++) {
    const c = lerpColor(color(18, 28, 56), color(88, 130, 190), y / H);
    stroke(c);
    line(0, y, W, y);
  }
  // Grid koordinat
  stroke(255, 255, 255, 22);
  strokeWeight(1);
  for (let x = 0; x <= W; x += 60) line(x, 0, x, H);
  for (let y = 0; y <= H; y += 60) line(0, y, W, y);

  // Awan
  noStroke();
  fill(255, 255, 255, 35);
  for (const a of awan) {
    a.x -= a.v;
    if (a.x < -120) a.x = W + 120;
    ellipse(a.x, a.y, 120 * a.s, 34 * a.s);
    ellipse(a.x + 30 * a.s, a.y - 10 * a.s, 70 * a.s, 30 * a.s);
  }
  // Tanah
  fill(14, 22, 38);
  rect(0, H - 56, W, 56);
  fill(60, 70, 90);
  rect(0, H - 56, W, 3);
}

// ---------- HUD ----------
function gambarHUD() {
  noStroke();
  // Panel kontrol
  fill(8, 14, 28, 200);
  rect(14, 14, 250, 190, 10);
  fill(255);
  textSize(14); textStyle(BOLD); textAlign(LEFT, TOP);
  text('KONTROL', 28, 26);
  textStyle(NORMAL); textSize(13);
  const baris = [
    ['W A S D', 'Translasi (gerak)', keyIsDown(87) || keyIsDown(65) || keyIsDown(83) || keyIsDown(68)],
    ['R', 'Rotasi', keyIsDown(82)],
    ['+  /  -', 'Skala (besar / kecil)', keyIsDown(187) || keyIsDown(107) || keyIsDown(189) || keyIsDown(109)],
    ['X', 'Refleksi horizontal', tr.cermin === -1],
    ['H', 'Shear (miring)', tr.shear],
    ['Spasi', 'Reset', keyIsDown(32)]
  ];
  baris.forEach((b, i) => {
    const y = 54 + i * 25;
    fill(b[2] ? color(255, 200, 70) : color(70, 85, 115));
    rect(28, y - 3, 74, 20, 5);
    fill(b[2] ? 20 : 255);
    textAlign(CENTER, TOP); text(b[0], 65, y);
    fill(235); textAlign(LEFT, TOP); text(b[1], 112, y);
  });

  // Panel status
  fill(8, 14, 28, 200);
  rect(W - 224, 14, 210, 150, 10);
  fill(255); textStyle(BOLD); textSize(14); textAlign(LEFT, TOP);
  text('STATUS', W - 210, 26);
  textStyle(NORMAL); textSize(13);
  const d = ((degrees(tr.sudut) % 360) + 360) % 360;
  const s = [
    'Posisi   : (' + nf(tr.x, 0, 0) + ', ' + nf(tr.y, 0, 0) + ')',
    'Rotasi   : ' + nf(d, 0, 0) + '°',
    'Skala    : ' + nf(tr.skala, 0, 2) + 'x',
    'Cermin   : ' + (tr.cermin === -1 ? 'Aktif' : 'Nonaktif'),
    'Shear    : ' + (tr.shear ? 'Aktif' : 'Nonaktif')
  ];
  s.forEach((t, i) => text(t, W - 210, 54 + i * 21));
}
