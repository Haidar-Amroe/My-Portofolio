"use strict";
const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const currentPage = document.body.dataset.page;
const projectCaseKeys = new Set([
  "heldkarp",
  "medical",
  "vct",
  "chaoscrt",
  "retail",
  "tasktics",
  "chess",
  "mathgame",
]);
const pageFiles = {
  home: "index.html",
  projects: "projects.html",
  experiments: "experiments.html",
  contact: "contact.html",
};
const sectionOwners = {
  home: "home",
  journey: "home",
  skills: "home",
  projects: "projects",
  about: "projects",
  learning: "projects",
  playground: "experiments",
  "coding-lab": "experiments",
  notes: "experiments",
  contact: "contact",
};
const sectionAliases = {
  beranda: "home",
  proyek: "projects",
  tentang: "about",
  experiments: "playground",
  eksperimen: "playground",
  kontak: "contact",
};
function normalizeSection(id) {
  return sectionAliases[id] || id;
}
// Native page navigation, with a short exit animation for normal clicks.
// No interception of new-tab shortcuts, external links, or in-page anchors.
let pageNavigating = false;
function navigatePage(target) {
  const url = String(target);
  if (pageNavigating) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    location.assign(url);
    return;
  }
  pageNavigating = true;
  root.classList.add("page-leaving");
  if (window.portfolioMotion?.leavePage(() => location.assign(url))) return;
  window.setTimeout(() => location.assign(url), 160);
}
window.addEventListener("pageshow", () => {
  pageNavigating = false;
  root.classList.remove("page-leaving");
});
document.addEventListener("click", (e) => {
  if (
    e.defaultPrevented ||
    e.button !== 0 ||
    e.ctrlKey ||
    e.metaKey ||
    e.shiftKey ||
    e.altKey
  )
    return;
  const link = e.target.closest("a[data-route]");
  if (
    !link ||
    link.hasAttribute("download") ||
    (link.target && link.target !== "_self")
  )
    return;
  const owner = sectionOwners[link.dataset.route];
  if (!owner || owner === currentPage) return;
  e.preventDefault();
  navigatePage(link.href);
});
function sectionURL(id, extra = {}) {
  id = normalizeSection(id);
  const page = sectionOwners[id];
  if (!page) return null;
  const url = new URL(pageFiles[page], location.href);
  if (location.protocol === "file:")
    url.searchParams.set(
      "theme",
      root.dataset.theme === "dark" ? "dark" : "light",
    );
  Object.entries(extra).forEach(([key, value]) =>
    url.searchParams.set(key, value),
  );
  if (
    !(
      (page === "home" && id === "home") ||
      (page === "projects" && id === "about") ||
      (page === "experiments" && id === "playground") ||
      (page === "contact" && id === "contact")
    )
  )
    url.hash = id;
  return url;
}
function updateNavigationTheme() {
  if (location.protocol !== "file:") return;
  $$("a[data-route]").forEach((a) => {
    const target = a.dataset.route;
    if (
      sectionOwners[target] === currentPage &&
      document.getElementById(target)
    ) {
      a.href = "#" + target;
      return;
    }
    const url = sectionURL(target);
    if (url) a.href = url.href;
  });
}
// Theme and navigation
const themeBtn = $("#theme-toggle");
let themeTransitionTimer;
function applyTheme(mode, animate = false) {
  const changed = root.dataset.theme !== mode;
  const motion = animate && changed && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (motion) {
    clearTimeout(themeTransitionTimer);
    root.classList.add("theme-transition");
    themeTransitionTimer = setTimeout(() => root.classList.remove("theme-transition"), 350);
  }
  root.dataset.theme = mode;
  document.querySelector("meta[name=theme-color]").content =
    mode === "dark" ? "#0A1B33" : "#F7F3E8";
  themeBtn.setAttribute(
    "aria-label",
    mode === "dark" ? "Ganti ke tema terang" : "Ganti ke tema gelap",
  );
  themeBtn.innerHTML =
    mode === "dark"
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.9 13.3a9 9 0 0 1-10.2-10.2 9 9 0 1 0 10.2 10.2Z"/></svg>';
  try {
    localStorage.setItem("haidar-theme-sand", mode);
  } catch (_) {}
  if (location.protocol === "file:") {
    try {
      const url = new URL(location.href);
      url.searchParams.set("theme", mode);
      window.history.replaceState(window.history.state, "", url.href);
    } catch (_) {}
    updateNavigationTheme();
  }
  if (motion)
    themeBtn.querySelector("svg")?.animate?.(
      [
        { transform: "rotate(-35deg) scale(.7)", opacity: 0.25 },
        { transform: "rotate(0) scale(1)", opacity: 1 },
      ],
      { duration: 280, easing: "ease-out" },
    );
}
let storedTheme = "";
try {
  storedTheme = localStorage.getItem("haidar-theme-sand") || "";
} catch (_) {}
const themeParam = new URLSearchParams(location.search).get("theme");
const isReload =
  performance.getEntriesByType("navigation")[0]?.type === "reload";
applyTheme(
  location.protocol === "file:" &&
    ["dark", "light"].includes(themeParam) &&
    !(isReload && storedTheme)
    ? themeParam
    : storedTheme === "dark"
      ? "dark"
      : "light",
);
themeBtn.addEventListener("click", () => {
  applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
});
updateNavigationTheme();
const menuBtn = $("#menu-toggle"),
  nav = $("#nav-links");
function closeMenu() {
  nav.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-label", "Buka navigasi");
}
menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Tutup navigasi" : "Buka navigasi");
});
$$("#nav-links a").forEach((a) => a.addEventListener("click", closeMenu));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeMenu();
});
// The active navigation item is set by the HTML page, not by scroll position.
// Support older bookmarks from the original single-page portfolio.
const initialHash = location.hash.slice(1);
const legacyOwner = sectionOwners[initialHash];
if (
  initialHash &&
  legacyOwner &&
  legacyOwner !== currentPage &&
  currentPage === "home"
) {
  const target = sectionURL(initialHash);
  if (target) location.replace(target.href);
}
// Notifications and profile summary (not a formal CV).
let toastTimer;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2700);
}
async function copyText(value, button) {
  let copied = false;
  try {
    await navigator.clipboard.writeText(value);
    copied = true;
  } catch (_) {
    const t = document.createElement("textarea");
    t.value = value;
    t.style.cssText = "position:fixed;left:-9999px;top:0";
    (button?.closest("dialog[open]") || document.body).append(t);
    t.select();
    try {
      copied = document.execCommand("copy");
    } catch (_) {
    } finally {
      t.remove();
      button?.focus({ preventScroll: true });
    }
  }
  if (!copied) {
    toast("Salin manual: " + value);
    return;
  }
  toast("Tersalin ke clipboard.");
  if (button) {
    if (!button.dataset.originalLabel)
      button.dataset.originalLabel = button.textContent;
    clearTimeout(button.copyTimer);
    button.textContent = "Tersalin ✓";
    button.classList.add("copied");
    button.copyTimer = setTimeout(() => {
      button.textContent = button.dataset.originalLabel;
      button.classList.remove("copied");
    }, 1800);
  }
}
function copyUsername() {
  return copyText("Haidar-Amroe", $("#copy-username"));
}
$$("[data-copy]").forEach((button) =>
  button.addEventListener("click", () => copyText(button.dataset.copy, button)),
);
function downloadProfile() {
  downloadCv();
}
$$("[data-download-profile]").forEach((b) =>
  b.addEventListener("click", downloadProfile),
);
// Interactive terminal
const output = $("#terminal-output"),
  input = $("#terminal-input");
const terminalHistoryKey = "haidar-terminal-history-v1";
const terminalReduced = matchMedia("(prefers-reduced-motion: reduce)");
function loadTerminalHistory() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(terminalHistoryKey) || "[]");
    if (Array.isArray(saved))
      return saved.filter((item) => typeof item === "string" && item.length > 0 && item.length <= 100).slice(-40);
  } catch (_) {}
  return [];
}
let history = output && input ? loadTerminalHistory() : [],
  historyIndex = history.length,
  historyDraft = "";
function rememberCommand(value) {
  history.push(value);
  if (history.length > 40) history = history.slice(-40);
  historyIndex = history.length;
  historyDraft = "";
  try { sessionStorage.setItem(terminalHistoryKey, JSON.stringify(history)); } catch (_) {}
}
function appendTerminalLog(line) {
  output.append(line);
  output.scrollTop = output.scrollHeight;
}
function terminalLine(parent, text, index, link) {
  const row = document.createElement("span");
  row.className = "term-line";
  row.style.setProperty("--term-delay", Math.min(index * 28, 196) + "ms");
  if (link) row.append(link);
  else row.textContent = text || "\u00a0";
  parent.append(row);
}
function termPrint(str, kind = "") {
  const line = document.createElement("span");
  line.className = "term-log" + (kind ? " " + kind : "");
  // All text is added immediately; only its visual entrance is staggered.
  if (!terminalReduced.matches && str.includes("\n") && kind !== "cmd") {
    line.classList.add("term-stagger");
    str.split("\n").forEach((text, index) => terminalLine(line, text, index));
  } else line.textContent = str;
  appendTerminalLog(line);
}
const terminalProjects = [
  ["heldkarp", "Held-Karp MCOP Route Planning"],
  ["medical", "FATISDA Medical Center"],
  ["vct", "VCT Pacific 2026 Database Mockup"],
  ["chaoscrt", "ChaosCRT - Image Cryptography"],
  ["retail", "Retail Shop Management"],
  ["tasktics", "Tasktics"],
  ["chess", "Digital Chess Timer"],
  ["mathgame", "Math Games Adventure"],
];
function termProjects() {
  const log = document.createElement("span");
  log.className = "term-log term-stagger";
  terminalLine(log, "Featured projects:", 0);
  terminalProjects.forEach(([key, title], index) => {
    const link = document.createElement("a");
    link.className = "term-project-link";
    link.href = sectionURL("projects", { case: key }).href;
    link.textContent = "  " + String(index + 1).padStart(2, "0") + " " + title + " \u2197";
    link.addEventListener("click", (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openCase(key);
    });
    terminalLine(log, "", index + 1, link);
  });
  terminalLine(log, "", terminalProjects.length + 1);
  terminalLine(log, "Pilih proyek atau ketik go projects.", terminalProjects.length + 2);
  appendTerminalLog(log);
}
function termWelcome() {
  output.replaceChildren();
  termPrint("Welcome to my portfolio.", "accent terminal-type");
  termPrint("Muhammad Haidar Amru • Informatics, UNS");
  termPrint("");
  termPrint(
    "Ketik help untuk menjelajahi informasi,\natau gunakan shortcut di bawah.",
  );
  termPrint("");
  termPrint("Ready for input.", "accent");
}
function scrollToSection(id) {
  id = normalizeSection(id);
  const target = document.getElementById(id);
  if (target) {
    if (!window.portfolioMotion?.scrollTo(target)) {
      target.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
    }
    try {
      window.history.replaceState(window.history.state, "", "#" + id);
    } catch (_) {}
    return;
  }
  const url = sectionURL(id);
  if (url) navigatePage(url.href);
}
const openGitHub = () =>
  window.open(
    "https://github.com/Haidar-Amroe",
    "_blank",
    "noopener,noreferrer",
  );
const openInstagram = () =>
  window.open(
    "https://www.instagram.com/haidar_amroe/",
    "_blank",
    "noopener,noreferrer",
  );
