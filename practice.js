document.addEventListener('mousemove', e => {
  const g = document.getElementById('glow');
  if (g) { g.style.setProperty('--x', e.clientX + 'px'); g.style.setProperty('--y', e.clientY + 'px'); }
});

function beep(freq, dur, type = 'sine') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq; g.gain.value = 0.08;
    o.connect(g); g.connect(ctx.destination); o.start();
    setTimeout(() => o.stop(), dur);
  } catch (e) {}
}

function switchGame(n) {
  for (let i = 0; i < 3; i++) {
    document.getElementById('game' + i).classList.toggle('hidden', i !== n);
    document.getElementById('tab' + i).classList.toggle('active', i === n);
  }
}

// ИГРА 1: Чат-ловушка (Дроппер)
const chatSteps = [
  { bot: "Привет! Нужна подработка на 15 минут — плачу 5 000 ₽. Примешь перевод на свою карту и перекинешь по номеру. Берешься?", opts: [
    { t: "О, круто! Куда скинуть номер карты?", next: 1 },
    { t: "Это дропперство (ст. 159 / 187 УК РФ). Я в таком не участвую.", next: 2 }
  ]},
  { bot: "Отлично! Скинь фото карты с двух сторон и код из СМС, чтобы привязать выплату. Всё легально!", opts: [
    { t: "Отправить данные и код из СМС", next: 3 },
    { t: "Стоп! Данные карты и коды никому нельзя передавать. Блокирую.", next: 2 }
  ]},
  { bot: "ЗАЩИТА СРАБОТАЛА: Ты распознал вербовку дропперов! По данным ПДН, мошенники втягивают подростков в транзит краденых денег, после чего счета блокируются по 115-ФЗ, а ущерб взыскивают через суд.", opts: [] },
  { bot: "ТРЕВОГА: Твоя карта использована для вывода краденых денег! Счета заблокированы, родители вызваны в ПДН, грозит суд о взыскании ущерба и запрет на госслужбу.", opts: [] }
];

function startChat() {
  document.getElementById('chatFeed').innerHTML = '';
  runChat(0);
}

function runChat(stepIdx) {
  const s = chatSteps[stepIdx], feed = document.getElementById('chatFeed'), opts = document.getElementById('chatOpts');
  opts.innerHTML = '';
  document.getElementById('chatStatus').innerText = 'печатает...';
  setTimeout(() => {
    document.getElementById('chatStatus').innerText = 'в сети';
    beep(stepIdx === 3 ? 180 : 520, 120);
    const m = document.createElement('div');
    m.className = 'msg bot';
    if (stepIdx === 2) m.style.borderColor = '#10B981';
    if (stepIdx === 3) m.style.borderColor = '#EF4444';
    m.innerText = s.bot;
    feed.appendChild(m);
    feed.scrollTop = feed.scrollHeight;
    s.opts.forEach(o => {
      const b = document.createElement('button');
      b.className = 'reply-btn';
      b.innerText = o.t;
      b.onclick = () => {
        const myM = document.createElement('div');
        myM.className = 'msg me'; myM.innerText = o.t;
        feed.appendChild(myM);
        runChat(o.next);
      };
      opts.appendChild(b);
    });
  }, 450);
}
startChat();
// ИГРА 2: 2D-аркада Путь без нарушений
const canvas = document.getElementById('arcCanvas');
const c2d = canvas.getContext('2d');
let lane = 1, items = [], arcScore = 0, arcRun = false, arcTimer = null;
const lanesX = new Array(70, 210, 350);
document.getElementById('arcBest').innerText = localStorage.getItem('gran_arc_best') || 0;

function movePlayer(dir) {
  lane = Math.max(0, Math.min(2, lane + dir));
  drawArcade();
}
document.addEventListener('keydown', e => {
  if (!arcRun) return;
  if (e.key === 'ArrowLeft') movePlayer(-1);
  if (e.key === 'ArrowRight') movePlayer(1);
});

function startArcade() {
  arcScore = 0; items = []; lane = 1; arcRun = true;
  document.getElementById('arcScore').innerText = 0;
  document.getElementById('startArcBtn').innerText = 'В игре...';
  clearInterval(arcTimer);
  arcTimer = setInterval(tickArcade, 35);
}

