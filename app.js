(() => {
  const PROGRESS_KEY = "kana-kanji-progress-v1";
  const SETTINGS_KEY = "kana-kanji-settings-v1";
  const MASTERED_BOX = 4;

  const settings = Object.assign(
    { categories: ["hiragana", "katakana", "kanji"], mode: "study" },
    JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}")
  );
  const progress = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}");

  function saveSettings() {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }
  function saveProgress() {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  }
  function getProgress(id) {
    return progress[id] || { box: 0, seen: 0, correct: 0 };
  }
  function setProgress(id, patch) {
    progress[id] = Object.assign(getProgress(id), patch);
    saveProgress();
  }

  function filteredDeck() {
    return DECK.filter((c) => settings.categories.includes(c.category));
  }

  function weightForCard(card) {
    const p = getProgress(card.id);
    return Math.max(1, 5 - p.box);
  }

  function weightedPick(pool, excludeId) {
    const candidates = pool.length > 1 ? pool.filter((c) => c.id !== excludeId) : pool;
    const total = candidates.reduce((sum, c) => sum + weightForCard(c), 0);
    let roll = Math.random() * total;
    for (const card of candidates) {
      roll -= weightForCard(card);
      if (roll <= 0) return card;
    }
    return candidates[candidates.length - 1];
  }

  function cardBackHTML(card) {
    if (card.category === "kanji") {
      return `
        <div class="back-meaning">${card.meaning}</div>
        <div class="back-reading"><b>On:</b> ${card.onyomi}</div>
        <div class="back-reading"><b>Kun:</b> ${card.kunyomi}</div>
      `;
    }
    return `<div class="back-romaji">${card.romaji}</div>`;
  }

  // ---------- Category pills / mode toggle ----------
  const pillsEl = document.getElementById("category-pills");
  const modeToggleEl = document.getElementById("mode-toggle");
  const emptyStateEl = document.getElementById("empty-state");
  const studyView = document.getElementById("study-view");
  const quizView = document.getElementById("quiz-view");

  function refreshPills() {
    pillsEl.querySelectorAll(".pill").forEach((btn) => {
      btn.classList.toggle("active", settings.categories.includes(btn.dataset.cat));
    });
  }
  function refreshModeButtons() {
    modeToggleEl.querySelectorAll(".mode-btn").forEach((btn) => {
      btn.classList.toggle("active", settings.mode === btn.dataset.mode);
    });
  }

  pillsEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".pill");
    if (!btn) return;
    const cat = btn.dataset.cat;
    const active = settings.categories.includes(cat);
    if (active && settings.categories.length === 1) return; // keep at least one
    settings.categories = active
      ? settings.categories.filter((c) => c !== cat)
      : [...settings.categories, cat];
    saveSettings();
    refreshPills();
    onFilterChanged();
  });

  modeToggleEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".mode-btn");
    if (!btn) return;
    settings.mode = btn.dataset.mode;
    saveSettings();
    refreshModeButtons();
    updateViewVisibility();
  });

  function updateViewVisibility() {
    const deck = filteredDeck();
    const empty = deck.length === 0;
    emptyStateEl.classList.toggle("hidden", !empty);
    studyView.classList.toggle("hidden", empty || settings.mode !== "study");
    quizView.classList.toggle("hidden", empty || settings.mode !== "quiz");
    if (!empty) {
      if (settings.mode === "study") {
        if (!currentStudyCard()) goNext();
        else renderStudyCard();
      } else {
        startQuizRound();
      }
    }
  }

  function onFilterChanged() {
    history = [];
    historyIndex = -1;
    quizCurrent = null;
    updateProgressSummary();
    updateViewVisibility();
  }

  function updateProgressSummary() {
    const deck = filteredDeck();
    const mastered = deck.filter((c) => getProgress(c.id).box >= MASTERED_BOX).length;
    document.getElementById("mastered-count").textContent = mastered;
    document.getElementById("total-count").textContent = deck.length;
    const pct = deck.length ? Math.round((mastered / deck.length) * 100) : 0;
    document.getElementById("progress-fill").style.width = pct + "%";
    document.getElementById("quiz-progress-fill").style.width = pct + "%";
  }

  // ---------- Study mode ----------
  const cardEl = document.getElementById("card");
  const cardFrontText = document.getElementById("card-front-text");
  const cardBackContent = document.getElementById("card-back-content");
  let history = [];
  let historyIndex = -1;

  function currentStudyCard() {
    return history[historyIndex];
  }

  function renderStudyCard() {
    cardEl.classList.remove("flipped");
    const card = currentStudyCard();
    if (!card) return;
    cardFrontText.textContent = card.front;
    cardBackContent.innerHTML = cardBackHTML(card);
  }

  function goNext() {
    const deck = filteredDeck();
    if (!deck.length) return;
    if (historyIndex < history.length - 1) {
      historyIndex++;
    } else {
      const next = weightedPick(deck, currentStudyCard() && currentStudyCard().id);
      history.push(next);
      historyIndex++;
    }
    renderStudyCard();
  }

  function goPrev() {
    if (historyIndex > 0) {
      historyIndex--;
      renderStudyCard();
    }
  }

  cardEl.addEventListener("click", () => cardEl.classList.toggle("flipped"));

  document.getElementById("next-btn").addEventListener("click", goNext);
  document.getElementById("prev-btn").addEventListener("click", goPrev);

  document.getElementById("know-it-btn").addEventListener("click", () => {
    const card = currentStudyCard();
    if (!card) return;
    const p = getProgress(card.id);
    setProgress(card.id, { box: Math.min(MASTERED_BOX, p.box + 1), seen: p.seen + 1 });
    updateProgressSummary();
    goNext();
  });

  document.getElementById("still-learning-btn").addEventListener("click", () => {
    const card = currentStudyCard();
    if (!card) return;
    const p = getProgress(card.id);
    setProgress(card.id, { box: 0, seen: p.seen + 1 });
    updateProgressSummary();
    goNext();
  });

  document.addEventListener("keydown", (e) => {
    if (settings.mode !== "study" || studyView.classList.contains("hidden")) return;
    if (e.key === "ArrowRight") goNext();
    else if (e.key === "ArrowLeft") goPrev();
    else if (e.key === " ") {
      e.preventDefault();
      cardEl.classList.toggle("flipped");
    }
  });

  // ---------- Quiz mode ----------
  const quizFrontText = document.getElementById("quiz-front-text");
  const quizOptionsEl = document.getElementById("quiz-options");
  const quizScoreEl = document.getElementById("quiz-score");
  const quizTotalEl = document.getElementById("quiz-total");
  let quizScore = 0;
  let quizTotal = 0;
  let quizCurrent = null;
  let quizLocked = false;

  function answerLabel(card) {
    return card.category === "kanji" ? card.meaning : card.romaji;
  }

  function startQuizRound() {
    const deck = filteredDeck();
    if (!deck.length) return;
    quizLocked = false;
    quizCurrent = weightedPick(deck, quizCurrent && quizCurrent.id);
    quizFrontText.textContent = quizCurrent.front;

    const correctLabel = answerLabel(quizCurrent);
    const pool = deck.filter((c) => c.id !== quizCurrent.id && answerLabel(c) !== correctLabel);
    const distractors = [];
    const usedLabels = new Set([correctLabel]);
    const poolCopy = [...pool];
    while (distractors.length < 3 && poolCopy.length) {
      const idx = Math.floor(Math.random() * poolCopy.length);
      const candidate = poolCopy.splice(idx, 1)[0];
      const label = answerLabel(candidate);
      if (usedLabels.has(label)) continue;
      usedLabels.add(label);
      distractors.push(candidate);
    }
    const options = [quizCurrent, ...distractors].sort(() => Math.random() - 0.5);

    quizOptionsEl.innerHTML = "";
    options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.className = "quiz-option";
      btn.type = "button";
      btn.textContent = answerLabel(opt);
      btn.addEventListener("click", () => handleQuizAnswer(opt, btn));
      quizOptionsEl.appendChild(btn);
    });
  }

  function handleQuizAnswer(chosen, btnEl) {
    if (quizLocked) return;
    quizLocked = true;
    const correct = chosen.id === quizCurrent.id;
    const p = getProgress(quizCurrent.id);
    setProgress(quizCurrent.id, {
      box: correct ? Math.min(MASTERED_BOX, p.box + 1) : 0,
      seen: p.seen + 1,
      correct: p.correct + (correct ? 1 : 0),
    });
    quizTotal++;
    if (correct) quizScore++;
    quizScoreEl.textContent = quizScore;
    quizTotalEl.textContent = quizTotal;
    updateProgressSummary();

    btnEl.classList.add(correct ? "correct" : "incorrect");
    if (!correct) {
      const rightBtn = [...quizOptionsEl.children].find(
        (b) => b.textContent === answerLabel(quizCurrent)
      );
      if (rightBtn) rightBtn.classList.add("correct");
    }
    [...quizOptionsEl.children].forEach((b) => (b.disabled = true));

    setTimeout(startQuizRound, correct ? 550 : 1400);
  }

  // ---------- Init ----------
  refreshPills();
  refreshModeButtons();
  onFilterChanged();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js").catch(() => {});
    });
  }
})();