const commands = {
  help: () =>
    termPrint(
      "Available commands:\n  whoami     identitas singkat\n  projects   proyek pilihan\n  skills     technical toolbox\n  learning   arah belajar\n  journey    perjalanan akademik\n  interests  bidang yang diminati\n  experience pengalaman & kolaborasi\n  playground eksperimen proyek\n  labs       coding labs\n  notes      catatan developer\n  palette    navigasi cepat\n  github     buka GitHub\n  instagram  buka Instagram\n  cv         unduh CV ringkas\n  contact    cara menghubungi\n  go <page>  navigasi halaman / section\n  clear      bersihkan terminal\n  sudo hire me  surprise",
    ),
  whoami: () =>
    termPrint(
      "Muhammad Haidar Amru\nInformatics student at UNS, FATISDA.\nInterested in software development, algorithms, and problem solving.",
    ),
  projects: termProjects,
  skills: () =>
    termPrint(
      "Projects: C, Python, HTML, CSS, Git.\nAcademic practice: Java, C++, Kotlin, JavaScript, SQL, Java Swing.\nExploration: React, Next.js, API & database.\n\nKetik go skills untuk toolbox.",
    ),
  learning: () =>
    termPrint(
      "Learning direction:\n- Modern JavaScript & React/Next.js\n- API and databases\n- Software design fundamentals\n\nKetik go learning untuk melihat section.",
    ),
  journey: () =>
    termPrint(
      "Programming fundamentals → Informatika UNS → academic projects → future exploration.\n\nKetik go journey untuk timeline.",
    ),
  interests: () =>
    termPrint(
      "Software engineering fundamentals\nAlgorithm design & complexity\nInteractive web experiences",
    ),
  experience: () =>
    termPrint(
      "Team project: Held–Karp (implementation, tests, scalability & article).\nCampus collaboration: communication of SCOPE webinar information.\n\nKetik go about untuk membaca lebih lanjut.",
    ),
  playground: () =>
    termPrint(
      "MarginGuard AI (concept)\nMy Story (web exploration)\nNEXUS (limited contribution)\n\nKetik go playground untuk melihat detail.",
    ),
  github: () => {
    termPrint("https://github.com/Haidar-Amroe", "accent");
    openGitHub();
  },
  instagram: () => {
    termPrint("Instagram: @haidar_amroe", "accent");
    openInstagram();
  },
  labs: () =>
    termPrint(
      "Coding Lab: Sorting, BFS, Linked List, Complexity, Boolean Logic.\nKetik go coding-lab untuk mencoba.",
    ),
  notes: () =>
    termPrint(
      "Developer Notes: DP/TSP, Pointers & Linked Lists, Java Thread Synchronization.\nKetik go notes untuk membaca.",
    ),
  palette: () => openPalette(),
  cv: () => {
    termPrint(
      "Mengunduh CV ringkas yang dapat ditinjau dan dicetak.",
      "accent",
    );
    downloadProfile();
  },
  contact: () =>
    termPrint(
      "Email: haidaramru@student.uns.ac.id\nGitHub: Haidar-Amroe\nInstagram: @haidar_amroe\nKetik github atau instagram untuk membuka profil, atau go contact.",
    ),
  clear: () => output.replaceChildren(),
  "sudo hire me": () =>
    termPrint(
      "Permission granted. :)\nStill learning, ready to collaborate.\nThank you for exploring!",
      "accent",
    ),
};
const allCommands = [
  ...Object.keys(commands),
  "go home",
  "go projects",
  "go about",
  "go learning",
  "go journey",
  "go skills",
  "go playground",
  "go coding-lab",
  "go notes",
  "go contact",
  "go experiments",
];
function executeCommand(raw) {
  const cmd = raw.trim().toLowerCase().replace(/\s+/g, " ");
  if (!cmd) return;
  rememberCommand(raw.trim());
  termPrint("❯ " + raw.trim(), "cmd");
  if (Object.hasOwn(commands, cmd)) {
    commands[cmd]();
    return;
  }
  if (cmd.startsWith("go ")) {
    const page = normalizeSection(cmd.slice(3));
    if (Object.hasOwn(sectionOwners, page)) {
      termPrint("Navigating to /" + page + "...", "accent");
      scrollToSection(page);
      return;
    }
  }
  termPrint("Command not found: " + cmd, "error");
  printCommandSuggestions(cmd);
}
// Prefix completion plus a small edit-distance search for common typos.
function commandMatches(value) {
  const query = value.toLowerCase();
  if (!query || allCommands.includes(query)) return [];
  return allCommands.filter((command) => command.startsWith(query));
}
function editDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const old = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = old;
    }
  }
  return row[b.length];
}
function suggestCommands(query) {
  const limit = Math.max(1, Math.min(3, Math.ceil(query.length / 3)));
  return allCommands
    .map((command) => ({ command, score: command.startsWith(query) ? 0 : editDistance(query, command) }))
    .filter(({ score }) => score <= limit)
    .sort((a, b) => a.score - b.score || a.command.length - b.command.length)
    .slice(0, 3)
    .map(({ command }) => command);
}
let updateTerminalCompletion = () => {};
function fillTerminalCommand(command) {
  input.value = command;
  input.focus({ preventScroll: true });
  input.setSelectionRange(command.length, command.length);
  updateTerminalCompletion();
}
function printCommandSuggestions(query) {
  const suggestions = suggestCommands(query);
  if (!suggestions.length) { termPrint("Ketik help untuk bantuan."); return; }
  const log = document.createElement("span");
  log.className = "term-log term-suggestions";
  log.append(document.createTextNode("Mungkin maksudmu: "));
  suggestions.forEach((command) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = command;
    button.addEventListener("click", () => fillTerminalCommand(command));
    log.append(button);
  });
  appendTerminalLog(log);
}
if (output && input) {
  const form = $("#terminal-form");
  const wrap = document.createElement("span");
  wrap.className = "terminal-input-wrap";
  input.before(wrap);
  wrap.append(input);
  const ghost = document.createElement("span");
  ghost.className = "terminal-ghost";
  ghost.setAttribute("aria-hidden", "true");
  ghost.hidden = true;
  const ghostPrefix = document.createElement("span");
  ghostPrefix.className = "terminal-ghost-prefix";
  const ghostTail = document.createElement("span");
  ghost.append(ghostPrefix, ghostTail);
  wrap.append(ghost);
  const hint = $(".terminal-hint");
  hint.id = "terminal-completion-hint";
  input.setAttribute("aria-describedby", hint.id);
  const complete = document.createElement("button");
  complete.type = "button";
  complete.className = "terminal-completion";
  complete.hidden = true;
  hint.append(complete);
  let candidate = "";
  updateTerminalCompletion = () => {
    const atEnd = input.selectionStart === input.value.length && input.selectionEnd === input.value.length;
    const matches = commandMatches(input.value);
    candidate = atEnd && matches.length === 1 ? matches[0] : "";
    ghost.hidden = !candidate || document.activeElement !== input;
    ghostPrefix.textContent = input.value;
    ghostTail.textContent = candidate ? candidate.slice(input.value.length) : "";
    complete.hidden = !candidate;
    complete.textContent = candidate ? "Lengkapi: " + candidate : "";
    wrap.classList.toggle("terminal-idle", !input.value && document.activeElement !== input);
  };
  complete.addEventListener("click", () => { if (candidate) fillTerminalCommand(candidate); });
  ["input", "focus", "blur", "click", "select", "keyup"].forEach((event) =>
    input.addEventListener(event, updateTerminalCompletion),
  );
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const value = input.value;
    input.value = "";
    updateTerminalCompletion();
    executeCommand(value);
  });
  $$("[data-cmd]").forEach((b) =>
    b.addEventListener("click", () => executeCommand(b.dataset.cmd)),
  );
  $("#clear-terminal").addEventListener("click", () => {
    output.replaceChildren();
    termPrint("Terminal cleared. Ketik help.", "accent");
  });
  input.addEventListener("keydown", (e) => {
    if (e.isComposing) return;
    if (e.key === "ArrowUp" && history.length) {
      e.preventDefault();
      if (historyIndex === history.length) historyDraft = input.value;
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex];
    } else if (e.key === "ArrowDown" && history.length) {
      e.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = historyIndex === history.length ? historyDraft : history[historyIndex];
    } else if ((e.key === "Tab" && !e.shiftKey || e.key === "ArrowRight" && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) && candidate) {
      e.preventDefault();
      fillTerminalCommand(candidate);
    }
    updateTerminalCompletion();
  });
  termWelcome();
  updateTerminalCompletion();
}
// Project filtering and demos
// A user-triggered filter takes ownership of the cards from the scroll reveal.
let finishBentoReveal = () => {};
function initProjectFilters() {
  const grid = $("#project-grid");
  if (!grid) return;
  const buttons = $$(".filter"),
    cards = $$(".project-card", grid);
  const status = $("#project-filter-status"),
    empty = $("#empty-projects");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const active = new Map();
  let requested =
    buttons.find((b) => b.getAttribute("aria-pressed") === "true")?.dataset
      .filter || "all";

  const matchesFilter = (card, filter) =>
    filter === "all" || card.dataset.category.split(/\s+/).includes(filter);
  function render(filter) {
    let count = 0;
    cards.forEach((card) => {
      const show = matchesFilter(card, filter);
      card.hidden = !show;
      if (show) count++;
    });
    empty.hidden = count !== 0;
    grid.classList.toggle("single-result", count === 1);
    grid.classList.toggle("is-filtered", filter !== "all");
    if (status)
      status.textContent = count
        ? count + " proyek"
        : "Tidak ada proyek di kategori ini.";
  }
  function syncBusy() {
    grid.setAttribute("aria-busy", String(active.size !== 0));
  }
  function clearCard(card) {
    const exiting = card.classList.contains("filter-exiting");
    if (exiting) {
      card.hidden = !matchesFilter(card, requested);
      card.inert = false;
      card.removeAttribute("aria-hidden");
      ["left", "top", "width", "height"].forEach((property) =>
        card.style.removeProperty(property),
      );
    }
    card.classList.remove("filter-flip", "filter-exiting");
  }
  function settleAnimations() {
    for (const [card, animation] of active) {
      animation.cancel();
      clearCard(card);
    }
    active.clear();
    syncBusy();
  }
  function animateCard(card, keyframes, options) {
    try {
      const animation = card.animate(keyframes, { fill: "both", ...options });
      active.set(card, animation);
      const complete = () => {
        // A rapid filter click may already have replaced this animation.
        if (active.get(card) !== animation) return;
        active.delete(card);
        animation.cancel();
        clearCard(card);
        syncBusy();
      };
      animation.finished.then(complete, complete);
    } catch (_) {
      clearCard(card);
    }
  }
  function measure(card) {
    const rect = card.getBoundingClientRect();
    return {
      left: rect.left, top: rect.top, width: rect.width, height: rect.height,
      opacity: Number.parseFloat(getComputedStyle(card).opacity) || 0,
    };
  }

  function select(button) {
    const next = button.dataset.filter;
    if (next === requested) return;
    const animate = !reduced.matches && cards.every((card) => typeof card.animate === "function");
    // FIRST: sample the currently visible positions, including an interrupted FLIP.
    cards.forEach((card) => finishBentoReveal(card));
    const first = new Map();
    if (animate)
      cards.filter((card) => !card.hidden).forEach((card) => {
        const box = measure(card);
        if (box.width > 0 && box.height > 0) first.set(card, box);
      });
    settleAnimations();

    const focused = document.activeElement;
    if (cards.some((card) => !matchesFilter(card, next) && card.contains(focused)))
      button.focus({ preventScroll: true });
    requested = next;
    buttons.forEach((b) =>
      b.setAttribute("aria-pressed", String(b === button)),
    );
    // LAST: update the real grid in one step, keeping its existing responsive rules.
    render(next);
    if (!animate) return;
    const visible = cards.filter((card) => !card.hidden);
    visible.forEach((card) => card.classList.add("filter-flip"));
    const last = new Map(visible.map((card) => [card, measure(card)]));
    const gridRect = grid.getBoundingClientRect();
    const ease = "cubic-bezier(0.22, 1, 0.36, 1)";

    // INVERT + PLAY: retained cards travel from the previous box to the new one.
    let entering = 0;
    visible.forEach((card) => {
      const from = first.get(card), to = last.get(card);
      if (!to.width || !to.height) { clearCard(card); return; }
      if (from) {
        const dx = from.left - to.left, dy = from.top - to.top;
        const sx = from.width / to.width, sy = from.height / to.height;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.01 &&
            Math.abs(sy - 1) < 0.01 && from.opacity > 0.99) {
          clearCard(card);
          return;
        }
        animateCard(card, [
          { transform: "translate(" + dx + "px, " + dy + "px) scale(" + sx + ", " + sy + ")", opacity: from.opacity },
          { transform: "translate(0px, 0px) scale(1, 1)", opacity: 1 },
        ], { duration: 340, easing: ease });
      } else {
        animateCard(card, [
          { transform: "translateY(10px) scale(.98)", opacity: 0 },
          { transform: "translateY(0px) scale(1)", opacity: 1 },
        ], { duration: 280, delay: Math.min(entering++, 3) * 25, easing: ease });
      }
    });

    // Outgoing cards fade at their old position without occupying a grid cell.
    // Reuse the real nodes so interactive previews never acquire duplicate IDs.
    first.forEach((from, card) => {
      if (matchesFilter(card, next) || from.opacity < 0.01 || !("inert" in card)) return;
      card.classList.add("filter-flip", "filter-exiting");
      card.inert = true;
      card.setAttribute("aria-hidden", "true");
      card.style.left = (from.left - gridRect.left - grid.clientLeft) + "px";
      card.style.top = (from.top - gridRect.top - grid.clientTop) + "px";
      card.style.width = from.width + "px";
      card.style.height = from.height + "px";
      card.hidden = false;
      animateCard(card, [
        { transform: "translateY(0px) scale(1)", opacity: from.opacity },
        { transform: "translateY(-6px) scale(.98)", opacity: 0 },
      ], { duration: 180, easing: "ease-out" });
    });
    syncBusy();
  }

  buttons.forEach((button) =>
    button.addEventListener("click", () => select(button)),
  );
  // Settle cleanly on viewport changes, reduced-motion changes or BFCache exit.
  window.addEventListener("resize", settleAnimations, { passive: true });
  window.addEventListener("pagehide", settleAnimations);
  reduced.addEventListener("change", () => { if (reduced.matches) settleAnimations(); });
}
initProjectFilters();
const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");
function updateMargin() {
  const cost = Number($("#margin-slider").value);
  $("#cost-label").textContent = "Biaya " + rupiah(cost);
  $("#margin-value").textContent =
    (((20000 - cost) / 20000) * 100).toLocaleString("id-ID", {
      maximumFractionDigits: 1,
    }) + "%";
}
if ($("#margin-slider")) {
  $("#margin-slider").addEventListener("input", updateMargin);
  updateMargin();
}
// Case study details, kept honest about results and ownership.
const caseStudies = {
  heldkarp: {
    type: "Academic · Team project",
    title: "Held–Karp Route Planning",
    summary:
      "Implementasi dynamic programming untuk Travelling Salesman Problem (TSP).",
    tags: ["Python", "Dynamic Programming", "TSP", "Algorithm Testing"],
    blocks: [
      [
        "Problem",
        "TSP mencari tur yang mengunjungi seluruh titik dan kembali ke titik awal dengan biaya minimum. Proyek ini mengeksplorasi algoritma Held–Karp sebagai pendekatan exact berbasis dynamic programming.",
      ],
      [
        "My contributions",
        [
          "Membuat skrip implementasi algoritma Held–Karp.",
          "Menguji skalabilitas algoritma terhadap perubahan ukuran masukan.",
          "Melakukan pengujian hasil implementasi.",
          "Menyusun keseluruhan Bab III artikel proyek.",
        ],
      ],
      [
        "Approach",
        "Mendefinisikan subproblem berdasarkan himpunan kota yang sudah dikunjungi dan kota terakhir, lalu menggunakan hasil subproblem sebelumnya untuk menentukan biaya minimum.",
      ],
      [
        "What I learned",
        "Dynamic programming, analisis kompleksitas, pengujian algoritma, serta evaluasi keterbatasan performa metode exact.",
      ],
      [
        "Evidence",
        "Kode dan dokumentasi tim tersedia di repositori. Demo rute pada kartu adalah ilustrasi, bukan hasil eksekusi atau data benchmark.",
      ],
    ],
    links: [
      [
        "Buka repositori",
        "https://github.com/RosyidAl/Projek-Akhir-Desain-dan-Analisis-Algoritma",
      ],
    ],
  },
  medical: {
    type: "Academic · Programming project",
    title: "FATISDA Medical Center",
    summary: "Aplikasi konsol berbasis C untuk pengelolaan data pasien.",
    tags: ["C", "Pointer", "Linked List", "CLI"],
    blocks: [
      [
        "Problem",
        "Membuat program konsol yang dapat menyimpan dan mengelola data pasien melalui menu yang sederhana.",
      ],
      [
        "My contributions",
        [
          "Menyusun struktur menu untuk menambah, menampilkan, dan mencari data pasien.",
          "Mengimplementasikan pengelolaan data menggunakan pointer dan linked list.",
          "Mengembangkan fitur pemeriksaan kondisi berdasarkan data yang dimasukkan.",
        ],
      ],
      [
        "What I learned",
        "Manajemen memori, traversal linked list, penggunaan pointer, dan pemecahan masalah dengan pemrograman prosedural.",
      ],
      [
        "Evidence",
        "Tampilan interaktif pada kartu hanya mensimulasikan menu dan tidak memuat data pasien nyata.",
      ],
    ],
  },
  margin: {
    type: "Competition concept · Team",
    title: "MarginGuard AI",
    summary:
      "Konsep yang membantu UMKM kuliner memahami dampak biaya bahan terhadap margin kontribusi.",
    tags: ["AI Agent", "Product Planning", "Concept"],
    blocks: [
      [
        "Problem",
        "Perubahan biaya bahan dapat memengaruhi profitabilitas usaha kuliner. Konsep ini mengeksplorasi cara menyajikan dampaknya dengan informasi yang mudah dipahami.",
      ],
      [
        "Exploration",
        "Simulasi pada kartu menghitung margin berdasarkan harga jual Rp20.000 dan biaya bahan yang dapat diubah. Angka ini hanya contoh ilustratif, bukan data usaha nyata atau output model AI.",
      ],
      [
        "Status",
        "Proyek lomba tim yang belum selesai. Repo berisi konsep dan dokumentasi; belum ada aplikasi, hasil PoC, atau deployment.",
      ],
    ],
  },
  mystory: {
    type: "Personal project · Web exploration",
    title: "My Story",
    summary: "Proyek HTML dan CSS untuk membuat mini portofolio personal.",
    tags: ["HTML", "CSS", "CSS Grid", "Flexbox", "Responsive Design"],
    blocks: [
      [
        "Goal",
        "Membuat website yang memperkenalkan diri melalui cerita, minat, dan perjalanan menuju Universitas Sebelas Maret.",
      ],
      [
        "Exploration",
        [
          "Semantic HTML, navigasi, section, dan footer.",
          "Grid dan flexbox untuk menyusun konten.",
          "Desain responsif serta interaksi scroll berbasis CSS.",
        ],
      ],
      [
        "What I learned",
        "Pentingnya struktur informasi, konsistensi visual, dan layout yang mudah diakses di berbagai ukuran layar.",
      ],
    ],
  },
  nexus: {
    type: "Side project · Limited contribution",
    title: "NEXUS PC Command Center",
    summary:
      "Konsep dasbor untuk memantau dan mengelola PC Windows melalui aplikasi pengendali Android.",
    tags: ["React", "TypeScript", "WebSocket"],
    blocks: [
      [
        "Overview",
        "Menampilkan ide monitoring, remote control, command relay, dan ringkasan status perangkat.",
      ],
      [
        "Contribution & ownership",
        "Sebagian besar pengembangan (sekitar 90% menurut penjelasan saya) dilakukan oleh kakak saya. Proyek ini ditampilkan sebagai proyek sampingan dengan kontribusi terbatas, tidak sebagai karya utama saya.",
      ],
      [
        "Preview",
        "Visual pada kartu merupakan concept preview, bukan koneksi ke perangkat nyata.",
      ],
    ],
  },
};
Object.assign(caseStudies, {
  vct: {
    type: "Academic · Basis Data",
    title: "VCT Pacific 2026 Database Mockup",
    summary:
      "Mockup database turnamen VALORANT VCT Pacific Stage 1 2026: tujuh tabel relasional, validasi roster, hasil pertandingan, statistik pemain, dan playoff.",
    tags: ["MySQL 8", "SQL", "Stored Procedure", "Trigger", "View"],
    blocks: [
      [
        "Problem",
        "Memodelkan pengelolaan turnamen VCT Pacific Stage 1 2026, dari data master tim dan pemain sampai hasil pertandingan dan statistik.",
      ],
      [
        "Database design",
        "Skema MySQL 8 memuat tujuh tabel yang dihubungkan dengan relasi, foreign key, constraint, dan indeks.",
      ],
      [
        "Implemented features",
        [
          "Stored procedure CRUD, finalisasi pertandingan, seeding playoff, dan diskualifikasi.",
          "Trigger memvalidasi roster dan statistik per map serta memperbarui skor seri.",
          "View untuk klasemen grup, peringkat MVP, dan statistik penggunaan agent.",
        ],
      ],
      [
        "Demo & evidence",
        "Repositori menyediakan skrip DDL, dummy data, routine, view, trigger, dan studi kasus simulasi. Ini database akademik, bukan database resmi penyelenggara turnamen.",
      ],
      [
        "Preview",
        "Relasi utama disederhanakan dari 01_ddl.sql. Tiga baris output SELECT di kartu berasal dari 02_dummy_data.sql; tidak ada koneksi database aktif.",
      ],
    ],
    links: [
      [
        "Skema SQL",
        "https://github.com/Haidar-Amroe/VCT-Pacific-2026-Database-Mockup/blob/main/sql/01_ddl.sql",
      ],
      [
        "Demo studi kasus",
        "https://github.com/Haidar-Amroe/VCT-Pacific-2026-Database-Mockup/blob/main/sql/08_demo_studi_kasus.sql",
      ],
      [
        "Dokumentasi",
        "https://github.com/Haidar-Amroe/VCT-Pacific-2026-Database-Mockup/blob/main/README.md",
      ],
      [
        "Repositori GitHub",
        "https://github.com/Haidar-Amroe/VCT-Pacific-2026-Database-Mockup",
      ],
    ],
  },
  chaoscrt: {
    type: "Academic · Matematika Diskrit II",
    title: "ChaosCRT — Image Cryptography",
    summary:
      "Aplikasi web enkripsi dan dekripsi citra yang menggabungkan Chaos Logistic Map untuk permutasi dengan Chinese Remainder Theorem untuk difusi.",
    tags: ["Python", "Flask", "Pillow", "CRT", "Logistic Map"],
    blocks: [
      [
        "Problem",
        "Mendemonstrasikan penerapan konsep Matematika Diskrit II untuk transformasi citra digital yang dapat dibalik.",
      ],
      [
        "Approach",
        [
          "Logistic Map menghasilkan urutan permutasi piksel secara deterministik.",
          "CRT dan invers modulo digunakan dalam difusi intensitas RGB.",
          "Engine Python diekspos melalui Flask API untuk enkripsi dan dekripsi; frontend menyediakan input gambar, preview, dan unduh.",
        ],
      ],
      [
        "Implementation notes",
        "Representasi PNG/RGBA digunakan untuk menyimpan bit ciphertext tambahan. Dokumentasi menjelaskan proses invers agar piksel awal dapat direkonstruksi persis.",
      ],
      [
        "Scope",
        "Prototipe kriptografi akademik, bukan algoritma yang telah diaudit atau direkomendasikan untuk melindungi data sensitif. Hasil round-trip diverifikasi pada sampel sintetis 144 × 96 piksel dengan parameter default dan fungsi asli logic_update.py; ini tidak membuktikan hasil semua citra atau keamanan.",
      ],
    ],
    links: [
      [
        "Engine Python",
        "https://github.com/Haidar-Amroe/Tugas-project-matematika-diskrit/blob/main/Engine/logic_update.py",
      ],
      [
        "Flask API",
        "https://github.com/Haidar-Amroe/Tugas-project-matematika-diskrit/blob/main/Engine/main_update.py",
      ],
      [
        "Dokumentasi",
        "https://github.com/Haidar-Amroe/Tugas-project-matematika-diskrit/blob/main/README.md",
      ],
      [
        "Demo web (tautan README)",
        "https://aplikasi-kriptografi-citra.vercel.app/",
      ],
      [
        "Repositori GitHub",
        "https://github.com/Haidar-Amroe/Tugas-project-matematika-diskrit",
      ],
    ],
  },
  retail: {
    type: "Academic · Struktur Data & Algoritma",
    title: "Retail Shop Management",
    summary:
      "Aplikasi POS konsol dengan antrean pelanggan FIFO, pencarian barang berdasarkan barcode, serta undo transaksi yang memulihkan stok.",
    tags: ["Java", "Queue", "Stack", "HashMap"],
    blocks: [
      [
        "Problem",
        "Menyusun alur layanan kasir dan transaksi ritel yang menjaga antrean, ketersediaan produk, dan riwayat item.",
      ],
      [
        "Data structures",
        [
          "Queue dengan LinkedList: pelanggan dipanggil FIFO.",
          "Stack: item terakhir dapat dibatalkan (LIFO) dan kuantitas dikembalikan ke persediaan.",
          "HashMap: pencarian barcode dan isi keranjang berdasarkan kunci.",
        ],
      ],
      [
        "Implementation",
        "Java console application menggunakan Java Standard Library, tanpa library tambahan. README mencatat 28 produk bawaan dan kategori tiket pelayanan.",
      ],
      [
        "Evidence",
        "Modul antrean, inventaris, dan transaksi disimpan terpisah sebagai source Java.",
      ],
      [
        "Try it",
        "Demo kecil menggunakan data produk 899006 dari InventoryData.java: stok awal 120, harga Rp3.500. Tambah/layani antrean dan scan/undo adalah adaptasi JavaScript dari konsep Java, bukan runtime Java.",
      ],
    ],
    links: [
      [
        "Sistem antrean",
        "https://github.com/Haidar-Amroe/Retail-Shop-Management/blob/main/RetailShopManagement/src/SistemAntrean.java",
      ],
      [
        "Transaksi",
        "https://github.com/Haidar-Amroe/Retail-Shop-Management/blob/main/RetailShopManagement/src/TransactionSystem.java",
      ],
      [
        "Dokumentasi",
        "https://github.com/Haidar-Amroe/Retail-Shop-Management/blob/main/README.md",
      ],
      [
        "Repositori GitHub",
        "https://github.com/Haidar-Amroe/Retail-Shop-Management",
      ],
    ],
  },
  tasktics: {
    type: "Academic · Pemrograman Berorientasi Objek",
    title: "Tasktics",
    summary:
      "Game JavaFX semi-idle yang mengubah penyelesaian tugas menjadi sumber daya untuk membangun pertahanan dan menghadapi wave berikutnya.",
    tags: ["Java 25", "JavaFX", "OOP", "Game Design", "Testing"],
    blocks: [
      [
        "Gameplay",
        "Pemain mencentang tugas untuk mendapat stok, membangun menara pertahanan, memulai wave, lalu melanjutkan progres yang disimpan.",
      ],
      [
        "Architecture",
        "JavaFX untuk UI, pemisahan Game, WaveManager, TaskManager dan SaveManager, serta launcher dan packaging Windows.",
      ],
      [
        "My contributions",
        [
          "Menyusun dan merevisi laporan.",
          "Menyiapkan dokumentasi teknis: flowchart, diagram kelas, dan cuplikan kode.",
          "Menjalankan sembilan skenario uji manual serta pemeriksaan otomatis -VerifyGame dan -Verify.",
        ],
      ],
      [
        "Evidence",
        "Pembagian kontribusi, desain game, matriks fitur/pengujian, source code, dan screenshot asli tersedia di repositori.",
      ],
    ],
    links: [
      [
        "Pembagian kontribusi",
        "https://github.com/Haidar-Amroe/tasktics/blob/main/kontribusi.txt",
      ],
      [
        "Game Design Document",
        "https://github.com/Haidar-Amroe/tasktics/blob/main/docs/GDD.md",
      ],
      [
        "Traceability & testing",
        "https://github.com/Haidar-Amroe/tasktics/blob/main/docs/traceability.md",
      ],
      [
        "Dokumentasi",
        "https://github.com/Haidar-Amroe/tasktics/blob/main/README.md",
      ],
      ["Repositori GitHub", "https://github.com/Haidar-Amroe/tasktics"],
    ],
  },
  chess: {
    type: "Academic · Sistem Digital",
    title: "Digital Chess Timer",
    summary:
      "Simulasi virtual jam catur berbasis rangkaian digital Logisim, dikembangkan untuk memenuhi spesifikasi tugas akhir Sistem Digital.",
    tags: ["Logisim", "Digital Logic", "Counter", "Simulation"],
    blocks: [
      [
        "Problem",
        "Memodelkan fungsi chess clock dalam sebuah rangkaian digital yang dapat disimulasikan.",
      ],
      [
        "Implementation",
        "Repositori menyimpan project Logisim dengan circuit utama Chess Digital Clock dan makalah perancangan sistem.",
      ],
      [
        "Attribution",
        "Proyek ini merupakan pengembangan kelompok dari digital-chess-timer oleh Aladeenb. Kredit logika dasar diberikan kepada pengembang asal; kelompok melakukan modifikasi untuk tugas akhir.",
      ],
      [
        "Evidence",
        "File .circ dan makalah lengkap tersedia pada repo. Kartu menampilkan cuplikan asli Gambar 3.7 dari makalah proyek (halaman PDF 23), bukan simulasi Logisim yang dijalankan di browser.",
      ],
    ],
    links: [
      [
        "File rangkaian Logisim",
        "https://github.com/Haidar-Amroe/digital-chess-timer/blob/main/Chess%20Digital%20Timer%20Kelompok%207.circ",
      ],
      [
        "Makalah",
        "https://github.com/Haidar-Amroe/digital-chess-timer/blob/main/Makalah%20Perancangan%20Rangkaian%20Virtual%20Jam%20Catur%20Digital.pdf",
      ],
      [
        "Dokumentasi",
        "https://github.com/Haidar-Amroe/digital-chess-timer/blob/main/README.md",
      ],
      [
        "Upstream — Aladeenb",
        "https://github.com/Aladeenb/digital-chess-timer",
      ],
      [
        "Repositori GitHub",
        "https://github.com/Haidar-Amroe/digital-chess-timer",
      ],
    ],
  },
  mathgame: {
    type: "Academic · Konsep Pemrograman",
    title: "Math Games Adventure",
    summary:
      "Game petualangan RPG konsol bertema gua misterius dengan tiga tahap tantangan matematika, sistem nyawa, dan leaderboard persisten.",
    tags: ["C", "CLI", "File Handling", "Bubble Sort"],
    blocks: [
      [
        "Concept",
        "Math Adventure: The Mysterious Cave menggabungkan storytelling dan tantangan matematika di terminal.",
      ],
      [
        "Game mechanics",
        [
          "Tiga tahap: aritmatika acak, soal yang dibaca dari file, dan teka-teki logika.",
          "Pemain mulai dengan tiga nyawa; jawaban yang salah mengurangi nyawa.",
          "Skor tertinggi disimpan dalam highscore.txt, diurutkan dengan Bubble Sort untuk lima peringkat.",
        ],
      ],
      [
        "Implementation",
        "Program C dengan file handling, validasi input, efek typewriter, dan transisi layar konsol.",
      ],
      [
        "Evidence",
        "Kode C serta berkas soal tahap dua dan tiga tersedia di repo. Kartu menampilkan loading screen asli pada dokumentasi proyek, halaman 1; bukan game yang dijalankan di browser.",
      ],
    ],
    links: [
      [
        "Source C",
        "https://github.com/Haidar-Amroe/Math-Games-Adventure/blob/main/src/game.c",
      ],
      [
        "Soal Stage 2",
        "https://github.com/Haidar-Amroe/Math-Games-Adventure/blob/main/src/STAGE%202.txt",
      ],
      [
        "Dokumentasi",
        "https://github.com/Haidar-Amroe/Math-Games-Adventure/blob/main/README.md",
      ],
      [
        "Repositori GitHub",
        "https://github.com/Haidar-Amroe/Math-Games-Adventure",
      ],
    ],
  },
});
caseStudies.medical.links = [
  ["Source code", "https://github.com/Haidar-Amroe/FATISDA-MEDICAL-CENTER"],
];
// Verified source repositories for the smaller playground projects.
caseStudies.margin.links = [["GitHub repository", "https://github.com/Haidar-Amroe/Cihuy-GDGOC-IPB"]];
caseStudies.mystory.links = [["GitHub repository", "https://github.com/Haidar-Amroe/Haidar-Amroe.github.io"]];
caseStudies.nexus.links = [["GitHub repository", "https://github.com/Haidar-Amroe/nexus-command-center"]];
function dismissDialog(target) {
  if (!target?.open) return;
  if (!window.portfolioMotion?.closeDialog(target)) target.close();
}
const dialog = $("#case-dialog");
let previousFocus = null;
const caseGroups = [
  ["heldkarp", "chaoscrt", "vct", "tasktics", "retail", "medical", "chess", "mathgame"],
  ["margin", "mystory", "nexus"],
  ["note-dp", "note-pointers", "note-thread"],
];
function makeEl(tag, text, cls) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}
function openCase(key) {
  const c = caseStudies[key];
  if (!c) return;
  const owner = projectCaseKeys.has(key) ? "projects" : "experiments";
  if (owner !== currentPage) {
    const target = sectionURL(
      owner === "projects"
        ? "projects"
        : key.startsWith("note-")
          ? "notes"
          : "playground",
      { case: key },
    );
    if (target) navigatePage(target.href);
    return;
  }
  if (dialog.classList.contains("dialog-closing")) return;
  const switching = dialog.open;
  if (!switching) previousFocus = document.activeElement;
  $("#dialog-type").textContent = c.type;
  $("#dialog-title").textContent = c.title;
  $("#dialog-summary").textContent = c.summary;
  const body = $("#dialog-body");
  body.replaceChildren();
  const tags = makeEl("div", "", "tags");
  c.tags.forEach((t) => tags.append(makeEl("span", t, "pill")));
  body.append(tags);
  c.blocks.forEach(([heading, content]) => {
    const section = makeEl("section", "", "dialog-block");
    section.append(makeEl("h3", heading));
    if (Array.isArray(content)) {
      const list = makeEl("ul");
      content.forEach((x) => list.append(makeEl("li", x)));
      section.append(list);
    } else {
      section.append(makeEl("p", content));
    }
    body.append(section);
  });
  if (key === "heldkarp") addHeldKarpEvidence(body);
  if (c.links?.length) {
    const links = makeEl("div", "", "dialog-links");
    c.links.forEach(([title, url]) => {
      const a = makeEl("a", title + " ↗", "button");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
      links.append(a);
    });
    body.append(links);
  }
  const toolbar = makeEl("div", "", "case-toolbar");
  const share = makeEl("button", "Salin link", "button outline case-share");
  share.type = "button";
  share.onclick = () => {
    const target = sectionURL(owner === "projects" ? "projects" : key.startsWith("note-") ? "notes" : "playground", { case: key });
    if (target) copyText(target.href, share);
  };
  toolbar.append(share);
  const group = caseGroups.find((items) => items.includes(key)) || [key];
  const index = group.indexOf(key);
  const pagination = makeEl("div", "", "case-pagination");
  const previous = makeEl("button", "\u2190 Sebelumnya", "button outline");
  const next = makeEl("button", "Berikutnya \u2192", "button outline");
  previous.type = next.type = "button";
  previous.disabled = index === 0;
  next.disabled = index === group.length - 1;
  previous.onclick = () => openCase(group[index - 1]);
  next.onclick = () => openCase(group[index + 1]);
  const count = makeEl("span", (index + 1) + " / " + group.length, "case-count");
  pagination.append(previous, count, next);
  toolbar.append(pagination);
  body.append(toolbar);
  if (!switching) {
    dialog.showModal();
    window.portfolioMotion?.animateDialog(dialog);
  } else if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    body.animate?.([{ opacity: .45, transform: "translateY(5px)" }, { opacity: 1, transform: "none" }], { duration: 180, easing: "ease-out" });
  }
  dialog.scrollTop = 0;
  if (switching) {
    $("#dialog-title").setAttribute("tabindex", "-1");
    $("#dialog-title").focus({ preventScroll: true });
  } else $("#close-dialog").focus();
}
$$("[data-project]").forEach((b) =>
  b.addEventListener("click", () => openCase(b.dataset.project)),
);
$("#close-dialog").addEventListener("click", () => dismissDialog(dialog));
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) dismissDialog(dialog);
});
dialog.addEventListener("cancel", (e) => { e.preventDefault(); dismissDialog(dialog); });
dialog.addEventListener("close", () => previousFocus?.isConnected && previousFocus.focus({ preventScroll: true }));

