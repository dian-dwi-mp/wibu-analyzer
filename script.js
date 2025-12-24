// ===================== INIT =====================
document.addEventListener("DOMContentLoaded", () => {
  const btn = document.querySelector("button");
  btn.addEventListener("click", analyze);
});

// ===================== NORMALIZE =====================
function normalizeText(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function containsJapanese(text) {
  return /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9faf]/.test(text);
}

function clamp(n, min, max) {
  return Math.min(Math.max(n, min), max);
}

// ===================== SOUND =====================
const levelSounds = {};
for (let i = 1; i <= 10; i++) {
  levelSounds[i] = new Audio(`level${i}.mp3`);
}
const sfxWarning = new Audio("warning.mp3");

function playLevelSound(persen) {
  const lvl = Math.min(10, Math.max(1, Math.ceil(persen / 10)));
  levelSounds[lvl].play();
}

// ===================== BLACKLIST =====================

// ☠️ BAHAYA KERAS (AUTO BLOCK)
const bannedHeavy = [
  "boku no pico",
  "shoujo ramune",
  "maid shota",
  "pico",
  "loli",
  "lolicon",
  "shota",
  "shotacon"
];

// ⚠️ ECCHI / BORDERLINE (MASIH DIHITUNG)
const bannedLight = [
  "highschool dxd",
  "high school dxd",
  "dxd",
  "yosuga no sora",
  "yasu ga no sora",
  "kiss x sis",
  "kissxsis",
  "to love ru",
  "toloveru",
  "monster musume",
  "ishuzoku reviewers",
  "redo of healer",
  "kaifuku jutsushi",
  "prison school",
  "shinmai maou",
  "shinmai maou no testament",
  "seikon no qwaser"
];

// ===================== JIKAN =====================
async function analyzeAnimeWithJikan(title) {
  try {
    const res = await fetch(
      `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(title)}&limit=1`
    );
    const json = await res.json();

    if (!json.data || json.data.length === 0) {
      return { type: "unknown", mult: 1, comment: "🤔 anime obscure...", genres: [] };
    }

    const anime = json.data[0];
    const pop = anime.popularity || 9999;

    let type = "mainstream";
    let mult = 2;
    let comment = "🔥 Mainstream detected 😭";

    if (pop <= 500) {
      type = "niche";
      mult = 3;
      comment = "🧪 Niche anime! wibu elit 😤💖";
    } else if (pop <= 2000) {
      type = "normal";
      mult = 2;
      comment = "📺 Anime normal 😏";
    }

    return { type, mult, comment, genres: anime.genres || [] };
  } catch {
    return { type: "error", mult: 1, comment: "⚠️ AI error...", genres: [] };
  }
}

// ===================== DANGER DETECT =====================
function detectDangerLevel(animeData, title) {
  const t = normalizeText(title);

  for (const key of bannedHeavy) {
    if (t.includes(normalizeText(key))) return "heavy";
  }

  for (const key of bannedLight) {
    if (t.includes(normalizeText(key))) return "light";
  }

  if (animeData && animeData.genres) {
    const genres = animeData.genres.map(g => g.name.toLowerCase());
    if (genres.includes("hentai")) return "heavy";
    if (genres.includes("ecchi")) return "light";
  }

  return "safe";
}

// ===================== MAIN =====================
async function analyze() {
  const loading = document.getElementById("loading");
  const output = document.getElementById("output");
  const hearts = document.getElementById("hearts");
  const shareBtn = document.getElementById("shareBtn");

  output.innerHTML = "";
  hearts.innerHTML = "";
  shareBtn.style.display = "none";
  loading.style.display = "block";

  await new Promise(r => setTimeout(r, 1200));

  let persen = 0;

  const nama = document.getElementById("nama").value.trim();
  const anime = parseInt(document.getElementById("anime").value) || 0;
  const jam = parseFloat(document.getElementById("jam").value) || 0;
  const fav = document.getElementById("fav").value.trim();
  const nangis = parseInt(document.getElementById("nangis").value) || 0;

  if (containsJapanese(nama)) persen += 10;
  persen += anime * 2;
  persen += jam * 2;
  persen += nangis;

  let base = 5;
  if (fav.length > 10) base += 3;
  if (containsJapanese(fav)) base += 5;

  const animeData = await analyzeAnimeWithJikan(fav);
  const dangerLevel = detectDangerLevel(animeData, fav);

  // ☠️ BLOCK TOTAL
  if (dangerLevel === "heavy") {
    loading.style.display = "none";
    output.innerHTML = `
🚨 <b>PERINGATAN AI WIBU</b> 🚨<br><br>
Anime favoritmu terdeteksi sebagai<br>
<b>KONTEN BERBAHAYA / TERLARANG</b> ☠️<br><br>
AI menolak menghitung wibu level 🙏
`;
    sfxWarning.play();
    return;
  }

  // ⚠️ ECCHI RINGAN
  let dangerComment = "";
  if (dangerLevel === "light") {
    persen += 5;
    dangerComment = "⚠️ AI mendeteksi selera anime agak berbahaya 😏🔥<br><br>";
  }

  persen += base * animeData.mult;

  if (animeData.type === "niche" && containsJapanese(fav)) persen += 7;
  if (jam > 8) persen += 5;

  persen = clamp(Math.round(persen), 0, 100);

  hearts.innerText = "💖".repeat(Math.ceil(persen / 10));

  // ===== TEKS LEVEL =====
  let teks = "";
  if (persen <= 10)
    teks = `Ah ${nama} normies ini mah 😑<br>nyasar ke web wibu yaa~`;
  else if (persen <= 20)
    teks = `${nama} mulai tumbuh benih-benih wibu nih 😳<br>awas keterusan loh~`;
  else if (persen <= 30)
    teks = `EH ${nama} wibu jalur covid ini kyknya 😭<br>bosen di rumah terus yaa~`;
  else if (persen <= 40)
    teks = `${nama} wibu pemula detected ✨<br>masih malu-malu tapi penasaran~`;
  else if (persen <= 50)
    teks = `Hmm ${nama} udah setengah jalan jadi wibu 😏<br>sebentar lagi nyemplung~`;
  else if (persen <= 60)
    teks = `${nama} wibu berkembang pesat 😤<br>playlist anime aman kah?`;
  else if (persen <= 70)
    teks = `ANJAY ${nama} TERLAHIR SEBAGAI WIBU 😱💖<br>aura jejepangan kuat banget~`;
  else if (persen <= 80)
    teks = `IHH ${nama} WIBU PROMEX 😤🔥<br>ini mah udah gak ketolong... kyaaa >///<`;
  else if (persen <= 90)
    teks = `SUGOI ${nama} WIBU LEGEND 😳💥<br>manusia setengah anime!!!`;
  else
    teks = `KYAARR ${nama} WIBU JAMAN MAJAPAHIT 😭💖💖<br>sebelum anime diciptakan pun kamu sudah wibu!!!`;

  loading.style.display = "none";

  output.innerHTML = `
<b>💓 Wibu Level: ${persen}%</b><br>
🧠 AI Confidence: ${(92 + Math.random() * 7).toFixed(1)}%<br><br>
${dangerComment}
${animeData.comment}<br><br>
${teks}
`;

  playLevelSound(persen);
  shareBtn.style.display = "block";

  window.shareText = `Aku ${persen}% WIBU 😭💖\n${teks.replace(/<br>/g, " ")}`;
}

// ===================== SHARE =====================
function share() {
  if (navigator.share) {
    navigator.share({ text: window.shareText });
  } else {
    alert("Copy yaa~ 💕\n\n" + window.shareText);
  }
}