function tickArcade() {
  if (Math.random() < 0.045) {
    const isGood = Math.random() > 0.45;
    const labels = ["Без прав 12.7", "Ночь 23:00", "Дроппер", "Буллинг"];
    items.push({ lane: Math.floor(Math.random() * 3), y: -30, good: isGood, lbl: isGood ? "Щит права" : labels[Math.floor(Math.random() * labels.length)] });
  }
  const speed = 4 + Math.min(5, arcScore * 0.15);
  for (let i = items.length - 1; i >= 0; i--) {
    items[i].y += speed;
    if (items[i].y > 355 && items[i].y < 410 && items[i].lane === lane) {
      if (items[i].good) {
        arcScore++; document.getElementById('arcScore').innerText = arcScore;
        beep(680, 90); items.splice(i, 1);
      } else {
        arcRun = false; clearInterval(arcTimer); beep(160, 260, 'sawtooth');
        const best = Math.max(arcScore, Number(localStorage.getItem('gran_arc_best') || 0));
        localStorage.setItem('gran_arc_best', best);
        document.getElementById('arcBest').innerText = best;
        document.getElementById('startArcBtn').innerText = 'Сыграть снова';
        alert('Нарушение: ' + items[i].lbl + '! Твой счёт: ' + arcScore);
        return;
      }
    } else if (items[i] && items[i].y > 460) {
      items.splice(i, 1);
    }
  }
  drawArcade();
}

function drawArcade() {
  c2d.clearRect(0, 0, 420, 440);
  c2d.strokeStyle = 'rgba(56,189,248,0.18)'; c2d.lineWidth = 2;
  [140, 280].forEach(x => { c2d.beginPath(); c2d.moveTo(x, 0); c2d.lineTo(x, 440); c2d.stroke(); });
  const px = lanesX[lane];
  c2d.fillStyle = '#2563EB'; c2d.strokeStyle = '#38BDF8'; c2d.lineWidth = 3;
  c2d.fillRect(px - 28, 370, 56, 44); c2d.strokeRect(px - 28, 370, 56, 44);
  c2d.fillStyle = '#fff'; c2d.font = 'bold 12px sans-serif'; c2d.textAlign = 'center';
  c2d.fillText('ЩИТ', px, 396);
  items.forEach(it => {
    const ix = lanesX[it.lane];
    c2d.fillStyle = it.good ? '#0284C7' : '#DC2626';
    c2d.fillRect(ix - 44, it.y, 88, 34);
    c2d.fillStyle = '#fff'; c2d.font = 'bold 11px sans-serif';
    c2d.fillText(it.lbl, ix, it.y + 21);
  });
}
drawArcade();

// ИГРА 3: Dura lex, sed lex
const cases = [
  { title: "Дело о поездке на мотоцикле по селу", text: "16-летний подросток без водительского удостоверения выехал на мотоцикле на дорогу общего пользования и был остановлен инспекторами. Какая статья применяется?", opts: [{ t: "Никакая, в селе права не нужны", ok: false }, { t: "Ч. 1 ст. 12.7 КоАП РФ — штраф от 5 000 до 15 000 ₽ и постановка на учёт в ПДН", ok: true }, { t: "Только устное замечание", ok: false }], exp: "Верно! По данным ПДН Усть-Алданского улуса, управление мототранспортом без прав (ст. 12.7 КоАП РФ) — одно из самых частых нарушений среди подростков." },
  { title: "Дело о передаче банковской карты", text: "16-летний школьник за вознаграждение передал свою карту знакомому из сети, через неё провели деньги мошенников. Как реагирует закон?", opts: [{ t: "Ответит только организатор", ok: false }, { t: "Владелец карты (дроппер) несёт ответственность и возмещает ущерб", ok: true }, { t: "Банк просто закроет карту", ok: false }], exp: "Точно! Дропперство — новая угроза: даже если подростка обманули обещанием лёгкого заработка, через суд с него взыскивают суммы переводов." },
  { title: "Дело о травле и драке", text: "Группа подростков систематически унижала одноклассника и нанесла ему телесные повреждения. Каковы последствия?", opts: [{ t: "Уголовная ответственность (с 14–16 лет) и мера пресечения вплоть до закрытого учреждения", ok: true }, { t: "Школьные конфликты закон не рассматривает", ok: false }, { t: "Штраф 100 рублей", ok: false }], exp: "Правильно! По актуальной статистике ПДН, именно буллинг и драки стали основной причиной возбуждения уголовных дел в отношении несовершеннолетних." },
  { title: "Дело о найденном смартфоне", text: "14-летний ученик нашёл в раздевалке чужой телефон и оставил себе. Как это квалифицируется?", opts: [{ t: "Это простая находка", ok: false }, { t: "Кража (ст. 158 УК РФ), уголовная ответственность с 14 лет", ok: true }, { t: "Замечание в дневник", ok: false }], exp: "Верно! Присвоение чужой вещи в людном месте при возможности вернуть её владельцу считается кражей с 14 лет." },
  { title: "Дело о ложном сообщении", text: "14-летний школьник с фейкового аккаунта отправил сообщение о минировании школы. Какая грозит статья?", opts: [{ t: "С фейка не найдут", ok: false }, { t: "Ст. 207 УК РФ с 14 лет", ok: true }, { t: "Штраф 500 ₽", ok: false }], exp: "Точно! Заведомо ложное сообщение об акте терроризма наказывается с 14 лет." },
  { title: "Дело о ночной прогулке", text: "15-летний подросток находился на улице в 23:40 без родителей. Действия полиции?", opts: [{ t: "Передача родителям и протокол по ст. 5.35 КоАП РФ", ok: true }, { t: "Арест на 15 суток", ok: false }, { t: "Комендантский час только до 14 лет", ok: false }], exp: "Верно! Комендантский час действует до 18 лет." }
];
let cur = 0, score = 0, answered = false;
function renderCase() {
  answered = false; const c = cases[cur];
  document.getElementById('cNum').innerText = `Дело №${cur + 1} из 6`;
  document.getElementById('cTitle').innerText = c.title; document.getElementById('cText').innerText = c.text;
  document.getElementById('cFb').classList.add('hidden');
  const box = document.getElementById('cOpts'); box.innerHTML = '';
  c.opts.forEach(o => {
    const b = document.createElement('button'); b.className = 'opt-btn'; b.innerText = o.t;
    b.onclick = () => {
      if (answered) return; answered = true; beep(o.ok ? 620 : 200, 140);
      const fb = document.getElementById('cFb'); fb.classList.remove('hidden');
      if (o.ok) { score++; document.getElementById('score').innerText = score; b.classList.add('opt-ok'); document.getElementById('fbTitle').innerText = 'Верный вердикт'; }
      else { b.classList.add('opt-no'); document.getElementById('fbTitle').innerText = 'Ошибка квалификации'; }
      document.getElementById('fbText').innerText = c.exp;
    }; box.appendChild(b);
  });
}
function nextCase() {
  cur++;
  if (cur >= cases.length) {
    document.getElementById('gameBody').classList.add('hidden');
    document.getElementById('gameResult').classList.remove('hidden');
    document.getElementById('resRank').innerText = 'Результат: ' + score + ' из 6';
  } else renderCase();
}
function restartGame() { cur = 0; score = 0; document.getElementById('score').innerText = 0; document.getElementById('gameResult').classList.add('hidden'); document.getElementById('gameBody').classList.remove('hidden'); renderCase(); }
renderCase();