// Interactive demo: exact Held-Karp for the small, unconstrained Euclidean TSP.
// The research solver is a distinct MCOP adaptation; benchmark evidence is shown separately.
function solveTsp(points) {
  const n = points.length;
  if (n < 2) return { distance: 0, route: [0, 0] };
  if (n > 12) throw new Error("Maximum 12 nodes");
  const size = 1 << (n - 1),
    full = size - 1,
    dp = new Float64Array(size * n),
    prev = new Int16Array(size * n);
  dp.fill(Infinity);
  prev.fill(-1);
  const dist = points.map((p) =>
    points.map((q) => Math.hypot(p.x - q.x, p.y - q.y)),
  );
  for (let j = 1; j < n; j++) dp[(1 << (j - 1)) * n + j] = dist[0][j];
  for (let mask = 1; mask < size; mask++)
    for (let j = 1; j < n; j++)
      if (mask & (1 << (j - 1))) {
        const rem = mask ^ (1 << (j - 1));
        if (!rem) continue;
        let best = Infinity,
          parent = -1;
        for (let k = 1; k < n; k++)
          if (rem & (1 << (k - 1))) {
            const candidate = dp[rem * n + k] + dist[k][j];
            if (candidate < best) {
              best = candidate;
              parent = k;
            }
          }
        dp[mask * n + j] = best;
        prev[mask * n + j] = parent;
      }
  let distance = Infinity,
    last = -1;
  for (let j = 1; j < n; j++) {
    const cost = dp[full * n + j] + dist[j][0];
    if (cost < distance) {
      distance = cost;
      last = j;
    }
  }
  const reversed = [];
  let mask = full;
  while (last > 0) {
    reversed.push(last);
    const parent = prev[mask * n + last];
    mask ^= 1 << (last - 1);
    last = parent;
  }
  return { distance, route: [0, ...reversed.reverse(), 0] };
}
const svgNS = "http://www.w3.org/2000/svg";
function svgElement(name, attrs = {}) {
  const node = document.createElementNS(svgNS, name);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
  return node;
}
const tspSvg = $("#tsp-map"),
  defaultTsp = [
    { x: 42, y: 43 },
    { x: 132, y: 27 },
    { x: 247, y: 54 },
    { x: 222, y: 132 },
    { x: 68, y: 123 },
  ];
