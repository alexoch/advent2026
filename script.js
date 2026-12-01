const STORAGE_KEY = "advent_opened_days";

function getOpenedDays() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function markDayOpened(day) {
  const opened = getOpenedDays();
  if (!opened.includes(day)) {
    opened.push(day);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(opened));
  }
}

// Скільки вікон розблоковано сьогодні.
// Грудень цього року -> номер дня. Після грудня -> все відкрито. До грудня -> нічого (сайт ще не "живе").
function getUnlockedCount() {
  const now = new Date();
  const month = now.getMonth(); // 0 = січень, 11 = грудень
  if (month === 11) return now.getDate();
  if (month === 0) return TOTAL_WINDOWS; // січень - грудень уже минув
  return 0;
}

function buildWindows() {
  const grid = document.getElementById("windowsGrid");
  const unlockedCount = getUnlockedCount();
  const opened = getOpenedDays();

  for (let day = 1; day <= TOTAL_WINDOWS; day++) {
    const btn = document.createElement("button");
    btn.className = "window";
    btn.textContent = day;
    btn.setAttribute("aria-label", `День ${day}`);

    const isUnlocked = day <= unlockedCount;
    const isOpened = opened.includes(day);

    if (isOpened) {
      btn.classList.add("opened");
    } else if (isUnlocked) {
      btn.classList.add("unlocked");
    } else {
      btn.classList.add("locked");
      btn.disabled = true;
    }

    if (isUnlocked) {
      btn.addEventListener("click", () => openDay(day));
    }

    grid.appendChild(btn);
  }
}

// --- Модалка ---

const modalOverlay = document.getElementById("modalOverlay");
const modalClose = document.getElementById("modalClose");
const boxStage = document.getElementById("boxStage");
const giftBox = document.getElementById("giftBox");
const boxHint = document.getElementById("boxHint");
const revealStage = document.getElementById("revealStage");
const giftIcon = document.getElementById("giftIcon");
const giftTitle = document.getElementById("giftTitle");
const giftSub = document.getElementById("giftSub");
const giftStory = document.getElementById("giftStory");
const acceptBtn = document.getElementById("acceptBtn");

let currentDay = null;

function openDay(day) {
  currentDay = day;
  const data = ADVENT_DAYS_BY_NUMBER[day];

  // Скинути стан модалки
  boxStage.hidden = false;
  revealStage.hidden = true;
  giftBox.classList.remove("shaking", "opening");
  boxHint.textContent = "Натисни на скриньку, щоб відкрити";

  modalOverlay.classList.add("open");

  giftBox.onclick = () => revealGift(data);
}

function revealGift(data) {
  giftBox.classList.add("shaking");
  boxHint.textContent = "...";

  setTimeout(() => {
    giftBox.classList.add("opening");
    setTimeout(() => {
      boxStage.hidden = true;
      revealStage.hidden = false;

      if (data) {
        if (data.image) {
          giftIcon.innerHTML = `<img src="${data.image}" alt="${data.giftName}" />`;
        } else {
          giftIcon.innerHTML = "";
          giftIcon.textContent = data.icon || "🎁";
        }
        giftTitle.textContent = data.title || data.giftName;
        giftSub.textContent = data.giftName || "";
        giftStory.innerHTML = "";
        giftStory.textContent = data.story || "";
      } else {
        giftIcon.textContent = "🎄";
        giftTitle.textContent = "Ельф ще готує цей день";
        giftSub.textContent = "";
        giftStory.textContent =
          "Загляни трохи пізніше - історія і подарунок цього дня ще в дорозі.";
      }
    }, 500);
  }, 500);
}

acceptBtn.addEventListener("click", () => {
  if (currentDay) {
    const data = ADVENT_DAYS_BY_NUMBER[currentDay];
    if (data) {
      markDayOpened(currentDay);
      const windowBtn = document.querySelectorAll(".window")[currentDay - 1];
      if (windowBtn) {
        windowBtn.classList.remove("unlocked");
        windowBtn.classList.add("opened");
      }
    }
  }
  closeModal();
});

function closeModal() {
  modalOverlay.classList.remove("open");
  currentDay = null;
}

modalClose.addEventListener("click", closeModal);
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});

document.addEventListener("DOMContentLoaded", buildWindows);