// Видеоархив и Режим автора
let isAdmin = false;
const defaultVideos = [
  { type: "Экспресс-разбор", title: "Дроппер: как мошенники покупают твою карту", url: "" },
  { type: "Соцролик", title: "Мотоцикл без прав: цена одной поездки", url: "" },
  { type: "Экспресс-разбор", title: "Буллинг в школе: где проходит грань закона", url: "" },
  { type: "Соцролик", title: "Твой выбор определяет будущее", url: "" }
];
function getVideos() { return JSON.parse(localStorage.getItem('gran_videos') || 'null') || defaultVideos; }
function renderVideos() {
  const list = getVideos(), grid = document.getElementById('reelsGrid'); grid.innerHTML = '';
  list.forEach((v, idx) => {
    const card = document.createElement('div'); card.className = 'reel-card';
    card.innerHTML = `${isAdmin ? `<button class="del-v" onclick="event.stopPropagation();delVideo(${idx})">Удалить</button>` : ''}<span class="r-tag">${v.type}</span><div class="play-ring"><svg width="20" height="20" fill="#fff" viewBox="0 0 24 24"><polygon points="6,4 20,12 6,20"/></svg></div><div><div style="font-weight:800;font-size:15px">${v.title}</div><div style="font-size:12px;color:#7DD3FC;margin-top:6px">${v.url ? 'Смотреть →' : 'Скоро в эфире'}</div></div>`;
    card.onclick = () => { if (v.url) window.open(v.url, '_blank'); else alert('Нажми «Режим автора» внизу (пароль 2026), чтобы добавить ссылку на видео!'); };
    grid.appendChild(card);
  });
}
function toggleAdmin() {
  if (!isAdmin && prompt("Пароль автора (2026):") === "2026") { isAdmin = true; document.getElementById('addVidBtn').classList.remove('hidden'); document.getElementById('adminBtn').innerText = "Выйти"; renderVideos(); }
  else { isAdmin = false; document.getElementById('addVidBtn').classList.add('hidden'); document.getElementById('adminBtn').innerText = "Режим автора"; renderVideos(); }
}
function saveVideo() {
  const type = document.getElementById('vType').value, title = document.getElementById('vTitle').value.trim(), url = document.getElementById('vUrl').value.trim();
  if (!title) return; const list = getVideos(); list.unshift({ type, title, url }); localStorage.setItem('gran_videos', JSON.stringify(list));
  document.getElementById('vidModal').classList.add('hidden'); renderVideos();
}
function delVideo(idx) { const list = getVideos(); list.splice(idx, 1); localStorage.setItem('gran_videos', JSON.stringify(list)); renderVideos(); }
renderVideos();