let tspPoints = defaultTsp.map((p) => ({ ...p })),
  tspResult = null,
  tspDragging = null,
  tspDragged = false;
function tspCoord(e) {
  const pt = tspSvg.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  const pos = pt.matrixTransform(tspSvg.getScreenCTM().inverse());
  return {
    x: Math.max(13, Math.min(287, pos.x)),
    y: Math.max(13, Math.min(151, pos.y)),
  };
}
function renderTsp() {
  tspSvg.replaceChildren();
  for (let x = 20; x < 300; x += 25)
    tspSvg.append(
      svgElement("line", {
        x1: x,
        y1: 0,
        x2: x,
        y2: 164,
        class: "tsp-grid-line",
      }),
    );
  for (let y = 20; y < 164; y += 25)
    tspSvg.append(
      svgElement("line", {
        x1: 0,
        y1: y,
        x2: 300,
        y2: y,
        class: "tsp-grid-line",
      }),
    );
  if (tspPoints.length <= 8)
    for (let i = 0; i < tspPoints.length; i++)
      for (let j = i + 1; j < tspPoints.length; j++)
        tspSvg.append(
          svgElement("line", {
            x1: tspPoints[i].x,
            y1: tspPoints[i].y,
            x2: tspPoints[j].x,
            y2: tspPoints[j].y,
            class: "tsp-edge",
          }),
        );
  if (tspResult)
    tspSvg.append(
      svgElement("polyline", {
        points: tspResult.route
          .map((i) => `${tspPoints[i].x},${tspPoints[i].y}`)
          .join(" "),
        class: "tsp-trail",
      }),
    );
  tspPoints.forEach((p, i) => {
    const g = svgElement("g", { "data-node": i });
    const c = svgElement("circle", {
      cx: p.x,
      cy: p.y,
      r: 11,
      class: "tsp-node",
      "data-node": i,
    });
    const t = svgElement("text", { x: p.x, y: p.y + 0.5, class: "tsp-label" });
    t.textContent = String.fromCharCode(65 + i);
    g.append(c, t);
    tspSvg.append(g);
  });
  $("#tsp-count").textContent = tspPoints.length;
  $("#tsp-add").disabled = tspPoints.length >= 12;
  $("#tsp-remove").disabled = tspPoints.length <= 3;
  $("#tsp-distance").textContent = tspResult
    ? tspResult.distance.toFixed(1)
    : "—";
  $("#tsp-time").textContent = tspResult
    ? tspResult.ms.toFixed(2) + " ms"
    : "—";
  $("#tsp-route").textContent = tspResult
    ? tspResult.route.map((i) => String.fromCharCode(65 + i)).join(" → ")
    : "Belum dihitung. Klik Solve.";
}
function changeTsp() {
  tspResult = null;
  renderTsp();
}
function addTspPoint(point) {
  if (tspPoints.length >= 12) {
    toast("Maksimum 12 node.");
    return;
  }
  if (tspPoints.some((p) => Math.hypot(p.x - point.x, p.y - point.y) < 18)) {
    point = {
      x: Math.max(13, Math.min(287, point.x + 22)),
      y: Math.max(13, Math.min(151, point.y + 13)),
    };
  }
  tspPoints.push(point);
  changeTsp();
}
if (tspSvg) {
  $("#tsp-add").addEventListener("click", () => {
    let p;
    for (let i = 0; i < 50; i++) {
      p = { x: 20 + Math.random() * 260, y: 20 + Math.random() * 124 };
      if (!tspPoints.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 22)) break;
    }
    addTspPoint(p);
  });
  $("#tsp-remove").addEventListener("click", () => {
    if (tspPoints.length > 3) {
      tspPoints.pop();
      changeTsp();
    }
  });
  $("#tsp-reset").addEventListener("click", () => {
    tspPoints = defaultTsp.map((p) => ({ ...p }));
    changeTsp();
  });
  $("#run-route").addEventListener("click", () => {
    const start = performance.now();
    const result = solveTsp(tspPoints);
    tspResult = { ...result, ms: performance.now() - start };
    renderTsp();
  });
  tspSvg.addEventListener("pointerdown", (e) => {
    const node = e.target.closest("[data-node]");
    if (node) {
      e.preventDefault();
      tspDragging = Number(node.dataset.node);
      tspDragged = false;
      tspSvg.setPointerCapture(e.pointerId);
    }
  });
  tspSvg.addEventListener("pointermove", (e) => {
    if (tspDragging === null) return;
    tspPoints[tspDragging] = tspCoord(e);
    tspDragged = true;
    changeTsp();
  });
  tspSvg.addEventListener("pointerup", (e) => {
    if (tspDragging !== null) {
      tspDragging = null;
      tspDragged = false;
      if (tspSvg.hasPointerCapture(e.pointerId))
        tspSvg.releasePointerCapture(e.pointerId);
      return;
    }
    if (!tspDragged) addTspPoint(tspCoord(e));
    tspDragged = false;
  });
  tspSvg.addEventListener("pointercancel", () => {
    tspDragging = null;
    tspDragged = false;
  });
  renderTsp();
}

// A real singly-linked chain powers the demo records and the data-structure lab.
class LinkedChain {
  constructor(values = []) {
    this.head = null;
    this.tail = null;
    this.size = 0;
    values.forEach((v) => this.append(v));
  }
  append(value) {
    const node = { value, next: null };
    if (this.tail) this.tail.next = node;
    else this.head = node;
    this.tail = node;
    this.size++;
    return node;
  }
  removeAt(index) {
    if (index < 0 || index >= this.size) return false;
    let previous = null,
      node = this.head;
    for (let i = 0; i < index; i++) {
      previous = node;
      node = node.next;
    }
    if (previous) previous.next = node.next;
    else this.head = node.next;
    if (node === this.tail) this.tail = previous;
    this.size--;
    return true;
  }
  values() {
    const out = [];
    for (let node = this.head; node; node = node.next) out.push(node.value);
    return out;
  }
  find(predicate) {
    for (let node = this.head; node; node = node.next)
      if (predicate(node.value)) return node.value;
    return null;
  }
}
const demoRecords = new LinkedChain([
  { id: "D001", alias: "Demo Alpha" },
  { id: "D002", alias: "Demo Beta" },
]);
let nextRecord = 3,
  editingRecord = null;
