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

const POSTER_WIDTH = 1024;
const POSTER_MIN_HEIGHT = 721;

const SAMPLE = {
  title: "一月份活動",
  defaultLocation: "本會會館",
  showAnniv: true,
  notes: [],
  events: [
    {
      date: "2027-01-01",
      title: "壘球練習",
      period: "早上",
      time: "08:00",
      location: "龍井壘球場",
      note: "",
    },
    {
      date: "2027-01-03",
      title: "大雅交接",
      period: "下午",
      time: "17:00",
      location: "上野國際宴會廳",
      note: "",
    },
    {
      date: "2027-01-04",
      title: "第一次理事會",
      period: "晚上",
      time: "20:00",
      location: "本會會館",
      note: "",
    },
    {
      date: "2027-01-10",
      title: "鳯山龍井壘球友誼賽",
      period: "早上",
      time: "09:00",
      location: "中山大學棒球場",
      note: "",
    },
    {
      date: "2027-01-16",
      title: "東勢交接",
      period: "下午",
      time: "17:00",
      location: "阿木大眾餐館喜宴館",
      note: "",
    },
    {
      date: "2027-01-23",
      title: "預定第一次會員大會",
      period: "下午",
      time: "16:00",
      location: "清水成都",
      note: "待第一次理事會通過",
    },
    {
      date: "2027-01-30",
      title: "后里交接",
      period: "下午",
      time: "17:00",
      location: "東達極品美饌",
      note: "",
    },
  ],
};

const els = {
  title: document.getElementById("field-title"),
  month: document.getElementById("field-month"),
  location: document.getElementById("field-location"),
  showAnniv: document.getElementById("field-show-anniv"),
  eventList: document.getElementById("event-list"),
  noteList: document.getElementById("note-list"),
  previewHeading: document.getElementById("preview-heading"),
  previewEvents: document.getElementById("preview-events"),
  previewNotes: document.getElementById("preview-notes"),
  previewAnniv: document.getElementById("preview-anniv"),
  template: document.getElementById("event-item-template"),
  noteTemplate: document.getElementById("note-item-template"),
};

let state = loadState();

function nextMonthDate() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 1);
}

function nextMonthTitle() {
  return MONTH_TITLES[nextMonthDate().getMonth() + 1];
}

