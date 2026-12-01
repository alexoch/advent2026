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

// Розкладка фасаду: які номери днів де стоять.
// Ліва і права вежі - вузькі колони по 5 вікон. Центральна частина - 4x4 вікна
// зверху, і ряд першого поверху з дверима знизу.
const TOWER_LEFT_DAYS = [1, 7, 13, 19, 25];
const TOWER_RIGHT_DAYS = [6, 12, 18, 24, 31];
const CORE_UPPER_DAYS = [2, 3, 4, 5, 8, 9, 10, 11, 14, 15, 16, 17, 20, 21, 22, 23];
const CORE_GROUND_DAYS = [26, 27, 28, 29, 30];

function createWindowButton(day, unlockedCount, opened) {
  const btn = document.createElement("button");
  btn.className = "window";
  btn.dataset.day = day;
  btn.innerHTML = `<span class="num">${day}</span>`;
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

  return btn;
}

function buildWindows() {
  const unlockedCount = getUnlockedCount();
  const opened = getOpenedDays();

  const towerLeft = document.getElementById("towerLeftWindows");
  const towerRight = document.getElementById("towerRightWindows");
  const coreUpper = document.getElementById("coreUpperWindows");
  const coreGround = document.getElementById("coreGroundRow");

  TOWER_LEFT_DAYS.forEach((day) =>
    towerLeft.appendChild(createWindowButton(day, unlockedCount, opened))
  );
  TOWER_RIGHT_DAYS.forEach((day) =>
    towerRight.appendChild(createWindowButton(day, unlockedCount, opened))
  );
  CORE_UPPER_DAYS.forEach((day) =>
    coreUpper.appendChild(createWindowButton(day, unlockedCount, opened))
  );

  // Перший поверх: кілька вікон, потім двері по центру, потім решта вікон.
  const [d1, d2, d3, d4, d5] = CORE_GROUND_DAYS;
  [d1, d2, d3].forEach((day) =>
    coreGround.appendChild(createWindowButton(day, unlockedCount, opened))
  );
  const door = document.createElement("div");
  door.className = "door";
  coreGround.appendChild(door);
  [d4, d5].forEach((day) =>
    coreGround.appendChild(createWindowButton(day, unlockedCount, opened))
  );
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
      const windowBtn = document.querySelector(`.window[data-day="${currentDay}"]`);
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