function renderMedical() {
  const list = $("#med-list"),
    q = $("#med-search").value.trim().toLowerCase();
  list.replaceChildren();
  let count = 0;
  demoRecords.values().forEach((record, index) => {
    if (q && !`${record.id} ${record.alias}`.toLowerCase().includes(q)) return;
    count++;
    const row = makeEl("div", "", "med-row");
    row.append(makeEl("strong", record.id), makeEl("span", record.alias));
    const edit = makeEl("button", "Edit");
    edit.type = "button";
    edit.setAttribute("aria-label", `Edit ${record.id}`);
    edit.onclick = () => {
      editingRecord = record.id;
      $("#med-alias").value = record.alias;
      $("#med-submit").textContent = "Simpan";
      $("#med-alias").focus();
    };
    const del = makeEl("button", "Hapus");
    del.type = "button";
    del.setAttribute("aria-label", `Hapus ${record.id}`);
    del.onclick = () => {
      demoRecords.removeAt(index);
      if (editingRecord === record.id) resetMedicalForm();
      $("#med-status").textContent = "Record " + record.id + " dihapus.";
      renderMedical();
    };
    row.append(edit, del);
    list.append(row);
  });
  if (!count)
    list.append(makeEl("p", "Tidak ada record yang cocok.", "live-hint"));
  $("#med-count").textContent = `${count} tampil · ${demoRecords.size} record`;
}
function resetMedicalForm() {
  editingRecord = null;
  $("#med-alias").value = "";
  $("#med-submit").textContent = "+ Tambah";
}
if ($("#med-form")) {
  $("#med-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const alias = $("#med-alias").value.trim();
    if (!alias) return;
    if (editingRecord) {
      const rec = demoRecords.find((r) => r.id === editingRecord);
      if (rec) {
        rec.alias = alias;
        $("#med-status").textContent = "Record " + rec.id + " diperbarui.";
      }
    } else {
      if (demoRecords.size >= 20) {
        $("#med-status").textContent = "Maksimum 20 record demo.";
        return;
      }
      const id = "D" + String(nextRecord++).padStart(3, "0");
      demoRecords.append({ id, alias });
      $("#med-status").textContent =
        "Record " + id + " ditambahkan ke linked list.";
    }
    resetMedicalForm();
    $("#med-search").value = "";
    renderMedical();
  });
  $("#med-search").addEventListener("input", renderMedical);
  $("#med-reset").addEventListener("click", () => {
    demoRecords.head = null;
    demoRecords.tail = null;
    demoRecords.size = 0;
    demoRecords.append({ id: "D001", alias: "Demo Alpha" });
    demoRecords.append({ id: "D002", alias: "Demo Beta" });
    nextRecord = 3;
    resetMedicalForm();
    $("#med-search").value = "";
    $("#med-status").textContent = "Data contoh dipulihkan.";
    renderMedical();
  });
  renderMedical();
}

// Research evidence from the team's public repository, not from the browser demo.
const researchBase =
  "https://github.com/RosyidAl/Projek-Akhir-Desain-dan-Analisis-Algoritma";
const researchReport =
  researchBase +
  "/blob/main/hasil%20pengujian/ringkasan_hasil_480menit_100ribu.md";
caseStudies.heldkarp = {
  type: "Academic · Team research project",
  title: "Held–Karp MCOP Route Planning",
  summary:
    "Perencanaan rute wisata Solo sebagai Multi-Constrained Orienteering Problem (MCOP), menggunakan subset dynamic programming, bitmask, dan Pareto frontier.",
  tags: ["Python", "Dynamic Programming", "Bitmask", "Pareto Frontier", "MCOP"],
  blocks: [
    [
      "Problem",
      "Memaksimalkan skor daya tarik dari 17 kandidat POI dengan depot Stasiun Solo Balapan, batas 480 menit, dan anggaran Rp100.000. Bukan TSP murni: solver boleh memilih subset POI dan harus memenuhi dua kendala.",
    ],
    [
      "My contributions",
      [
        "Mengimplementasikan solver Held–Karp untuk MCOP.",
        "Melakukan pengujian skalabilitas dan pengujian solusi.",
        "Menyusun Bab III artikel proyek tim.",
      ],
    ],
    [
      "Approach",
      "State terdiri dari himpunan POI yang sudah dikunjungi (bitmask) dan POI terakhir. Setiap state dapat menyimpan beberapa label biaya-waktu yang tidak saling mendominasi. Jika skor sama, solver meminimalkan biaya lalu waktu.",
    ],
    [
      "Validation",
      "Suite pengujian pada repositori membandingkan solver dengan enumerasi eksak, mencakup 90 instance acak berarah nonmetrik, boundary constraints, dan subset dataset.",
    ],
    [
      "What I learned",
      "Subset DP, dominance pruning, exact testing, dan space-time trade-off. Untuk TSP klasik, DP Held–Karp menggunakan O(n²2ⁿ) waktu serta O(n2ⁿ) ruang; adaptasi MCOP menambah biaya pengelolaan frontier Pareto.",
    ],
    [
      "Interactive demo",
      "Visualizer pada kartu menjalankan Held–Karp TSP klasik untuk set titik Euclidean kecil di browser. Hasil dan waktu eksekusinya bukan benchmark penelitian MCOP.",
    ],
  ],
  links: [
    [
      "Source code",
      researchBase + "/blob/main/src/algorithm/held-karp/held_karp_mcop.py",
    ],
    [
      "Testing suite",
      researchBase +
        "/blob/main/src/algorithm/held-karp/test_held_karp_mcop.py",
    ],
    ["Benchmark & grafik", researchReport],
    [
      "Artikel tim",
      researchBase + "/blob/main/artikel/Artikel%20Kelompok%202%20DAA.pdf",
    ],
    ["Repositori", researchBase],
  ],
};
caseStudies.medical.blocks[3] = [
  "Interactive demo",
  "Demo browser memakai linked list yang menyimpan record alias sintetis secara lokal dalam memori. Pengunjung dapat menambah, mencari, mengedit, dan menghapus record. Ini merupakan adaptasi edukatif, bukan aplikasi kesehatan produksi atau salinan eksekusi program C.",
];
function addHeldKarpEvidence(body) {
  const block = makeEl("section", "", "evidence-block");
  block.innerHTML = `<h3>Hasil benchmark tim</h3><p>Konfigurasi: 17 kandidat POI · maksimum 480 menit · Rp100.000. Python 3.13.3, Linux LXC. Median pengukuran pada lingkungan yang sama.</p><div class="benchmark-chart"><div class="benchmark-row"><div class="benchmark-label"><span>Held–Karp (DP + Pareto)</span><strong>300,54 ms</strong></div><div class="benchmark-track"><div class="benchmark-bar" style="width:2.00215%"></div></div></div><div class="benchmark-row"><div class="benchmark-label"><span>Brute Force (DFS pruning)</span><strong>15.010,97 ms</strong></div><div class="benchmark-track"><div class="benchmark-bar" style="width:100%"></div></div></div></div><p>Skala linear, median waktu; Held–Karp sekitar 49,9× lebih cepat pada skenario ini (5 pengukuran vs 3). Keduanya mencapai rute dan skor optimal yang sama.</p><table class="evidence-table"><thead><tr><th>Metrik</th><th>Held–Karp</th><th>Brute Force</th></tr></thead><tbody><tr><td>POI dikunjungi</td><td>7</td><td>7</td></tr><tr><td>Skor daya tarik</td><td>641,42</td><td>641,42</td></tr><tr><td>Biaya</td><td>Rp88.000</td><td>Rp88.000</td></tr><tr><td>Total durasi</td><td>425,97 menit</td><td>425,97 menit</td></tr><tr><td>Memori puncak</td><td>8.739,40 KB</td><td>3,55 KB</td></tr></tbody></table><p>Trade-off: Held–Karp menggunakan lebih banyak memori untuk tabel DP dan frontier Pareto. Hasil ini khusus dataset serta lingkungan uji tim.</p><h3>Potongan kode — Pareto frontier</h3><pre class="evidence-code">end = pos\nwhile end &lt; len(frontier) and frontier[end].time &gt;= candidate.time:\n    end += 1\nfrontier[pos:end] = [candidate]\nreturn True</pre><p class="evidence-source">Cuplikan dari fungsi <code>add_label</code> pada solver tim; kode lengkap tersedia melalui link Source code di bawah. Angka di atas bersumber dari <a class="link" href="${researchReport}" target="_blank" rel="noopener">laporan hasil pengujian ↗</a>.</p>`;
  body.append(block);
}

// Developer notes are concise learning summaries, not fabricated personal achievements.
Object.assign(caseStudies, {
  "note-dp": {
    type: "Developer notes · Algorithms",
    title: "Understanding Dynamic Programming Through TSP",
    summary:
      "Bagaimana subset dan bitmask mengubah eksplorasi semua permutasi menjadi reuse subproblem.",
    tags: ["TSP", "Bitmask", "Dynamic Programming"],
    blocks: [
      [
        "State",
        "dp[S][j] berarti biaya minimum dari depot hingga kota j setelah mengunjungi himpunan S. Bitmask menjadi representasi himpunan yang efisien.",
      ],
      [
        "Transition",
        "Untuk memperluas state, pilih kota sebelumnya i yang ada di S selain j, tambahkan jarak i → j, lalu ambil biaya minimum. Di akhir, tambahkan biaya kembali ke depot.",
      ],
      [
        "Trade-off",
        "TSP Held–Karp klasik memiliki waktu O(n²2ⁿ) dan ruang O(n2ⁿ), lebih baik daripada enumerasi faktorial tetapi tetap eksponensial. Pada MCOP, biaya-waktu juga harus dipertimbangkan dalam Pareto frontier.",
      ],
      [
        "Try it",
        "Ubah titik pada visualizer Held–Karp di Featured Projects untuk melihat rute optimal yang benar-benar dihitung.",
      ],
    ],
  },
  "note-pointers": {
    type: "Developer notes · C",
    title: "Pointers and Linked Lists in C",
    summary:
      "Memahami alamat memori, next pointer, dan traversal melalui node.",
    tags: ["C", "Pointer", "Linked List"],
    blocks: [
      [
        "Concept",
        "Setiap node menyimpan data dan pointer ke node berikutnya. Head menunjuk node pertama, sedangkan next pada node terakhir bernilai NULL.",
      ],
      [
        "Insertion & deletion",
        "Menambahkan node di depan cukup menghubungkan next ke head lama. Untuk penghapusan di tengah, ubah next node sebelumnya sebelum membebaskan memori node yang dihapus.",
      ],
      [
        "Pitfall",
        "Selalu periksa hasil malloc, jaga pointer tetap valid, dan hindari dereference NULL, memory leak, serta use-after-free.",
      ],
      [
        "Try it",
        "Data Structure Lab memperlihatkan perubahan head, tail, dan urutan traversal tanpa menyentuh memori sistem.",
      ],
    ],
  },
  "note-thread": {
    type: "Developer notes · Java",
    title: "Why Thread Synchronization Matters in Java",
    summary:
      "Race condition muncul ketika beberapa thread membaca dan mengubah state bersama tanpa koordinasi.",
    tags: ["Java", "Multithreading", "Concurrency"],
    blocks: [
      [
        "Race condition",
        "counter++ bukan satu operasi atomik: thread membaca, menambah, lalu menulis. Dua thread bisa membaca nilai yang sama dan menimpa hasil satu sama lain.",
      ],
      [
        "Synchronization",
        "synchronized mengunci monitor untuk membatasi akses ke critical section. Gunakan blok paling kecil yang masih menjaga invariant pada shared state.",
      ],
      [
        "Alternatives",
        "AtomicInteger cocok untuk operasi counter atomik. Lock eksplisit berguna jika perlu kontrol seperti tryLock atau beberapa conditions.",
      ],
      [
        "Takeaway",
        "Menghindari race condition bukan berarti harus mengunci semua kode. Pilih primitive yang tepat, jaga scope lock, dan ingat risiko deadlock jika mengunci beberapa objek.",
      ],
    ],
  },
});

// Five fully working coding labs.
function sortFrames(values, algorithm) {
  const a = [...values],
    frames = [{ values: [...a], active: [], comparisons: 0, moves: 0 }],
    record = (active) =>
      frames.push({ values: [...a], active, comparisons, moves });
  let comparisons = 0,
    moves = 0;
  if (algorithm === "bubble") {
    for (let end = a.length - 1; end > 0; end--) {
      let swapped = false;
      for (let j = 0; j < end; j++) {
        comparisons++;
        record([j, j + 1]);
        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          moves++;
          swapped = true;
          record([j, j + 1]);
        }
      }
      if (!swapped) break;
    }
  } else {
    for (let i = 1; i < a.length; i++) {
      let j = i;
      while (j > 0) {
        comparisons++;
        record([j - 1, j]);
        if (a[j - 1] <= a[j]) break;
        [a[j - 1], a[j]] = [a[j], a[j - 1]];
        moves++;
        record([j - 1, j]);
        j--;
      }
    }
  }
  frames.push({ values: [...a], active: [], comparisons, moves, done: true });
  return frames;
}
function bfsGrid(rows, cols, start, end, walls) {
  const queue = [start],
    parents = new Int16Array(rows * cols),
    visited = new Set([start]);
  parents.fill(-1);
  for (let head = 0; head < queue.length; head++) {
    const u = queue[head];
    if (u === end) break;
    const r = Math.floor(u / cols),
      c = u % cols;
    for (const [dr, dc] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ]) {
      const nr = r + dr,
        nc = c + dc,
        v = nr * cols + nc;
      if (
        nr < 0 ||
        nr >= rows ||
        nc < 0 ||
        nc >= cols ||
        walls.has(v) ||
        visited.has(v)
      )
        continue;
      visited.add(v);
      parents[v] = u;
      queue.push(v);
    }
  }
  const path = [];
  if (visited.has(end)) {
    let u = end;
    while (u !== -1) {
      path.push(u);
      if (u === start) break;
      u = parents[u];
    }
    path.reverse();
  }
  return { visited, path };
}
function gateValue(gate, a, b) {
  switch (gate) {
    case "AND":
      return a & b;
    case "OR":
      return a | b;
    case "XOR":
      return a ^ b;
    case "NAND":
      return 1 - (a & b);
    case "NOR":
      return 1 - (a | b);
    case "XNOR":
      return 1 - (a ^ b);
    case "NOT":
      return 1 - a;
    default:
      return 0;
  }
}
const labDialog = $("#lab-dialog"),
  labBody = $("#interactive-body");
let labCleanup = () => {},
  labReturnFocus = null;
