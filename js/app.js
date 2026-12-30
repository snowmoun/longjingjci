const STORAGE_KEY = "ljjc-poster-v1";
const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];
const MONTH_TITLES = [
  "",
  "一月份活動",
  "二月份活動",
  "三月份活動",
  "四月份活動",
  "五月份活動",
  "六月份活動",
  "七月份活動",
  "八月份活動",
  "九月份活動",
  "十月份活動",
  "十一月份活動",
  "十二月份活動",
];

const SAMPLE = {
  title: "五月份活動",
  defaultLocation: "本會會館",
  showAnniv: true,
  events: [
    {
      date: "2026-05-07",
      title: "第五次理事會",
      period: "晚上",
      time: "20:00",
      location: "本會會館",
    },
    {
      date: "2026-05-07",
      title: "第二次小小演說家籌備會",
      period: "晚上",
      time: "21:00",
      location: "本會會館",
    },
    {
      date: "2026-05-07",
      title: "第二次中區排球賽籌備會",
      period: "晚上",
      time: "21:30",
      location: "本會會館",
    },
  ],
};

const els = {
  title: document.getElementById("field-title"),
  month: document.getElementById("field-month"),
  location: document.getElementById("field-location"),
  showAnniv: document.getElementById("field-show-anniv"),
  eventList: document.getElementById("event-list"),
  previewHeading: document.getElementById("preview-heading"),
  previewEvents: document.getElementById("preview-events"),
  previewAnniv: document.getElementById("preview-anniv"),
  template: document.getElementById("event-item-template"),
};

let state = loadState();

function emptyEvent() {
  return {
    date: "",
    title: "",
    period: "晚上",
    time: "20:00",
    location: state.defaultLocation || "本會會館",
  };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved && Array.isArray(saved.events)) return saved;
  } catch (err) {
    console.warn(err);
  }
  return structuredClone(SAMPLE);
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatDateLabel(isoDate) {
  if (!isoDate) return "日期未定";
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "日期未定";
  const month = date.getMonth() + 1;
  const day = String(date.getDate()).padStart(2, "0");
  return `${month}/${day}（${WEEKDAYS[date.getDay()]}）`;
}

function formatTimeLabel(event) {
  if (!event.time) return `${event.period || ""}時間未定`.trim();
  return `${event.period || ""}${event.time}`;
}

function pinSvg() {
  return `<svg class="pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c-3.3 0-6 2.6-6 5.9 0 4.4 6 12.1 6 12.1s6-7.7 6-12.1C18 4.6 15.3 2 12 2zm0 8.1A2.2 2.2 0 1 1 12 5.7a2.2 2.2 0 0 1 0 4.4z"/></svg>`;
}

function renderEditor() {
  els.title.value = state.title;
  els.location.value = state.defaultLocation;
  els.showAnniv.checked = state.showAnniv;
  const matchedMonth = MONTH_TITLES.findIndex((label) => label === state.title);
  els.month.value = matchedMonth > 0 ? String(matchedMonth) : "";

  els.eventList.innerHTML = "";
  state.events.forEach((event, index) => {
    const node = els.template.content.firstElementChild.cloneNode(true);
    node.dataset.index = String(index);
    node.querySelector(".event-index").textContent = `活動 ${index + 1}`;
    node.querySelector('[data-field="date"]').value = event.date;
    node.querySelector('[data-field="time"]').value = event.time;
    node.querySelector('[data-field="title"]').value = event.title;
    node.querySelector('[data-field="period"]').value = event.period;
    node.querySelector('[data-field="location"]').value = event.location;
    els.eventList.appendChild(node);
  });
}

