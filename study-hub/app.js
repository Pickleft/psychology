// Interactive Study Hub Controller (Offline-safe, localStorage progress, tooltips, flashcards, quizzes, Calm Reset)

(function () {
  const DATA = window.STUDY_DATA;
  const STORAGE_KEY = "wop_study_hub_v1";

  let state = {
    chapterId: "C3",
    mode: "learn", // learn | visuals | flashcards | quiz | dictionary | map
    focusMode: false,
    focusIndex: 0,
    theme: "light",
    understood: {}, // { topicId: true }
    fcKnown: {},    // { "C3-0": true }
    fcIndex: 0,
    fcFlipped: false,
    fcOnlyLearning: false,
    quizAnswers: {} // { "C3-0": selectedIndex }
  };

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      if (saved.understood) state.understood = saved.understood;
      if (saved.fcKnown) state.fcKnown = saved.fcKnown;
      if (saved.theme) state.theme = saved.theme;
      if (saved.chapterId) state.chapterId = saved.chapterId;
    } catch (e) {}
    document.documentElement.setAttribute("data-theme", state.theme);
    const themeBtn = document.getElementById("btn-theme");
    if (themeBtn) themeBtn.textContent = state.theme === "dark" ? "Light Mode" : "Dark Mode";
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        understood: state.understood,
        fcKnown: state.fcKnown,
        theme: state.theme,
        chapterId: state.chapterId
      }));
    } catch (e) {}
  }

  function getChapter() {
    return DATA.chapters.find(c => c.id === state.chapterId) || DATA.chapters[0];
  }

  // Wrap known glossary terms with clickable/hoverable dotted spans (skipping existing tags)
  function decorateGlossary(html) {
    const terms = Object.keys(DATA.glossary).sort((a, b) => b.length - a.length);
    const parts = html.split(/(<[^>]+>)/g);
    const used = new Set();
    return parts.map(part => {
      if (part.startsWith("<")) return part;
      let out = part;
      for (const term of terms) {
        if (used.has(term)) continue;
        const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const rx = new RegExp(`\\b(${escaped})\\b`, "i");
        if (rx.test(out)) {
          out = out.replace(rx, `<span class="term" data-term="${term}" tabindex="0">$1</span>`);
          used.add(term);
        }
      }
      return out;
    }).join("");
  }

  // Tooltip handling
  const tipPop = document.getElementById("tooltip-pop");
  const tipTerm = document.getElementById("tooltip-term");
  const tipBody = document.getElementById("tooltip-body");

  function showTooltip(termKey, anchorEl) {
    const entry = DATA.glossary[termKey];
    if (!entry) return;
    tipTerm.textContent = termKey.charAt(0).toUpperCase() + termKey.slice(1) + ` (${entry.ch})`;
    tipBody.textContent = entry.def;
    tipPop.classList.add("show");
    const rect = anchorEl.getBoundingClientRect();
    const popW = Math.min(340, window.innerWidth - 24);
    let left = rect.left;
    if (left + popW > window.innerWidth - 12) left = window.innerWidth - popW - 12;
    if (left < 12) left = 12;
    let top = rect.bottom + 8;
    if (top + 140 > window.innerHeight) top = Math.max(12, rect.top - 120);
    tipPop.style.left = left + "px";
    tipPop.style.top = top + "px";
  }

  function hideTooltip() {
    tipPop.classList.remove("show");
  }

  document.getElementById("tooltip-close").addEventListener("click", hideTooltip);
  document.addEventListener("click", (e) => {
    const t = e.target.closest(".term");
    if (t) {
      e.stopPropagation();
      showTooltip(t.dataset.term, t);
    } else if (!e.target.closest("#tooltip-pop")) {
      hideTooltip();
    }
  });

  // Render sidebar chapter nav + overall mastery
  function renderSidebar() {
    const nav = document.getElementById("chapter-nav");
    let totalTopics = 0;
    let doneTopics = 0;

    nav.innerHTML = DATA.chapters.map(ch => {
      const chTotal = ch.topics.length;
      const chDone = ch.topics.filter(t => state.understood[t.id]).length;
      totalTopics += chTotal;
      doneTopics += chDone;
      const pct = Math.round((chDone / chTotal) * 100);
      const isActive = ch.id === state.chapterId && !["dictionary", "map"].includes(state.mode);
      return `
        <button class="chapter-btn ${isActive ? "active" : ""}" data-ch="${ch.id}">
          <div class="chapter-btn-row">
            <span class="chapter-badge">${ch.code}</span>
            <span style="font-size:11.5px;color:var(--text-muted);">${chDone}/${chTotal}</span>
          </div>
          <div class="chapter-name">${ch.title}</div>
          <div class="chapter-mini-bar"><div class="chapter-mini-fill" style="width:${pct}%"></div></div>
        </button>
      `;
    }).join("");

    const overallPct = totalTopics ? Math.round((doneTopics / totalTopics) * 100) : 0;
    document.getElementById("overall-pct").textContent = overallPct + "%";
    document.getElementById("overall-fill").style.width = overallPct + "%";
    document.getElementById("overall-count").textContent = `${doneTopics} of ${totalTopics} topics marked understood`;

    nav.querySelectorAll(".chapter-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.chapterId = btn.dataset.ch;
        state.focusIndex = 0;
        state.fcIndex = 0;
        state.fcFlipped = false;
        if (state.mode === "dictionary" || state.mode === "map") state.mode = "learn";
        saveState();
        renderAll();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  }

  function renderTabs() {
    document.querySelectorAll(".mode-tab").forEach(tab => {
      tab.classList.toggle("active", tab.dataset.mode === state.mode);
    });
    const fBtn = document.getElementById("btn-focus");
    fBtn.classList.toggle("active-toggle", state.focusMode);
    fBtn.textContent = state.focusMode ? "1-at-a-Time: ON" : "1-at-a-Time Mode";
  }

  function renderHero(ch) {
    return `
      <section class="chapter-hero">
        <span class="hero-tag">${ch.code} Exam Module</span>
        <h2>${ch.title}</h2>
        <p class="hero-sub">${ch.subtitle}</p>
        <div class="lo-box">
          <h4>Official Textbook Learning Objectives</h4>
          <ul>${ch.los.map(l => `<li>${l}</li>`).join("")}</ul>
        </div>
      </section>
    `;
  }

  function renderHardWordsBar(ch) {
    return `
      <section class="hard-words-bar">
        <h3>Hard Words Decoded for ${ch.code} (Click any word for plain-English meaning)</h3>
        <div class="word-chips">
          ${ch.hardWords.map((w, i) => `<button class="word-chip ${i === 0 ? "selected" : ""}" data-hw="${w}">${w}</button>`).join("")}
        </div>
        <div id="hw-def" class="word-def-panel">
          <strong>${ch.hardWords[0]}:</strong> ${DATA.glossary[ch.hardWords[0]] ? DATA.glossary[ch.hardWords[0]].def : ""}
        </div>
      </section>
    `;
  }

  function renderTopicCard(t) {
    const done = !!state.understood[t.id];
    return `
      <article class="topic-card ${done ? "understood" : ""}" id="${t.id}">
        <div class="topic-header">
          <div>
            <div class="topic-num">${t.num}</div>
            <h3 class="topic-title">${t.title}</h3>
          </div>
          <button class="check-btn ${done ? "done" : ""}" data-check="${t.id}">
            ${done ? "Understood ✓" : "Mark Understood"}
          </button>
        </div>
        <div class="big-idea"><strong>Plain-English Big Idea:</strong> ${t.bigIdea}</div>
        <ul class="essentials-list">
          ${t.essentials.map(e => `<li>${decorateGlossary(e)}</li>`).join("")}
        </ul>
        <div class="example-box"><strong>Real-Life Example:</strong> ${t.example}</div>
        ${t.visualId ? `<div class="visual-mount" data-vid="${t.visualId}"></div>` : ""}
        <div class="exam-tip"><strong>Exam Tip / Trap to Watch:</strong> ${t.examTip}</div>
      </article>
    `;
  }

  function renderLearn(ch, wrap) {
    const topicsToShow = state.focusMode ? [ch.topics[Math.min(state.focusIndex, ch.topics.length - 1)]] : ch.topics;
    let focusBar = "";
    if (state.focusMode) {
      focusBar = `
        <div class="focus-controls">
          <span><strong>Calm Focus Mode:</strong> Section ${state.focusIndex + 1} of ${ch.topics.length} (one bite-sized topic at a time)</span>
          <div style="display:flex;gap:8px;">
            <button id="f-prev" class="btn" ${state.focusIndex === 0 ? "disabled" : ""}>Previous</button>
            <button id="f-next" class="btn btn-primary" ${state.focusIndex >= ch.topics.length - 1 ? "disabled" : ""}>Next Section</button>
          </div>
        </div>
      `;
    }
    wrap.innerHTML = renderHero(ch) + renderHardWordsBar(ch) + focusBar + topicsToShow.map(renderTopicCard).join("");

    // Bind hard-word chips
    wrap.querySelectorAll(".word-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        wrap.querySelectorAll(".word-chip").forEach(c => c.classList.remove("selected"));
        chip.classList.add("selected");
        const key = chip.dataset.hw;
        const entry = DATA.glossary[key];
        wrap.querySelector("#hw-def").innerHTML = `<strong>${key}:</strong> ${entry ? entry.def : ""}`;
      });
    });

    // Bind understood toggles
    wrap.querySelectorAll(".check-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const tid = btn.dataset.check;
        state.understood[tid] = !state.understood[tid];
        saveState();
        renderSidebar();
        renderAll();
      });
    });

    // Bind focus nav
    if (state.focusMode) {
      const prev = wrap.querySelector("#f-prev");
      const next = wrap.querySelector("#f-next");
      if (prev) prev.addEventListener("click", () => { state.focusIndex = Math.max(0, state.focusIndex - 1); renderAll(); });
      if (next) next.addEventListener("click", () => { state.focusIndex = Math.min(ch.topics.length - 1, state.focusIndex + 1); renderAll(); });
    }

    // Mount interactive diagrams inside topic cards
    wrap.querySelectorAll(".visual-mount").forEach(m => {
      window.DIAGRAMS.render(m.dataset.vid, m);
    });
  }

  function renderVisuals(ch, wrap) {
    wrap.innerHTML = `
      <section class="chapter-hero">
        <span class="hero-tag">${ch.code} Visual Lab</span>
        <h2>Interactive Graphs, Matrices &amp; Simulators</h2>
        <p class="hero-sub">Click, toggle, and slide through every core model in ${ch.code} to lock in how the pieces move together.</p>
      </section>
      ${ch.visuals.map(v => `<div class="visual-mount" data-vid="${v}"></div>`).join("")}
    `;
    wrap.querySelectorAll(".visual-mount").forEach(m => window.DIAGRAMS.render(m.dataset.vid, m));
  }

  function renderFlashcards(ch, wrap) {
    const deck = ch.flashcards.map((fc, idx) => ({ ...fc, key: `${ch.id}-${idx}`, idx }));
    const filtered = state.fcOnlyLearning ? deck.filter(d => !state.fcKnown[d.key]) : deck;
    const knownCount = deck.filter(d => state.fcKnown[d.key]).length;

    if (!filtered.length) {
      wrap.innerHTML = `
        <section class="chapter-hero">
          <span class="hero-tag">${ch.code} Flashcards</span>
          <h2>All ${deck.length} Cards Mastered!</h2>
          <p class="hero-sub">You marked every single flashcard in ${ch.code} as known. Great work!</p>
          <button id="fc-show-all" class="btn btn-primary">Review Full Deck Again</button>
        </section>
      `;
      wrap.querySelector("#fc-show-all").addEventListener("click", () => {
        state.fcOnlyLearning = false;
        state.fcIndex = 0;
        renderAll();
      });
      return;
    }

    if (state.fcIndex >= filtered.length) state.fcIndex = 0;
    const card = filtered[state.fcIndex];
    const isKnown = !!state.fcKnown[card.key];

    wrap.innerHTML = `
      <section class="chapter-hero">
        <span class="hero-tag">${ch.code} Active Recall</span>
        <h2>Flashcards (${knownCount}/${deck.length} Mastered)</h2>
        <p class="hero-sub">Click the card to reveal the academic answer. Zero timers, zero rush.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button id="fc-filter-all" class="pill-btn ${!state.fcOnlyLearning ? "active" : ""}">All Cards (${deck.length})</button>
          <button id="fc-filter-rem" class="pill-btn ${state.fcOnlyLearning ? "active" : ""}">Still Learning (${deck.length - knownCount})</button>
        </div>
      </section>
      <div class="flashcard-stage">
        <div id="fc-card" class="flashcard ${state.fcFlipped ? "flipped" : ""}">
          <div class="fc-meta">
            <span>Card ${state.fcIndex + 1} of ${filtered.length}</span>
            <span>${state.fcFlipped ? "Answer" : "Question"}</span>
          </div>
          <div class="fc-body">${state.fcFlipped ? card.a : card.q}</div>
          <div class="fc-hint">${state.fcFlipped ? "Click card to flip back" : "Click card to see answer"}</div>
        </div>
        <div class="fc-actions">
          <button id="fc-prev" class="btn">Previous</button>
          <button id="fc-flip" class="btn btn-sage">${state.fcFlipped ? "Show Question" : "Flip Card"}</button>
          <button id="fc-toggle-known" class="btn ${isKnown ? "btn-primary" : ""}">
            ${isKnown ? "Got It ✓ (Click to Undo)" : "Mark Got It ✓"}
          </button>
          <button id="fc-next" class="btn">Next</button>
        </div>
      </div>
    `;

    const flip = () => { state.fcFlipped = !state.fcFlipped; renderAll(); };
    wrap.querySelector("#fc-card").addEventListener("click", flip);
    wrap.querySelector("#fc-flip").addEventListener("click", flip);
    wrap.querySelector("#fc-prev").addEventListener("click", () => {
      state.fcIndex = (state.fcIndex - 1 + filtered.length) % filtered.length;
      state.fcFlipped = false;
      renderAll();
    });
    wrap.querySelector("#fc-next").addEventListener("click", () => {
      state.fcIndex = (state.fcIndex + 1) % filtered.length;
      state.fcFlipped = false;
      renderAll();
    });
    wrap.querySelector("#fc-toggle-known").addEventListener("click", () => {
      state.fcKnown[card.key] = !state.fcKnown[card.key];
      saveState();
      renderAll();
    });
    wrap.querySelector("#fc-filter-all").addEventListener("click", () => { state.fcOnlyLearning = false; state.fcIndex = 0; state.fcFlipped = false; renderAll(); });
    wrap.querySelector("#fc-filter-rem").addEventListener("click", () => { state.fcOnlyLearning = true; state.fcIndex = 0; state.fcFlipped = false; renderAll(); });
  }

  function renderQuiz(ch, wrap) {
    let answered = 0;
    let correct = 0;
    ch.quiz.forEach((item, i) => {
      const k = `${ch.id}-${i}`;
      if (state.quizAnswers[k] !== undefined) {
        answered++;
        if (state.quizAnswers[k] === item.ans) correct++;
      }
    });

    wrap.innerHTML = `
      <section class="chapter-hero">
        <span class="hero-tag">${ch.code} Calm Scenario Quiz</span>
        <h2>Exam-Style Practice (${correct}/${ch.quiz.length} Correct so far)</h2>
        <p class="hero-sub">No timer and no penalties. Every question explains WHY the right answer works so mistakes turn straight into exam points.</p>
        <button id="q-reset" class="btn">Retry ${ch.code} Quiz</button>
      </section>
      ${ch.quiz.map((item, i) => {
        const k = `${ch.id}-${i}`;
        const picked = state.quizAnswers[k];
        const done = picked !== undefined;
        return `
          <div class="quiz-card">
            <div class="topic-num">Question ${i + 1} of ${ch.quiz.length}</div>
            <div class="quiz-q">${item.q}</div>
            <div class="quiz-options">
              ${item.opts.map((opt, oi) => {
                let cls = "";
                if (done) {
                  if (oi === item.ans) cls = "correct";
                  else if (oi === picked) cls = "wrong";
                }
                return `<button class="quiz-opt ${cls}" data-qi="${i}" data-oi="${oi}" ${done ? "disabled" : ""}>${opt}</button>`;
              }).join("")}
            </div>
            ${done ? `
              <div class="quiz-explain">
                <strong>${picked === item.ans ? "Spot on!" : "Good learning moment:"}</strong> ${item.explain}
              </div>
            ` : ""}
          </div>
        `;
      }).join("")}
    `;

    wrap.querySelector("#q-reset").addEventListener("click", () => {
      ch.quiz.forEach((_, i) => delete state.quizAnswers[`${ch.id}-${i}`]);
      renderAll();
    });
    wrap.querySelectorAll(".quiz-opt").forEach(btn => {
      btn.addEventListener("click", () => {
        state.quizAnswers[`${ch.id}-${btn.dataset.qi}`] = +btn.dataset.oi;
        renderAll();
      });
    });
  }

  function renderDictionary(wrap) {
    wrap.innerHTML = `
      <section class="chapter-hero">
        <span class="hero-tag">Master Decoder</span>
        <h2>Hard Academic Words Dictionary</h2>
        <p class="hero-sub">Search any tricky term from Chapters 3, 4, 5, 7, 9, and 13 for an instant plain-English explanation.</p>
      </section>
      <input id="dict-search" class="search-input" type="text" placeholder="Type any word (e.g. homeostasis, adverse impact, mediator, halo)..." />
      <div id="dict-grid" class="dict-grid"></div>
    `;
    const entries = Object.entries(DATA.glossary).sort((a, b) => a[0].localeCompare(b[0]));
    const draw = (q) => {
      const term = q.trim().toLowerCase();
      const list = entries.filter(([k, v]) => !term || k.toLowerCase().includes(term) || v.def.toLowerCase().includes(term) || v.ch.toLowerCase().includes(term));
      wrap.querySelector("#dict-grid").innerHTML = list.map(([k, v]) => `
        <div class="dict-item">
          <h4><span>${k}</span><span class="chapter-badge">${v.ch}</span></h4>
          <p>${v.def}</p>
        </div>
      `).join("") || `<p style="color:var(--text-muted);">No matching terms found.</p>`;
    };
    draw("");
    wrap.querySelector("#dict-search").addEventListener("input", (e) => draw(e.target.value));
  }

  function renderMap(wrap) {
    wrap.innerHTML = `
      <section class="chapter-hero">
        <span class="hero-tag">Big Picture</span>
        <h2>How Every Exam Chapter Connects (Zero Overlap)</h2>
        <p class="hero-sub">Because your notes never repeat earlier chapters, use this bird's-eye map to connect concepts smoothly in exam essays.</p>
      </section>
      ${DATA.chapterMap.map(m => `
        <div class="topic-card">
          <div class="topic-header" style="margin-bottom:6px;">
            <div>
              <div class="topic-num">${m.id}</div>
              <h3 class="topic-title">${m.title}</h3>
            </div>
            ${m.id !== "C2" ? `<button class="btn btn-sage map-jump" data-ch="${m.id}">Open ${m.id}</button>` : `<span class="chapter-badge">Your Notes</span>`}
          </div>
          <p style="margin:0;font-size:14.5px;color:var(--text-muted);">${m.link}</p>
        </div>
      `).join("")}
    `;
    wrap.querySelectorAll(".map-jump").forEach(btn => {
      btn.addEventListener("click", () => {
        state.chapterId = btn.dataset.ch;
        state.mode = "learn";
        renderAll();
      });
    });
  }

  function renderAll() {
    renderSidebar();
    renderTabs();
    const wrap = document.getElementById("content-wrap");
    const ch = getChapter();
    if (state.mode === "learn") renderLearn(ch, wrap);
    else if (state.mode === "visuals") renderVisuals(ch, wrap);
    else if (state.mode === "flashcards") renderFlashcards(ch, wrap);
    else if (state.mode === "quiz") renderQuiz(ch, wrap);
    else if (state.mode === "dictionary") renderDictionary(wrap);
    else if (state.mode === "map") renderMap(wrap);
  }

  // Topbar bindings
  document.querySelectorAll(".mode-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      state.mode = tab.dataset.mode;
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  document.getElementById("btn-focus").addEventListener("click", () => {
    state.focusMode = !state.focusMode;
    state.focusIndex = 0;
    if (state.mode !== "learn") state.mode = "learn";
    renderAll();
  });

  document.getElementById("btn-dictionary").addEventListener("click", () => {
    state.mode = "dictionary";
    renderAll();
  });

  document.getElementById("btn-map").addEventListener("click", () => {
    state.mode = "map";
    renderAll();
  });

  document.getElementById("btn-theme").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", state.theme);
    document.getElementById("btn-theme").textContent = state.theme === "dark" ? "Light Mode" : "Dark Mode";
    saveState();
  });

  document.getElementById("btn-reset-progress").addEventListener("click", () => {
    if (!confirm("Reset all saved mastery checkmarks and flashcard progress?")) return;
    state.understood = {};
    state.fcKnown = {};
    state.quizAnswers = {};
    saveState();
    renderAll();
  });

  // Calm Breathing Modal (4s inhale -> 4s hold -> 6s exhale)
  let breathTimer = null;
  const bBack = document.getElementById("breath-backdrop");
  const bCirc = document.getElementById("breath-circle");
  const bSub = document.getElementById("breath-sub");
  const bStart = document.getElementById("breath-start");

  function stopBreathing() {
    if (breathTimer) clearTimeout(breathTimer);
    breathTimer = null;
    bCirc.className = "breath-circle";
    bCirc.textContent = "Ready";
    bSub.textContent = "Click Start when ready";
    bStart.textContent = "Start Breathing";
  }

  function runBreathCycle(round) {
    if (round > 4) {
      bCirc.className = "breath-circle";
      bCirc.textContent = "Calm";
      bSub.textContent = "4 calm cycles done. Take it one section at a time; you have got this.";
      bStart.textContent = "Run Again";
      breathTimer = null;
      return;
    }
    bCirc.className = "breath-circle inhale";
    bCirc.textContent = "Breathe In";
    bSub.textContent = `Cycle ${round} of 4: Slow inhale through nose (4s)...`;
    breathTimer = setTimeout(() => {
      bCirc.className = "breath-circle hold";
      bCirc.textContent = "Hold";
      bSub.textContent = `Cycle ${round} of 4: Gentle hold (4s)...`;
      breathTimer = setTimeout(() => {
        bCirc.className = "breath-circle exhale";
        bCirc.textContent = "Breathe Out";
        bSub.textContent = `Cycle ${round} of 4: Long slow exhale, drop your shoulders (6s)...`;
        breathTimer = setTimeout(() => runBreathCycle(round + 1), 6000);
      }, 4000);
    }, 4000);
  }

  document.getElementById("btn-breathe").addEventListener("click", () => {
    stopBreathing();
    bBack.classList.add("open");
  });
  document.getElementById("breath-close").addEventListener("click", () => {
    stopBreathing();
    bBack.classList.remove("open");
  });
  bStart.addEventListener("click", () => {
    if (breathTimer) { stopBreathing(); return; }
    bStart.textContent = "Stop";
    runBreathCycle(1);
  });

  loadState();
  renderAll();
})();