const labDescriptions = {
  sort: [
    "Sorting Visualizer",
    "Bandingkan Bubble Sort dan Insertion Sort pada data acak.",
  ],
  path: [
    "Pathfinding Visualizer",
    "Buat rintangan dan cari shortest path menggunakan Breadth-First Search.",
  ],
  list: [
    "Data Structure Lab",
    "Eksplorasi singly linked list, head, tail, dan next pointer.",
  ],
  complexity: [
    "Complexity Explorer",
    "Bandingkan pertumbuhan fungsi ketika ukuran input berubah.",
  ],
  logic: [
    "Boolean Logic Lab",
    "Uji gerbang logika dengan input biner dan truth table.",
  ],
};
function openLab(key) {
  if (!labDescriptions[key]) return;
  if (currentPage !== "experiments") {
    const target = sectionURL("coding-lab", { lab: key });
    if (target) navigatePage(target.href);
    return;
  }
  if (labDialog.classList.contains("dialog-closing")) return;
  const switching = labDialog.open;
  if (switching) labCleanup();
  else labReturnFocus = document.activeElement;
  $("#lab-dialog-title").textContent = labDescriptions[key][0];
  $("#lab-dialog-desc").textContent = labDescriptions[key][1];
  labBody.replaceChildren();
  labCleanup = () => {};
  ({
    sort: setupSort,
    path: setupPath,
    list: setupList,
    complexity: setupComplexity,
    logic: setupLogic,
  })[key]();
  if (!switching) {
    labDialog.showModal();
    window.portfolioMotion?.animateDialog(labDialog);
  }
  labDialog.scrollTop = 0;
  $("#close-lab").focus();
}
$("#close-lab").onclick = () => dismissDialog(labDialog);
labDialog.addEventListener("click", (e) => {
  if (e.target === labDialog) dismissDialog(labDialog);
});
labDialog.addEventListener("cancel", (e) => { e.preventDefault(); dismissDialog(labDialog); });
labDialog.addEventListener("close", () => {
  labCleanup();
  labCleanup = () => {};
  labReturnFocus?.isConnected && labReturnFocus.focus({ preventScroll: true });
});
$$("[data-lab]").forEach((b) =>
  b.addEventListener("click", () => openLab(b.dataset.lab)),
);
function setLabStatus(element, message, state = "idle") {
  element.textContent = message;
  element.dataset.state = state;
}
function labPulse(element, delay = 0) {
  if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  element.animate?.([{ opacity: .55, transform: "scale(.96)" }, { opacity: 1, transform: "scale(1)" }],
    { duration: 190, delay, easing: "ease-out" });
}
function setupSort() {
  labBody.innerHTML = '<div class="lab-controls"><div class="lab-control"><label for="sort-algo">Algoritma</label><select id="sort-algo"><option value="bubble">Bubble Sort</option><option value="insertion">Insertion Sort</option></select></div><div class="lab-control lab-speed"><label for="sort-speed">Kecepatan <strong id="sort-speed-label">1×</strong></label><input type="range" id="sort-speed" min="1" max="5" value="3" step="1"></div><button class="button outline" id="sort-random">Acak</button><button class="button outline" id="sort-reset">Reset</button><button class="button outline" id="sort-step">Step</button><button class="button" id="sort-play">Play</button><button class="button outline" id="sort-replay">Replay</button></div><div class="lab-output"><div id="sort-chart" class="sort-chart" role="img" aria-label="Visualisasi nilai array"></div></div><div class="lab-progress"><progress id="sort-progress" aria-label="Progres sorting" value="0" max="1"></progress><div class="lab-stat" id="sort-stat"></div></div><p class="lab-status" id="sort-status" aria-live="polite"></p>';
  const randomSeed = () => Array.from({ length: 9 }, () => 10 + Math.floor(Math.random() * 90));
  let seed = randomSeed(), frames = [], cursor = 0, timer = null;
  const chart = $("#sort-chart"), play = $("#sort-play"), speed = $("#sort-speed");
  const bars = seed.map(() => {
    const bar = makeEl("div", "", "sort-bar");
    bar.append(makeEl("span"));
    chart.append(bar);
    return bar;
  });
  const delays = [440, 240, 120, 75, 40], speeds = ["0.25×", "0.5×", "1×", "1.5×", "3×"];
  function stop() {
    if (timer !== null) clearInterval(timer);
    timer = null;
    play.textContent = "Play";
    play.setAttribute("aria-pressed", "false");
  }
  labCleanup = stop;
  function render() {
    const f = frames[cursor];
    f.values.forEach((v, i) => {
      const bar = bars[i];
      bar.className = "sort-bar" + (f.active.includes(i) ? " active" : f.done ? " done" : "");
      bar.style.height = v + "%";
      bar.firstElementChild.textContent = String(v);
    });
    chart.setAttribute("aria-label", "Array: " + f.values.join(", "));
    $("#sort-stat").textContent = "Perbandingan: " + f.comparisons + " · Pertukaran: " + f.moves + " · Frame " + (cursor + 1) + "/" + frames.length;
    $("#sort-progress").max = Math.max(1, frames.length - 1);
    $("#sort-progress").value = cursor;
    setLabStatus($("#sort-status"), f.done ? "Selesai: data sudah terurut." : "Bandingkan bar yang disorot; gunakan Step untuk satu langkah.", f.done ? "success" : "idle");
    $("#sort-step").disabled = Boolean(f.done);
    if (f.done) stop();
  }
  function reset() {
    stop();
    cursor = 0;
    frames = sortFrames(seed, $("#sort-algo").value);
    render();
  }
  function step() {
    if (cursor < frames.length - 1) { cursor++; render(); }
  }
  function start() {
    if (cursor === frames.length - 1) { cursor = 0; render(); }
    play.textContent = "Pause";
    play.setAttribute("aria-pressed", "true");
    timer = setInterval(step, delays[Number(speed.value) - 1]);
  }
  $("#sort-algo").onchange = reset;
  $("#sort-random").onclick = () => { seed = randomSeed(); reset(); };
  $("#sort-reset").onclick = reset;
  $("#sort-step").onclick = () => { stop(); step(); };
  play.onclick = () => timer !== null ? stop() : start();
  $("#sort-replay").onclick = () => { reset(); start(); };
  speed.oninput = () => {
    $("#sort-speed-label").textContent = speeds[Number(speed.value) - 1];
    if (timer !== null) { stop(); start(); }
  };
  reset();
}
function setupPath() {
  const rows = 8, cols = 12, initialWalls = [16,28,40,52,64,76,51,50];
  let start = 12, end = 82, walls = new Set(initialWalls), result = null;
  labBody.innerHTML = '<div class="lab-controls"><div class="lab-control"><label for="path-mode">Ubah sel</label><select id="path-mode"><option value="wall">Rintangan</option><option value="start">Titik awal</option><option value="end">Tujuan</option></select></div><button class="button outline" id="path-clear">Hapus dinding</button><button class="button outline" id="path-reset">Reset</button><button class="button" id="path-run">Cari rute →</button><button class="button outline" id="path-replay" disabled>Replay</button></div><div class="lab-output"><div class="path-board" id="path-board" aria-label="Grid pathfinding"></div></div><div class="path-legend"><span><i style="background:#2D6CDF"></i>Awal / tujuan</span><span><i style="background:#8593a7"></i>Dinding</span><span><i style="background:#355b8a"></i>Dikunjungi</span><span><i style="background:#DCC9A1"></i>Rute terpendek</span></div><p id="path-status" class="lab-status" aria-live="polite">Atur titik dan rintangan, lalu jalankan BFS.</p>';
  const board = $("#path-board"), status = $("#path-status");
  board.style.gridTemplateColumns = "repeat(" + cols + ",minmax(0,1fr))";
  function render(animate = false) {
    const visitedOrder = new Map(result ? [...result.visited].map((cell, i) => [cell,i]) : []);
    const routeOrder = new Map(result ? result.path.map((cell,i) => [cell,i]) : []);
    board.replaceChildren();
    $("#path-replay").disabled = !result;
    for (let index = 0; index < rows * cols; index++) {
      const role = index === start ? "start" : index === end ? "end" : walls.has(index) ? "wall" :
        routeOrder.has(index) ? "route" : visitedOrder.has(index) ? "visited" : "";
      const cell = makeEl("button", role === "start" ? "S" : role === "end" ? "E" : "", "path-cell" + (role ? " " + role : ""));
      cell.type = "button";
      cell.setAttribute("aria-label", "Baris " + (Math.floor(index / cols) + 1) + ", kolom " + (index % cols + 1) + ": " + (role || "kosong"));
      if (animate && (role === "visited" || role === "route")) {
        cell.classList.add("path-reveal");
        cell.style.setProperty("--lab-delay", (role === "route" ? 430 + Math.min(routeOrder.get(index) * 21, 300) : Math.min(visitedOrder.get(index) * 10, 400)) + "ms");
      }
      cell.onclick = () => {
        const mode = $("#path-mode").value;
        if (mode === "start") { if (index === end) return; start = index; walls.delete(index); }
        else if (mode === "end") { if (index === start) return; end = index; walls.delete(index); }
        else if (index !== start && index !== end) walls.has(index) ? walls.delete(index) : walls.add(index);
        result = null;
        setLabStatus(status, "Grid diperbarui. Jalankan BFS untuk menghitung kembali.");
        render();
        board.children[index]?.focus({ preventScroll: true });
      };
      board.append(cell);
    }
  }
  function run() {
    result = bfsGrid(rows, cols, start, end, walls);
    render(true);
    setLabStatus(status, result.path.length
      ? "Rute ditemukan: " + (result.path.length - 1) + " langkah · " + result.visited.size + " sel dikunjungi."
      : "Tidak ada rute. Ubah rintangan atau titik tujuan · " + result.visited.size + " sel dikunjungi.", result.path.length ? "success" : "error");
  }
  $("#path-clear").onclick = () => { walls.clear(); result = null; setLabStatus(status, "Semua dinding dihapus."); render(); };
  $("#path-reset").onclick = () => { start = 12; end = 82; walls = new Set(initialWalls); result = null; $("#path-mode").value = "wall"; setLabStatus(status, "Grid kembali ke kondisi awal."); render(); };
  $("#path-run").onclick = run;
  $("#path-replay").onclick = () => { if (result) render(true); };
  render();
}
function setupList() {
  const chain = new LinkedChain(["A", "B", "C"]);
  labBody.innerHTML = '<form class="lab-controls" id="list-form"><div class="lab-control"><label for="list-input">Nilai node</label><input id="list-input" maxlength="14" placeholder="Contoh: X" required></div><button class="button" type="submit">+ Append</button><button class="button outline" id="list-remove-first" type="button">Hapus head</button><button class="button outline" id="list-reset" type="button">Reset</button><button class="button outline" id="list-replay" type="button">Replay</button></form><div class="lab-output"><div class="linked-display" id="linked-display"></div></div><div class="lab-stat" id="list-stats"></div><p class="lab-status" id="list-status" aria-live="polite">Setiap node menunjuk nilai berikutnya hingga NULL.</p>';
  let active = true, removal = null;
  const display = $("#linked-display"), status = $("#list-status");
  labCleanup = () => { active = false; removal?.cancel(); removal = null; };
  function render(highlight = -1, replay = false) {
    display.replaceChildren();
    display.append(makeEl("span", "HEAD →", "next-arrow"));
    chain.values().forEach((v, i) => {
      const node = makeEl("div", "", "linked-node");
      node.append(makeEl("span", v));
      const del = makeEl("button", "×");
      del.type = "button";
      del.setAttribute("aria-label", "Hapus node " + (i + 1));
      del.onclick = () => remove(i);
      node.append(del);
      display.append(node, makeEl("span", "→", "next-arrow"));
      if (i === highlight || replay) labPulse(node, replay ? Math.min(i * 30, 240) : 0);
    });
    display.append(makeEl("span", "NULL", "next-arrow"));
    $("#list-stats").textContent = "Size: " + chain.size + " · Head: " + (chain.head?.value ?? "NULL") + " · Tail: " + (chain.tail?.value ?? "NULL");
    $("#list-remove-first").disabled = !chain.size;
  }
  function remove(index) {
    if (removal || !active || index >= chain.size) return;
    const node = $$(".linked-node", display)[index];
    const hadFocus = node?.contains(document.activeElement);
    const finish = () => {
      removal = null;
      if (!active) return;
      chain.removeAt(index);
      setLabStatus(status, "Node " + (index + 1) + " dihapus; relasi next diperbarui.", "success");
      render(Math.min(index, chain.size - 1));
      if (hadFocus) $("#list-input").focus({ preventScroll: true });
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !node?.animate) { finish(); return; }
    removal = node.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.84)" }], { duration: 160, easing: "ease-in", fill: "both" });
    removal.finished.then(finish, () => { removal = null; });
  }
  $("#list-form").onsubmit = (e) => {
    e.preventDefault();
    if (removal) return;
    const v = $("#list-input").value.trim();
    if (!v) return;
    if (chain.size >= 12) { setLabStatus(status, "Lab dibatasi 12 node.", "error"); return; }
    chain.append(v); $("#list-input").value = "";
    setLabStatus(status, "Node ditambahkan di tail; next node baru bernilai NULL.", "success");
    render(chain.size - 1);
  };
  $("#list-remove-first").onclick = () => remove(0);
  $("#list-reset").onclick = () => {
    if (removal) return;
    while (chain.size) chain.removeAt(0);
    ["A","B","C"].forEach((value) => chain.append(value));
    setLabStatus(status, "Linked list kembali ke data awal.");
    render(-1, true);
  };
  $("#list-replay").onclick = () => { if (!removal) render(-1, true); };
  render();
}
function setupComplexity() {
  labBody.innerHTML = '<div class="lab-controls"><div class="lab-control"><label for="complexity-n">Ukuran input n: <strong id="complexity-value">10</strong></label><input type="range" id="complexity-n" min="2" max="24" value="10" step="1"></div><button class="button outline" id="complexity-reset">Reset</button><button class="button outline" id="complexity-replay">Replay</button></div><div class="lab-output"><div class="complexity-list" id="complexity-list"></div></div><p class="lab-status">Panjang bar menggunakan skala log(1 + nilai) agar fungsi eksponensial dan fungsi kecil tetap terbaca. Ini pertumbuhan fungsi, bukan satuan waktu benchmark.</p>';
  const list = $("#complexity-list"), input = $("#complexity-n");
  const labels = ["1","log2 n","n","n log2 n","n²","2ⁿ"];
  const rows = labels.map((label) => {
    const row = makeEl("div", "", "complexity-row"), track = makeEl("div", "", "complexity-track"), fill = makeEl("div", "", "complexity-fill"), num = makeEl("span", "", "complexity-num");
    track.append(fill); row.append(makeEl("span", label), track, num); list.append(row);
    return { fill, num };
  });
  function render(replay = false) {
    const n = Number(input.value), values = [1, Math.log2(n), n, n*Math.log2(n), n*n, 2**n];
    const max = Math.log1p(values.at(-1));
    $("#complexity-value").textContent = n;
    values.forEach((value,i) => {
      rows[i].fill.style.width = (100*Math.log1p(value)/max) + "%";
      rows[i].num.textContent = value.toLocaleString("id-ID", { maximumFractionDigits: 2 });
      if (replay && !matchMedia("(prefers-reduced-motion: reduce)").matches)
        rows[i].fill.animate?.([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 350, delay: i*25, easing: "ease-out" });
    });
  }
  input.oninput = () => render();
  $("#complexity-reset").onclick = () => { input.value = "10"; render(); };
  $("#complexity-replay").onclick = () => render(true);
  render();
}
function setupLogic() {
  let a = 0, b = 0;
  labBody.innerHTML = '<div class="lab-controls"><div class="lab-control"><label for="logic-gate">Gerbang</label><select id="logic-gate"><option>AND</option><option>OR</option><option>XOR</option><option>NAND</option><option>NOR</option><option>XNOR</option><option>NOT</option></select></div><button class="bit-toggle" id="logic-a" aria-pressed="false">A: 0</button><button class="bit-toggle" id="logic-b" aria-pressed="false">B: 0</button><button class="button outline" id="logic-reset">Reset</button><button class="button outline" id="logic-replay">Replay</button></div><div class="lab-output"><div class="logic-output"><span id="logic-inputs">0, 0</span><span>→</span><span class="logic-chip" id="logic-chip">AND</span><span>→</span><span class="logic-result" id="logic-result">0</span></div></div><table class="truth-table"><thead id="truth-head"></thead><tbody id="truth-body"></tbody></table><p class="lab-status" id="logic-status" aria-live="polite"></p>';
  function render(feedback = false) {
    const gate = $("#logic-gate").value, unary = gate === "NOT", value = gateValue(gate,a,b);
    $("#logic-a").textContent = "A: " + a; $("#logic-b").textContent = "B: " + b;
    $("#logic-a").setAttribute("aria-pressed",String(!!a)); $("#logic-b").setAttribute("aria-pressed",String(!!b));
    $("#logic-b").disabled = unary;
    $("#logic-inputs").textContent = unary ? String(a) : a + ", " + b;
    $("#logic-chip").textContent = gate; $("#logic-result").textContent = value;
    $("#logic-result").dataset.value = value;
    $("#truth-head").innerHTML = unary ? "<tr><th>A</th><th>Output</th></tr>" : "<tr><th>A</th><th>B</th><th>Output</th></tr>";
    const tbody = $("#truth-body"); tbody.replaceChildren();
    const combinations = unary ? [[0,0],[1,0]] : [[0,0],[0,1],[1,0],[1,1]];
    combinations.forEach(([x,y]) => {
      const selected = x === a && (unary || y === b);
      const tr = makeEl("tr", "", selected ? "active" : "");
      tr.append(makeEl("td",String(x)));
      if (!unary) tr.append(makeEl("td",String(y)));
      tr.append(makeEl("td",String(gateValue(gate,x,y))));
      if (selected) tr.setAttribute("aria-current","true");
      tbody.append(tr);
      if (selected && feedback) labPulse(tr);
    });
    setLabStatus($("#logic-status"),gate + " dengan input " + (unary ? a : a + ", " + b) + " menghasilkan " + value + ". Baris yang sesuai disorot.");
    if (feedback) { labPulse($("#logic-inputs")); labPulse($("#logic-result"),80); }
  }
  $("#logic-gate").onchange = () => render(true);
  $("#logic-a").onclick = () => { a = 1-a; render(true); };
  $("#logic-b").onclick = () => { b = 1-b; render(true); };
  $("#logic-reset").onclick = () => { a = b = 0; $("#logic-gate").value = "AND"; render(true); };
  $("#logic-replay").onclick = () => render(true);
  render();
}

