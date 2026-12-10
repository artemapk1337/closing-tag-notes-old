// Закрывающий тег — тема, прогресс чтения, фильтр и лайки

const root = document.documentElement;
const themeButton = document.getElementById("theme-toggle");
const themeIcon = themeButton.querySelector(".theme-toggle__icon");
const themeText = themeButton.querySelector(".theme-toggle__text");
const THEME_KEY = "closing-tag-theme";

function applyTheme(theme) {
  root.dataset.theme = theme;
  const isDark = theme === "dark";
  themeButton.setAttribute("aria-pressed", String(isDark));
  themeIcon.textContent = isDark ? "☾" : "☀";
  themeText.textContent = isDark ? "тёмная" : "светлая";
}

function savedTheme() {
  try {
    const value = localStorage.getItem(THEME_KEY);
    if (value === "dark" || value === "light") return value;
  } catch {
    /* ignore */
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

applyTheme(savedTheme());

themeButton.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    /* ignore */
  }
});

/* Прогресс чтения */

const progressBar = document.getElementById("progress-bar");

function updateProgress() {
  const scrollTop = window.scrollY;
  const height = document.documentElement.scrollHeight - window.innerHeight;
  const progress = height > 0 ? Math.min(1, scrollTop / height) : 0;
  progressBar.style.width = `${progress * 100}%`;
}

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
updateProgress();

/* Фильтр заметок */

const posts = [...document.querySelectorAll(".post")];
const filters = [...document.querySelectorAll(".filter")];
const postsCount = document.getElementById("posts-count");

function plural(value, forms) {
  const mod10 = value % 10;
  const mod100 = value % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return forms[1];
  return forms[2];
}

function applyFilter(filter) {
  let visible = 0;

  posts.forEach((post) => {
    const tags = (post.dataset.tags || "").split(" ");
    const show = filter === "all" || tags.includes(filter);
    post.hidden = !show;
    if (show) visible += 1;
  });

  filters.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  });

  postsCount.textContent = `${visible} ${plural(visible, ["заметка", "заметки", "заметок"])}`;
}

filters.forEach((button) => {
  button.addEventListener("click", () => applyFilter(button.dataset.filter));
});

applyFilter("all");

/* Лайки */

const likesKey = "closing-tag-likes";

function readLikes() {
  try {
    const value = JSON.parse(localStorage.getItem(likesKey) ?? "{}");
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

const likes = readLikes();

document.querySelectorAll(".like").forEach((button) => {
  const id = button.dataset.id;
  const base = Number(button.dataset.likes) || 0;
  const count = button.querySelector(".like__count");
  const stored = likes[id];
  let liked = Boolean(stored?.liked);
  let value = Number(stored?.count) || base;

  function render() {
    button.setAttribute("aria-pressed", String(liked));
    count.textContent = String(value);
    button.querySelector(".visually-hidden").textContent = liked
      ? "Убрать отметку «нравится»"
      : "Поставить отметку «нравится»";
  }

  button.addEventListener("click", () => {
    if (liked) {
      value -= 1;
      likes[id] = { liked: false, count: value };
    } else {
      value += 1;
      likes[id] = { liked: true, count: value };
    }
    // Перечитываем состояние из локальной переменной
    liked = !liked;
    try {
      localStorage.setItem(likesKey, JSON.stringify(likes));
    } catch {
      /* ignore */
    }
    render();
  });

  render();
});