function nextMonthFirstDayIso() {
  const next = nextMonthDate();
  const year = next.getFullYear();
  const month = String(next.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}-01`;
}

function emptyEvent() {
  return {
    date: nextMonthFirstDayIso(),
    title: "",
    period: "晚上",
    time: "20:00",
    location: state.defaultLocation || "本會會館",
    note: "",
  };
}

function normalizeState(saved) {
  return {
    title: saved.title || "",
    defaultLocation: saved.defaultLocation || "本會會館",
    showAnniv: saved.showAnniv !== false,
    events: Array.isArray(saved.events)
      ? saved.events.map((event) => ({ ...event, note: event.note || "" }))
      : [],
    notes: Array.isArray(saved.notes) ? saved.notes.map((note) => String(note || "")) : [],
  };
}

function defaultPosterState() {
  return {
    title: nextMonthTitle(),
    defaultLocation: "本會會館",
    showAnniv: true,
    notes: [],
    events: [
      {
        date: nextMonthFirstDayIso(),
        title: "",
        period: "晚上",
        time: "20:00",
        location: "本會會館",
        note: "",
      },
    ],
  };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved && Array.isArray(saved.events)) return normalizeState(saved);
  } catch (err) {
    console.warn(err);
  }
  return defaultPosterState();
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

function weekdayClass(isoDate) {
  if (!isoDate) return "";
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "";
  if (date.getDay() === 6) return "is-saturday";
  if (date.getDay() === 0) return "is-sunday";
  return "";
}

function formatDateHtml(isoDate) {
  if (!isoDate) return "日期未定";
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "日期未定";
  const month = date.getMonth() + 1;
  const day = String(date.getDate()).padStart(2, "0");
  const weekday = WEEKDAYS[date.getDay()];
  const cls = weekdayClass(isoDate);
  const weekdayHtml = cls
    ? `<span class="poster-date ${cls}">${weekday}</span>`
    : weekday;
  return `${month}/${day}（${weekdayHtml}）`;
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
    node.querySelector('[data-field="note"]').value = event.note || "";
    els.eventList.appendChild(node);
  });

  els.noteList.innerHTML = "";
  state.notes.forEach((note, index) => {
    const node = els.noteTemplate.content.firstElementChild.cloneNode(true);
    node.dataset.index = String(index);
    node.querySelector(".note-index").textContent = `備註 ${index + 1}`;
    node.querySelector('[data-field="note"]').value = note;
    els.noteList.appendChild(node);
  });
}

function renderPoster() {
  els.previewHeading.textContent = state.title || "活動預告";
  els.previewAnniv.classList.toggle("is-hidden", !state.showAnniv);
  document.getElementById("poster").dataset.count = String(state.events.length);

  if (!state.events.length) {
    els.previewEvents.innerHTML = `<p class="empty-events">請先新增活動</p>`;
  } else {
    els.previewEvents.innerHTML = state.events
      .map((event) => {
        const title = event.title || "未命名活動";
        const location = event.location || state.defaultLocation || "地點未定";
        const note = (event.note || "").trim();
        return `
        <section class="poster-event">
          <span class="poster-event-date">${formatDateHtml(event.date)}</span>
          <span class="poster-event-name">${escapeHtml(title)}</span>
          <span class="poster-event-time">${escapeHtml(formatTimeLabel(event))}</span>
          <span class="poster-event-note">${escapeHtml(note)}</span>
          <span class="poster-location">${pinSvg()}${escapeHtml(location)}</span>
        </section>
      `;
      })
      .join("");
  }

  const notes = state.notes.map((note) => note.trim()).filter(Boolean);
  els.previewNotes.classList.toggle("is-hidden", notes.length === 0);
  els.previewNotes.innerHTML = notes
    .map((note) => `<p class="poster-note">※ ${escapeHtml(note)}</p>`)
    .join("");
  layoutPoster();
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
    note: card.querySelector('[data-field="note"]').value.trim(),
  }));
  state.notes = [...els.noteList.querySelectorAll(".note-card")].map((card) =>
    card.querySelector('[data-field="note"]').value
  );
  saveState();
  renderPoster();
}

let pendingSave = null;

function posterFileName() {
  const safeTitle = (state.title || "活動海報").replaceAll(/[\\/:*?"<>|]/g, "");
  return `${safeTitle}.png`;
}

function isMobileSave() {
  return (
    window.matchMedia("(hover: none) and (pointer: coarse)").matches ||
    /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
  );
}

function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    if (typeof canvas.toBlob === "function") {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("無法產生圖片"));
      }, "image/png");
      return;
    }

    try {
      const dataUrl = canvas.toDataURL("image/png");
      const body = dataUrl.split(",", 2)[1];
      const bytes = Uint8Array.from(atob(body), (char) => char.charCodeAt(0));
      resolve(new Blob([bytes], { type: "image/png" }));
    } catch (err) {
      reject(err);
    }
  });
}

function triggerDownload(url, filename) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function closeSaveSheet() {
  const sheet = document.getElementById("save-sheet");
  const image = document.getElementById("save-sheet-image");
  sheet.hidden = true;
  image.removeAttribute("src");
  if (pendingSave?.url) URL.revokeObjectURL(pendingSave.url);
  pendingSave = null;
}

function openSaveSheet(file, url) {
  pendingSave = { file, url, filename: file.name };
  const sheet = document.getElementById("save-sheet");
  const image = document.getElementById("save-sheet-image");
  image.src = url;
  sheet.hidden = false;
}

async function sharePendingSave() {
  if (!pendingSave) return;
  const { file, url, filename } = pendingSave;
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }
  triggerDownload(url, filename);
}

async function renderPosterBlob() {
  const holder = document.createElement("div");
  holder.className = "poster-export-holder";

  try {
    await document.fonts.ready;
    const poster = document.getElementById("poster");
    layoutPoster();
    const clone = poster.cloneNode(true);
    clone.removeAttribute("id");
    clone.style.transform = "none";
    holder.style.height = `${poster.offsetHeight}px`;
    holder.appendChild(clone);
    document.body.appendChild(holder);

    const canvas = await html2canvas(clone, {
      scale: 2,
      backgroundColor: "#d7eef8",
      useCORS: true,
      logging: false,
      scrollX: 0,
      scrollY: 0,
    });

    return canvasToBlob(canvas);
  } finally {
    holder.remove();
  }
}

async function downloadPoster() {
  const button = document.getElementById("btn-download");
  const originalLabel = button.textContent;
  button.disabled = true;
  button.textContent = "產生中…";

  try {
    const blob = await renderPosterBlob();
    const filename = posterFileName();
    const file = new File([blob], filename, { type: "image/png" });
    const url = URL.createObjectURL(blob);

    if (isMobileSave()) {
      openSaveSheet(file, url);
      return;
    }

    triggerDownload(url, filename);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  } finally {
    button.disabled = false;
    button.textContent = originalLabel;
  }
}

function layoutPoster() {
  const poster = document.getElementById("poster");
  const frame = poster.querySelector(".poster-frame");
  const decorations = [...frame.querySelectorAll(".deco")];
  poster.style.height = `${POSTER_MIN_HEIGHT}px`;
  decorations.forEach((deco) => {
    deco.style.display = "none";
  });
  const extra = Math.max(0, frame.scrollHeight - frame.clientHeight);
  decorations.forEach((deco) => {
    deco.style.display = "";
  });
  poster.style.height = `${POSTER_MIN_HEIGHT + extra}px`;
  fitPoster();
}

function fitPoster() {
  const stage = document.getElementById("poster-scale");
  const poster = document.getElementById("poster");
  const scale = stage.clientWidth / POSTER_WIDTH;
  poster.style.transform = `scale(${scale})`;
  stage.style.height = `${poster.offsetHeight * scale}px`;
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

  document.getElementById("btn-add-note").addEventListener("click", () => {
    state.notes.push("");
    saveState();
    renderEditor();
    renderPoster();
  });

  document.getElementById("btn-sample").addEventListener("click", () => {
    state = normalizeState(structuredClone(SAMPLE));
    saveState();
    renderEditor();
    renderPoster();
  });

  document.getElementById("btn-reset").addEventListener("click", () => {
    state = defaultPosterState();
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

  els.noteList.addEventListener("click", (event) => {
    const card = event.target.closest(".note-card");
    if (!card) return;
    const index = Number(card.dataset.index);
    if (event.target.closest("[data-remove]")) {
      state.notes.splice(index, 1);
    } else if (event.target.closest('[data-move="up"]') && index > 0) {
      [state.notes[index - 1], state.notes[index]] = [state.notes[index], state.notes[index - 1]];
    } else if (event.target.closest('[data-move="down"]') && index < state.notes.length - 1) {
      [state.notes[index + 1], state.notes[index]] = [state.notes[index], state.notes[index + 1]];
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

  document.getElementById("btn-save-share").addEventListener("click", () => {
    sharePendingSave().catch((err) => {
      console.error(err);
      alert("分享失敗，請長按圖片儲存。");
    });
  });
  document.getElementById("btn-save-close").addEventListener("click", closeSaveSheet);
  document.getElementById("btn-save-close-2").addEventListener("click", closeSaveSheet);
  document.getElementById("save-sheet").addEventListener("click", (event) => {
    if (event.target.id === "save-sheet") closeSaveSheet();
  });

  document.getElementById("btn-print").addEventListener("click", () => window.print());
  window.addEventListener("resize", fitPoster);
}

renderEditor();
renderPoster();
bindEvents();
layoutPoster();
document.fonts.ready.then(layoutPoster);