// A factual, printable CV draft (HTML download works offline; use Print / Save as PDF).
const cvDocument = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Muhammad Haidar Amru — CV ringkas</title><style>@page{size:A4;margin:16mm}*{box-sizing:border-box}body{font:10.5pt/1.55 Arial,sans-serif;color:#0A1B33;max-width:780px;margin:35px auto;padding:24px}h1{font-size:23pt;margin:0 0 3px;letter-spacing:-.025em}h2{font-size:11.5pt;color:#12355B;border-bottom:1px solid #DCC9A1;padding-bottom:4px;margin:18px 0 6px}h3{font-size:10.5pt;margin:8px 0 3px}p,ul{margin:4px 0}ul{padding-left:18px}a{color:#12355B}small{color:#58687a}header{border-bottom:3px solid #12355B;padding-bottom:12px}.print-button{border:0;border-radius:6px;background:#12355B;color:#fff;padding:9px 15px;cursor:pointer}@media print{body{max-width:none;margin:0;padding:0}.print-button{display:none}a{color:inherit;text-decoration:none}}</style></head><body><button class="print-button" onclick="window.print()">Print / Save as PDF</button><header><h1>Muhammad Haidar Amru</h1><p>Informatics Student · Aspiring Software Developer</p><p><a href="mailto:haidaramru@student.uns.ac.id">haidaramru@student.uns.ac.id</a> · <a href="https://github.com/Haidar-Amroe">github.com/Haidar-Amroe</a></p></header><h2>Profile</h2><p>Mahasiswa Informatika yang tertarik pada pengembangan perangkat lunak, problem solving, algoritma, dan pengembangan web.</p><h2>Education</h2><h3>Universitas Sebelas Maret</h3><p>Informatika · Fakultas Teknologi Informasi dan Sains Data</p><h2>Selected Projects</h2><h3>Held–Karp MCOP Route Planning — Academic team project</h3><ul><li>Implementasi solver Held–Karp berbasis bitmask dan Pareto frontier untuk MCOP.</li><li>Pengujian skalabilitas, pengujian solusi, dan penyusunan Bab III artikel tim.</li><li>Teknologi: Python, dynamic programming, algorithm testing.</li></ul><p><a href="${researchBase}">Repositori proyek dan dokumentasi</a></p><h3>FATISDA Medical Center — Academic programming project</h3><ul><li>Aplikasi konsol untuk pengelolaan data pasien, implementasi linked list, serta fitur pencarian.</li><li>Teknologi: C, pointer, linked list.</li></ul><h3>My Story — Personal web exploration</h3><p>Eksplorasi semantic HTML, responsive layout, CSS grid, dan flexbox.</p><h2>Technical Toolbox</h2><p><strong>Used in projects:</strong> C, Python, HTML, CSS, Git, GitHub.</p><p><strong>Academic practice:</strong> Java, C++, Kotlin, JavaScript, SQL, Java Swing.</p><p><strong>Fundamentals:</strong> OOP, data structures, algorithm design, complexity analysis, database fundamentals.</p><h2>Collaboration</h2><p>Proyek tim Desain dan Analisis Algoritma; komunikasi informasi kegiatan webinar SCOPE bersama BEM FATISDA UNS.</p><p style="margin-top:14px"><small>CV ringkas berdasarkan informasi portofolio.</small></p></body></html>`;
function downloadCv() {
  const url = URL.createObjectURL(
    new Blob([cvDocument], { type: "text/html;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "Muhammad_Haidar_Amru_CV_Ringkas.html";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  toast("CV ringkas diunduh. Buka lalu Print / Save as PDF.");
}

// Command palette can navigate, open labs and notes, or trigger real actions.
const paletteDialog = $("#palette-dialog"),
  paletteInput = $("#palette-input"),
  paletteList = $("#palette-list");
let paletteResults = [],
  paletteIndex = 0,
  paletteReturn = null,
  paletteExecuted = false;
const paletteCommands = [
  ["Beranda", "Halaman", () => scrollToSection("home")],
  [
    "Me & My Projects • Proyek / Tentang",
    "Halaman",
    () => scrollToSection("about"),
  ],
  [
    "Proyek pilihan / Selected work",
    "Section",
    () => scrollToSection("projects"),
  ],
  [
    "Eksperimen • Developer playground",
    "Halaman",
    () => scrollToSection("playground"),
  ],
  ["Kontak / Contact", "Halaman", () => scrollToSection("contact")],
  ["Tentang saya / About me", "Section", () => scrollToSection("about")],
  ["Technical toolbox", "Section", () => scrollToSection("skills")],
  [
    "Developer journey / Perjalanan",
    "Section",
    () => scrollToSection("journey"),
  ],
  ["Currently learning", "Section", () => scrollToSection("learning")],
  ["Coding Lab", "Section", () => scrollToSection("coding-lab")],
  ["Developer notes / Catatan", "Section", () => scrollToSection("notes")],
  ["Held-Karp case study", "Proyek", () => openCase("heldkarp")],
  ["FATISDA Medical Center", "Proyek", () => openCase("medical")],
  [
    "VCT Pacific 2026 Database Mockup",
    "Proyek • Basis Data",
    () => openCase("vct"),
  ],
  [
    "ChaosCRT — Image Cryptography",
    "Proyek • Matematika Diskrit II",
    () => openCase("chaoscrt"),
  ],
  [
    "Retail Shop Management",
    "Proyek • Struktur Data & Algoritma",
    () => openCase("retail"),
  ],
  [
    "Tasktics",
    "Proyek • Pemrograman Berorientasi Objek",
    () => openCase("tasktics"),
  ],
  ["Digital Chess Timer", "Proyek • Sistem Digital", () => openCase("chess")],
  [
    "Math Games Adventure",
    "Proyek • Konsep Pemrograman",
    () => openCase("mathgame"),
  ],
  ["MarginGuard AI", "Eksperimen", () => openCase("margin")],
  ["My Story / HTML mini portfolio", "Eksperimen", () => openCase("mystory")],
  ["NEXUS PC Command Center", "Eksperimen", () => openCase("nexus")],
  ...Object.entries(labDescriptions).map(([key, data]) => [
    data[0],
    "Coding lab",
    () => openLab(key),
  ]),
  ["Dynamic Programming notes", "Catatan", () => openCase("note-dp")],
  [
    "Pointers and Linked Lists notes",
    "Catatan",
    () => openCase("note-pointers"),
  ],
  [
    "Java Thread Synchronization notes",
    "Catatan",
    () => openCase("note-thread"),
  ],
  ["Buka GitHub", "Link", openGitHub],
  ["Buka Instagram · @haidar_amroe", "Link", openInstagram],
  ["Unduh CV ringkas", "Aksi", downloadCv],
  [
    "Ganti light / dark mode",
    "Aksi",
    () => applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true),
  ],
];
const paletteRecentKey = "haidar-palette-recent-v1";
const paletteGroupOrder = ["Navigasi", "Proyek", "Eksperimen", "Coding Lab", "Catatan", "Aksi"];
const paletteGroup = (entry) => {
  const group = entry[1];
  if (group === "Halaman" || group === "Section") return "Navigasi";
  if (group.startsWith("Proyek")) return "Proyek";
  if (group === "Coding lab") return "Coding Lab";
  if (group === "Eksperimen" || group === "Catatan") return group;
  return "Aksi";
};
function readPaletteRecent() {
  try {
    const stored = JSON.parse(localStorage.getItem(paletteRecentKey) || "[]");
    if (Array.isArray(stored)) return stored.filter((label) => typeof label === "string").slice(0, 5);
  } catch (_) {}
  return [];
}
let paletteRecent = readPaletteRecent();
function rememberPalette(entry) {
  paletteRecent = [entry[0], ...paletteRecent.filter((label) => label !== entry[0])].slice(0, 5);
  try { localStorage.setItem(paletteRecentKey, JSON.stringify(paletteRecent)); } catch (_) {}
}
function normalizePalette(value) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}
function paletteScore(entry, query) {
  const title = normalizePalette(entry[0]), text = normalizePalette(entry[0] + " " + entry[1] + " " + paletteGroup(entry));
  if (!query) return 0;
  if (title === query) return 0;
  if (title.startsWith(query)) return 1;
  if (title.includes(query)) return 2;
  if (text.includes(query)) return 3;
  const words = text.split(" ");
  let score = 4;
  for (const term of query.split(" ")) {
    if (words.some((word) => word.startsWith(term))) { score += 1; continue; }
    if (term.length < 3) return Infinity;
    const limit = term.length < 6 ? 1 : 2;
    const distance = Math.min(...words.map((word) => editDistance(term, word)));
    if (distance > limit) return Infinity;
    score += 3 + distance;
  }
  return score;
}
function selectPalette(index, scroll = true) {
  if (!paletteResults.length) return;
  paletteIndex = (index + paletteResults.length) % paletteResults.length;
  const options = $$(".palette-item", paletteList);
  options.forEach((b, i) =>
    b.setAttribute("aria-selected", String(i === paletteIndex)),
  );
  paletteInput.setAttribute("aria-activedescendant", "palette-item-" + paletteIndex);
  if (scroll) options[paletteIndex]?.scrollIntoView({ block: "nearest" });
}
function runPalette(index) {
  const result = paletteResults[index];
  if (!result || paletteDialog.classList.contains("dialog-closing")) return;
  rememberPalette(result);
  paletteExecuted = true;
  // Close synchronously to preserve user activation for GitHub/Instagram links.
  paletteDialog.close();
  if (paletteReturn?.isConnected) paletteReturn.focus({ preventScroll: true });
  result[2]();
}
function renderPalette() {
  const query = normalizePalette(paletteInput.value);
  const ranked = paletteCommands.map((entry) => ({ entry, score: paletteScore(entry, query) }))
    .filter(({ score }) => Number.isFinite(score)).sort((a,b) => a.score - b.score);
  const sections = [];
  const used = new Set();
  if (!query) {
    const recent = paletteRecent.map((label) => paletteCommands.find((entry) => entry[0] === label)).filter(Boolean);
    if (recent.length) {
      sections.push(["Terakhir digunakan", recent]);
      recent.forEach((entry) => used.add(entry));
    }
  }
  const grouped = new Map();
  ranked.forEach(({ entry }) => {
    if (used.has(entry)) return;
    const group = paletteGroup(entry);
    if (!grouped.has(group)) grouped.set(group, []);
    grouped.get(group).push(entry);
  });
  const order = query ? [...grouped.keys()] : paletteGroupOrder;
  order.forEach((group) => {
    if (grouped.get(group)?.length) sections.push([group, grouped.get(group)]);
  });
  paletteList.replaceChildren();
  paletteResults = [];
  paletteIndex = 0;
  sections.forEach(([group, entries]) => {
    const section = makeEl("div", "", "palette-group");
    section.setAttribute("role", "group");
    section.setAttribute("aria-label", group);
    const heading = makeEl("div", group, "palette-group-title");
    heading.setAttribute("aria-hidden", "true");
    section.append(heading);
    entries.forEach((entry) => {
      const i = paletteResults.push(entry) - 1;
      const [label, category] = entry;
      const b = makeEl("button", "", "palette-item");
      b.type = "button";
      b.id = "palette-item-" + i;
      b.setAttribute("role", "option");
      b.tabIndex = -1;
      b.append(makeEl("span", label, "palette-option-label"), makeEl("small", category), makeEl("span", "\u21b5", "palette-enter-hint"));
      b.lastElementChild.setAttribute("aria-hidden", "true");
      b.onclick = () => runPalette(i);
      b.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") selectPalette(i, false); });
      section.append(b);
    });
    paletteList.append(section);
  });
  if (!paletteResults.length) {
    paletteList.append(makeEl("p", "Tidak ada hasil. Coba judul atau kategori lain.", "empty"));
    paletteInput.removeAttribute("aria-activedescendant");
  } else selectPalette(0);
  paletteList.scrollTop = 0;
  const status = $(".palette-result-count", paletteDialog);
  if (status) status.textContent = paletteResults.length + " hasil";
}
function openPalette() {
  if (paletteDialog.open) {
    dismissDialog(paletteDialog);
    return;
  }
  if (labDialog.open || dialog.open) return;
  paletteReturn = document.activeElement;
  paletteExecuted = false;
  paletteInput.value = "";
  paletteInput.setAttribute("aria-expanded", "true");
  renderPalette();
  paletteDialog.showModal();
  window.portfolioMotion?.animateDialog(paletteDialog);
  paletteInput.focus();
}
$("#palette-open").addEventListener("click", openPalette);
paletteInput.addEventListener("input", renderPalette);
paletteInput.addEventListener("keydown", (e) => {
  if (e.isComposing) return;
  if (e.key === "ArrowDown") {
    e.preventDefault();
    selectPalette(paletteIndex + 1);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    selectPalette(paletteIndex - 1);
  } else if (e.key === "Enter") {
    e.preventDefault();
    runPalette(paletteIndex);
  }
});
const paletteCount = makeEl("span", "", "palette-result-count");
paletteCount.setAttribute("role", "status");
$(".palette-footer", paletteDialog).append(paletteCount);
paletteDialog.addEventListener("cancel", (e) => { e.preventDefault(); dismissDialog(paletteDialog); });
paletteDialog.addEventListener("close", () => {
  paletteInput.setAttribute("aria-expanded", "false");
  if (!paletteExecuted) paletteReturn?.focus({ preventScroll: true });
});
paletteDialog.addEventListener("click", (e) => {
  if (e.target === paletteDialog) dismissDialog(paletteDialog);
});
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    openPalette();
  }
});