function renderPoster() {
  els.previewHeading.textContent = state.title || "活動預告";
  els.previewAnniv.classList.toggle("is-hidden", !state.showAnniv);
  document.getElementById("poster").dataset.count = String(state.events.length);

  if (!state.events.length) {
    els.previewEvents.innerHTML = `<p class="empty-events">請先新增活動</p>`;
    return;
  }

  els.previewEvents.innerHTML = state.events
    .map((event) => {
      const title = event.title || "未命名活動";
      const location = event.location || state.defaultLocation || "地點未定";
      return `
        <section class="poster-event">
          <p class="poster-event-title">${escapeHtml(formatDateLabel(event.date))}${escapeHtml(title)}</p>
          <div class="poster-event-meta">
            <span>${escapeHtml(formatTimeLabel(event))}</span>
            <span class="poster-location">${pinSvg()}${escapeHtml(location)}</span>
          </div>
        </section>
      `;
    })
    .join("");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function syncFromEditor() {
  state.title = els.title.value.trim();
  state.defaultLocation = els.location.value.trim();
  state.showAnniv = els.showAnniv.checked;
  state.events = [...els.eventList.querySelectorAll(".event-card")].map((card) => ({
    date: card.querySelector('[data-field="date"]').value,
    title: card.querySelector('[data-field="title"]').value.trim(),
    period: card.querySelector('[data-field="period"]').value,
    time: card.querySelector('[data-field="time"]').value,
    location: card.querySelector('[data-field="location"]').value.trim(),
  }));
  saveState();
  renderPoster();
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawDecorations(ctx) {
  ctx.save();
  ctx.translate(1540, 10);
  ctx.rotate((-28 * Math.PI) / 180);
  [
    [0, 36, "#d9dee2"],
    [48, 16, "#7aa7c7"],
    [76, 40, "#cfd3d6"],
    [128, 48, "#f0d000"],
  ].forEach(([y, h, color]) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, y, 620, h);
  });
  ctx.restore();

  ctx.save();
  ctx.translate(-80, 1288);
  ctx.rotate((-28 * Math.PI) / 180);
  [
    [0, 40, "#d9dee2"],
    [52, 14, "#7aa7c7"],
    [78, 40, "#f0d000"],
    [130, 48, "#c5c9cc"],
  ].forEach(([y, h, color]) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, y, 420, h);
  });
  ctx.restore();
}