// Fetch only public GitHub data; an offline portfolio remains useful on failure.
function applyGithubAvatar(p) {
  const avatar = $("#profile-avatar"),
    initials = $("#avatar-initials");
  if (!avatar || !initials) return;
  if (
    typeof p.avatar_url !== "string" ||
    !p.avatar_url.startsWith("https://avatars.githubusercontent.com/")
  )
    return;
  avatar.onload = () => {
    avatar.hidden = false;
    initials.hidden = true;
    avatar.parentElement.classList.add("initials-removed");
  };
  avatar.onerror = () => {
    avatar.hidden = true;
    initials.hidden = false;
    avatar.parentElement.classList.remove("initials-removed");
  };
  avatar.src = p.avatar_url;
}
async function loadGithubProfile() {
  if (!$("#profile-avatar")) return;
  const controller = new AbortController(),
    timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const response = await fetch("https://api.github.com/users/Haidar-Amroe", {
      headers: { Accept: "application/vnd.github+json" },
      signal: controller.signal,
    });
    if (response.ok) applyGithubAvatar(await response.json());
  } catch (_) {
  } finally {
    clearTimeout(timeout);
  }
}
async function loadGithub() {
  const button = $("#github-load"),
    status = $("#github-status"),
    list = $("#gh-list");
  if (!button || !status || !list || button.disabled) return;
  button.disabled = true;
  button.textContent = "Memuat…";
  status.textContent = "Mengambil data publik dari GitHub.";
  const controller = new AbortController(),
    timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const queries = [
      "https://api.github.com/users/Haidar-Amroe",
      "https://api.github.com/users/Haidar-Amroe/repos?sort=updated&direction=desc&per_page=3",
    ];
    const results = await Promise.all(
      queries.map((u) =>
        fetch(u, {
          headers: { Accept: "application/vnd.github+json" },
          signal: controller.signal,
        }),
      ),
    );
    if (results.some((r) => !r.ok)) throw new Error("Data unavailable");
    const [p, repos] = await Promise.all(results.map((r) => r.json()));
    if (typeof p.public_repos !== "number" || !Array.isArray(repos))
      throw new Error("Invalid data");
    $("#gh-repos").textContent = p.public_repos;
    $("#gh-followers").textContent = p.followers;
    $("#gh-following").textContent = p.following;
    list.replaceChildren();
    repos.forEach((repo) => {
      if (
        typeof repo.html_url !== "string" ||
        !repo.html_url.startsWith("https://github.com/")
      )
        return;
      const a = makeEl("a", "", "repo");
      a.href = repo.html_url;
      a.target = "_blank";
      a.rel = "noopener";
      a.append(
        makeEl("strong", repo.name),
        makeEl("span", (repo.language || "Repo") + " ↗", "muted"),
      );
      list.append(a);
    });
    list.hidden = !list.children.length;
    status.textContent =
      "Data publik dimuat • repositori diurutkan berdasarkan pembaruan.";
    button.textContent = "Muat ulang ↻";
  } catch (err) {
    status.textContent =
      "Data GitHub belum dapat dimuat. Tautan profil dan repositori proyek tetap tersedia.";
    button.textContent = "Coba lagi ↻";
  } finally {
    clearTimeout(timeout);
    button.disabled = false;
  }
}
if ($("#github-load")) {
  $("#github-load").addEventListener("click", loadGithub);
  setTimeout(loadGithub, 350);
}
if ($("#profile-avatar")) setTimeout(loadGithubProfile, 350);
// A command palette result can deep-link to and open a case or lab on its page.
const pending = new URLSearchParams(location.search);
const pendingCase = pending.get("case"),
  pendingLab = pending.get("lab");
if (pendingCase && Object.hasOwn(caseStudies, pendingCase)) {
  const owner = projectCaseKeys.has(pendingCase) ? "projects" : "experiments";
  if (currentPage === owner) requestAnimationFrame(() => openCase(pendingCase));
} else if (
  pendingLab &&
  Object.hasOwn(labDescriptions, pendingLab) &&
  currentPage === "experiments"
)
  requestAnimationFrame(() => openLab(pendingLab));
if (pendingCase || pendingLab) {
  try {
    const url = new URL(location.href);
    url.searchParams.delete("case");
    url.searchParams.delete("lab");
    window.history.replaceState(window.history.state, "", url.href);
  } catch (_) {}
}
// Reveal bento cards in short batches without hiding content when motion is disabled.
function initBentoReveal() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (!("IntersectionObserver" in window) || reduced.matches) return;
  const cards = $$("main .card");
  const order = new Map(cards.map((card, index) => [card, index]));
  const seen = new Set();
  function revealOne(card, delay) {
    if (seen.has(card) || card.hidden || reduced.matches) return;
    seen.add(card);
    observer.unobserve(card);
    if (!window.portfolioMotion?.revealCard(card, delay)) {
      card.classList.remove("reveal-pending");
      card.style.setProperty("--reveal-delay", delay + "s");
      card.classList.add("reveal-in");
      card.addEventListener("animationend", (event) => {
        if (event.target === card && event.animationName === "bento-enter") {
          card.classList.remove("reveal-in");
          card.style.removeProperty("--reveal-delay");
        }
      });
    }
  }
  function revealBatch(batch) {
    batch.sort((a, b) => order.get(a) - order.get(b))
      .forEach((card, index) => revealOne(card, Math.min(index, 4) * 0.065));
  }
  const observer = new IntersectionObserver(
    (entries) => revealBatch(entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target)),
    { rootMargin: "0px 0px 35px 0px", threshold: 0.04 },
  );
  finishBentoReveal = (card) => {
    observer.unobserve(card);
    seen.add(card);
    window.portfolioMotion?.finishCardReveal(card);
    card.classList.remove("reveal-pending", "reveal-in");
    card.style.removeProperty("--reveal-delay");
  };
  const visible = [];
  const restored = performance.getEntriesByType("navigation")[0]?.type === "back_forward";
  cards.forEach((card) => {
    if (card.hidden) return;
    const rect = card.getBoundingClientRect();
    if (card.contains(document.activeElement) || rect.bottom <= 0 || restored && rect.top < innerHeight) {
      seen.add(card);
    } else if (rect.top < innerHeight) {
      visible.push(card);
    } else {
      card.classList.add("reveal-pending");
      observer.observe(card);
    }
    // Keyboard focus must never land on an invisible or delayed card.
    card.addEventListener("focusin", () => finishBentoReveal(card));
  });
  revealBatch(visible);
  reduced.addEventListener("change", () => {
    if (!reduced.matches) return;
    observer.disconnect();
    cards.forEach((card) => {
      window.portfolioMotion?.finishCardReveal(card);
      card.classList.remove("reveal-pending", "reveal-in");
      card.style.removeProperty("--reveal-delay");
    });
  });
}
initBentoReveal();

// Pointer-only spotlight on cards that actually contain interactive controls.
function initCardSpotlights() {
  const enabled = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const cards = $$(".project-card, .lab-card, .coding-tile, .note-card, .github-card, .contact-card")
    .filter((card) => card.querySelector("a[href], button:not([disabled])"));
  let frame = 0, active = null, x = 0, y = 0;
  function clear(card) {
    card.classList.remove("spotlight-active");
    if (active !== card) return;
    active = null;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }
  function update(card, event) {
    if (!enabled.matches || event.pointerType !== "mouse" || event.buttons) return;
    if (active && active !== card) clear(active);
    active = card;
    x = event.clientX;
    y = event.clientY;
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      if (!active) return;
      const rect = active.getBoundingClientRect();
      active.style.setProperty("--spot-x", (x - rect.left) + "px");
      active.style.setProperty("--spot-y", (y - rect.top) + "px");
      active.classList.add("spotlight-active");
    });
  }
  cards.forEach((card) => {
    card.classList.add("spotlight-card");
    card.addEventListener("pointerenter", (event) => update(card, event));
    card.addEventListener("pointermove", (event) => update(card, event));
    card.addEventListener("pointerleave", () => clear(card));
    card.addEventListener("pointercancel", () => clear(card));
  });
  enabled.addEventListener("change", () => { if (!enabled.matches && active) clear(active); });
}
initCardSpotlights();

// Draw the journey connector as milestones cross the reading line of the viewport.
function initJourneyMotion() {
  const timeline = $(".timeline");
  if (!timeline) return;
  const steps = $$("li", timeline);
  if (steps.length < 2) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  function update() {
    frame = 0;
    if (reduced.matches) {
      timeline.classList.remove("timeline-motion");
      steps.forEach((step) => step.classList.remove("milestone-reached"));
      return;
    }
    const rect = timeline.getBoundingClientRect();
    const first = steps[0].offsetTop + 12;
    const last = steps[steps.length - 1].offsetTop + 12;
    const track = Math.max(1, last - first);
    const atBottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    const readingLine = innerHeight * (atBottom ? 1 : 0.76);
    const distance = readingLine - rect.top - first;
    const progress = Math.min(1, Math.max(0, distance / track));
    timeline.style.setProperty("--journey-start", first + "px");
    timeline.style.setProperty("--journey-track", track + "px");
    timeline.style.setProperty("--journey-progress", String(progress));
    timeline.classList.add("timeline-motion");
    steps.forEach((step) =>
      step.classList.toggle("milestone-reached", distance >= step.offsetTop + 12 - first - 1),
    );
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("pageshow", schedule);
  reduced.addEventListener("change", schedule);
  if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(timeline);
  update();
}
initJourneyMotion();

// Desktop navigation indicator follows pointer/focus and returns to this page.
function initNavIndicator() {
  const active = $("#nav-links a.active");
  if (!active) return;
  const indicator = makeEl("span", "", "nav-indicator");
  indicator.setAttribute("aria-hidden", "true");
  nav.append(indicator);
  nav.classList.add("has-indicator");
  const links = $$("a", nav),
    move = (link) => {
      const parent = nav.getBoundingClientRect(),
        rect = link.getBoundingClientRect();
      indicator.style.width = rect.width + "px";
      indicator.style.transform =
        "translateX(" + (rect.left - parent.left) + "px)";
    };
  links.forEach((link) => {
    link.addEventListener("pointerenter", () => move(link));
    link.addEventListener("focus", () => move(link));
  });
  nav.addEventListener("pointerleave", () => move(active));
  nav.addEventListener("focusout", (e) => {
    if (!nav.contains(e.relatedTarget)) move(active);
  });
  window.addEventListener("resize", () => move(active), { passive: true });
  if ("ResizeObserver" in window)
    new ResizeObserver(() => move(active)).observe(nav);
  document.fonts?.ready.then(() => move(active));
  move(active);
}
initNavIndicator();
$("#palette-close")?.addEventListener("click", () => dismissDialog(paletteDialog));

// A fixed back-to-top action appears only after the visitor scrolls.
const topButton = makeEl("button", "↑", "back-to-top");
topButton.type = "button";
topButton.setAttribute("aria-label", "Kembali ke atas");
topButton.title = "Kembali ke atas";
document.body.append(topButton);
const updateTopButton = () =>
  topButton.classList.toggle("visible", window.scrollY > 480);
window.addEventListener("scroll", updateTopButton, { passive: true });
updateTopButton();
topButton.addEventListener("click", () => {
  if (window.portfolioMotion?.scrollTo(0)) return;
  window.scrollTo({
    top: 0,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
  });
});

// Browser-only adaptation of FIFO and the scan/undo stack in the Java POS.
function initRetailDemo() {
  const demo = $("#retail-demo");
  if (!demo) return;
  let queue = [],
    counter = 1,
    stock = 120,
    actions = [];
  const customer = (id) => "R" + String(id).padStart(3, "0");
  function render(message) {
    const display = $("#retail-queue");
    display.replaceChildren();
    if (queue.length)
      queue.forEach((id) => display.append(makeEl("b", customer(id))));
    else display.append(makeEl("span", "Tidak ada antrean", "queue-empty"));
    $("#retail-stock").textContent = stock;
    $("#retail-cart").textContent = actions.length;
    $("#retail-total").textContent = rupiah(actions.length * 3500);
    $("#retail-add").disabled = queue.length >= 6;
    $("#retail-serve").disabled = !queue.length;
    $("#retail-scan").disabled = stock <= 0;
    $("#retail-undo").disabled = !actions.length;
    $("#retail-status").textContent = message;
  }
  function reset() {
    queue = [1, 2, 3];
    counter = 4;
    stock = 120;
    actions = [];
    render("Adaptasi browser · produk dari InventoryData.java");
  }
  $("#retail-add").addEventListener("click", () => {
    if (queue.length >= 6) return;
    queue.push(counter++);
    render(customer(queue.at(-1)) + " masuk di akhir antrean.");
  });
  $("#retail-serve").addEventListener("click", () => {
    if (!queue.length) return;
    const id = queue.shift();
    render(customer(id) + " dilayani terlebih dahulu (FIFO).");
  });
  $("#retail-scan").addEventListener("click", () => {
    if (stock <= 0) return;
    stock--;
    actions.push("899006");
    render("Produk masuk cart; stok berkurang 1.");
  });
  $("#retail-undo").addEventListener("click", () => {
    if (!actions.length) return;
    actions.pop();
    stock++;
    render("Scan terakhir dibatalkan; stok kembali 1.");
  });
  $("#retail-reset").addEventListener("click", reset);
  reset();
}
initRetailDemo();