function drawPin(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.fillStyle = "#e23b3b";
  ctx.beginPath();
  ctx.moveTo(12, 22);
  ctx.bezierCurveTo(12, 22, 4, 13.2, 4, 8);
  ctx.arc(12, 8, 8, Math.PI, 0, false);
  ctx.bezierCurveTo(20, 13.2, 12, 22, 12, 22);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(12, 8, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

async function downloadPoster() {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1442;
  const ctx = canvas.getContext("2d");
  const [shield, anniv] = await Promise.all([
    loadImage("assets/logo-shield.png"),
    loadImage("assets/logo-anniv.png"),
  ]);

  ctx.fillStyle = "#d7eef8";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#147ab6";
  ctx.fillRect(20, 20, canvas.width - 40, canvas.height - 40);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(48, 48, canvas.width - 96, canvas.height - 96);

  ctx.save();
  ctx.beginPath();
  ctx.rect(56, 56, canvas.width - 112, canvas.height - 112);
  ctx.clip();
  drawDecorations(ctx);
  ctx.restore();

  ctx.drawImage(shield, 128, 92, 144, 152);
  ctx.fillStyle = "#1b1b1b";
  ctx.font = "bold 60px 'PingFang TC', 'Heiti TC', 'Noto Sans TC', sans-serif";
  ctx.fillText("龍井國際青年商會", 292, 156);
  ctx.font = "bold 30px 'PingFang TC', 'Heiti TC', 'Noto Sans TC', sans-serif";
  ctx.fillText("LONG JING JUNIOR CHAMBER", 294, 202);

  ctx.textAlign = "center";
  ctx.font = "bold 112px 'PingFang TC', 'Heiti TC', 'Noto Sans TC', sans-serif";
  ctx.fillText(state.title || "活動預告", canvas.width / 2, 340);
  ctx.textAlign = "left";

  const events = state.events.length ? state.events : [];
  const compact = events.length > 3;
  const startY = compact ? 400 : 430;
  const rowH = compact ? 150 : 176;
  const titleSize = compact ? 44 : 52;
  const metaSize = compact ? 38 : 46;
  events.forEach((event, index) => {
    const y = startY + index * rowH;
    const title = `${formatDateLabel(event.date)}${event.title || "未命名活動"}`;
    ctx.font = `bold ${titleSize}px 'PingFang TC', 'Heiti TC', 'Noto Sans TC', sans-serif`;
    ctx.fillStyle = "#1b1b1b";
    ctx.fillText(title, 168, y);

    ctx.font = `bold ${metaSize}px 'PingFang TC', 'Heiti TC', 'Noto Sans TC', sans-serif`;
    ctx.fillText(formatTimeLabel(event), 168, y + 62);

    const location = event.location || state.defaultLocation || "地點未定";
    ctx.textAlign = "right";
    ctx.fillText(location, 1880, y + 62);
    ctx.textAlign = "left";
    const locWidth = ctx.measureText(location).width;
    drawPin(ctx, 1880 - locWidth - 46, y + 26, 38);

    ctx.strokeStyle = "#147ab6";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(168, y + 92);
    ctx.lineTo(1880, y + 92);
    ctx.stroke();
  });

  if (state.showAnniv) {
    const annivW = events.length > 3 ? 260 : 336;
    const annivH = Math.round(annivW * (anniv.height / anniv.width));
    const annivX = canvas.width - (events.length > 3 ? 56 : 68) - annivW;
    const annivY = canvas.height - (events.length > 3 ? 20 : 24) - annivH;
    ctx.drawImage(anniv, annivX, annivY, annivW, annivH);
  }

  const link = document.createElement("a");
  const safeTitle = (state.title || "活動海報").replaceAll(/[\\/:*?"<>|]/g, "");
  link.download = `${safeTitle}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function fitPoster() {
  const stage = document.getElementById("poster-scale");
  const poster = document.getElementById("poster");
  const scale = stage.clientWidth / 1024;
  poster.style.transform = `scale(${scale})`;
  stage.style.height = `${721 * scale}px`;
}

function bindEvents() {
  document.getElementById("poster-form").addEventListener("input", syncFromEditor);
  document.getElementById("poster-form").addEventListener("change", syncFromEditor);

  els.month.addEventListener("change", () => {
    if (els.month.value) {
      els.title.value = MONTH_TITLES[Number(els.month.value)];
      syncFromEditor();
    }
  });

  document.getElementById("btn-add").addEventListener("click", () => {
    state.events.push(emptyEvent());
    saveState();
    renderEditor();
    renderPoster();
  });

  document.getElementById("btn-sample").addEventListener("click", () => {
    state = structuredClone(SAMPLE);
    saveState();
    renderEditor();
    renderPoster();
  });

  document.getElementById("btn-reset").addEventListener("click", () => {
    state = {
      title: "",
      defaultLocation: "本會會館",
      showAnniv: true,
      events: [emptyEvent()],
    };
    saveState();
    renderEditor();
    renderPoster();
  });

  els.eventList.addEventListener("click", (event) => {
    const card = event.target.closest(".event-card");
    if (!card) return;
    const index = Number(card.dataset.index);
    if (event.target.closest("[data-remove]")) {
      state.events.splice(index, 1);
    } else if (event.target.closest('[data-move="up"]') && index > 0) {
      [state.events[index - 1], state.events[index]] = [state.events[index], state.events[index - 1]];
    } else if (event.target.closest('[data-move="down"]') && index < state.events.length - 1) {
      [state.events[index + 1], state.events[index]] = [state.events[index], state.events[index + 1]];
    } else {
      return;
    }
    saveState();
    renderEditor();
    renderPoster();
  });

  document.getElementById("btn-download").addEventListener("click", () => {
    downloadPoster().catch((err) => {
      console.error(err);
      alert("下載失敗，請重新整理後再試一次。");
    });
  });

  document.getElementById("btn-print").addEventListener("click", () => window.print());
  window.addEventListener("resize", fitPoster);
}

renderEditor();
renderPoster();
bindEvents();
fitPoster();
