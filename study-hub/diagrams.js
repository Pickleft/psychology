// Interactive SVG Diagrams, Graphs, 2x2 Matrices & Live Simulators for C3, C4, C5, C7, C9, C13

window.DIAGRAMS = {
  render: function (id, container) {
    const fn = this.builders[id];
    if (!fn) return;
    container.innerHTML = "";
    fn(container);
  },

  builders: {
    "c3-reinforcement": function (el) {
      const bars = [
        { label: "Social Recognition", pct: 10, color: "#6366f1", note: "Public praise/awards. Risk: feels like an 'empty reward' if detached from tangible outcomes (Bandura, 1986)." },
        { label: "Feedback", pct: 17, color: "#0284c7", note: "Gives specific information on performance discrepancies and expectations." },
        { label: "Money", pct: 23, color: "#d97706", note: "Highly attractive, BUT carries ZERO informational value about how to improve." },
        { label: "All Three Combined", pct: 45, color: "#2f6f5e", note: "Strongest impact (+45%): combines financial incentive with informational guidance and recognition!" }
      ];
      el.innerHTML = `
        <div class="visual-card">
          <h4>Interactive Bar Chart: Contingent Reinforcement Gains <span>Stajkovic &amp; Luthans (2003)</span></h4>
          <p class="visual-caption">Click any bar to see WHY its performance impact happens (remember: rewards must be strictly CONTINGENT).</p>
          <svg viewBox="0 0 640 190" style="width:100%;height:auto;display:block;">
            ${bars.map((b, i) => {
              const y = 14 + i * 42;
              const w = Math.round((b.pct / 50) * 390);
              return `
                <g class="bar-hit" data-idx="${i}" style="cursor:pointer;">
                  <text x="8" y="${y + 20}" fill="currentColor" font-size="13" font-weight="600">${b.label}</text>
                  <rect x="170" y="${y + 4}" width="390" height="24" rx="6" fill="rgba(128,128,128,0.14)"></rect>
                  <rect x="170" y="${y + 4}" width="${w}" height="24" rx="6" fill="${b.color}"></rect>
                  <text x="${178 + w}" y="${y + 21}" fill="currentColor" font-size="13" font-weight="700">+${b.pct}%</text>
                </g>
              `;
            }).join("")}
          </svg>
          <div class="result-banner ok" id="c3-reinf-note">${bars[3].note}</div>
        </div>
      `;
      el.querySelectorAll(".bar-hit").forEach(g => {
        g.addEventListener("click", () => {
          const b = bars[+g.dataset.idx];
          el.querySelector("#c3-reinf-note").textContent = `${b.label} (+${b.pct}%): ${b.note}`;
        });
      });
    },

    "c3-framing": function (el) {
      el.innerHTML = `
        <div class="visual-card">
          <h4>Live Framing Simulator: Loss Aversion <span>Kahneman &amp; Tversky (1979)</span></h4>
          <p class="visual-caption">An outbreak threatens 600 lives. Flip the wording below. Notice the math is 100% IDENTICAL, yet human choices flip completely!</p>
          <div class="visual-controls">
            <button class="pill-btn active" data-frame="loss">Loss Frame ("People Die")</button>
            <button class="pill-btn" data-frame="gain">Gain Frame ("People Saved")</button>
          </div>
          <div id="c3-frame-body" class="result-banner"></div>
        </div>
      `;
      const body = el.querySelector("#c3-frame-body");
      const show = (mode) => {
        if (mode === "loss") {
          body.className = "result-banner warn";
          body.innerHTML = `
            <strong>Programme 1 (Certain):</strong> 400 people will definitely DIE.<br/>
            <strong>Programme 2 (Gamble):</strong> 1/3 chance nobody dies, 2/3 chance 600 die.<br/><br/>
            <strong>What most people choose:</strong> <u>Programme 2 (THE GAMBLE!)</u>. Because humans hate certain losses (loss aversion), we take risks to dodge a guaranteed loss.
          `;
        } else {
          body.className = "result-banner ok";
          body.innerHTML = `
            <strong>Programme 1 (Certain):</strong> 200 people will definitely be SAVED.<br/>
            <strong>Programme 2 (Gamble):</strong> 1/3 chance everyone saved, 2/3 chance nobody saved.<br/><br/>
            <strong>What most people choose:</strong> <u>Programme 1 (PLAY IT SAFE!)</u>. Even though "200 saved" is mathematically IDENTICAL to "400 die", gain wording makes us lock in the sure win!
          `;
        }
      };
      show("loss");
      el.querySelectorAll(".pill-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          el.querySelectorAll(".pill-btn").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          show(btn.dataset.frame);
        });
      });
    },

    "c3-aet": function (el) {
      el.innerHTML = `
        <div class="visual-card">
          <h4>Interactive Flowchart: Affective Events Theory (AET) <span>Weiss &amp; Cropanzano (1996)</span></h4>
          <p class="visual-caption">Toggle a daily event to trace BOTH pathways: instant impulsive reactions vs. slower attitude-driven decisions.</p>
          <div class="visual-controls">
            <button class="pill-btn active" data-ev="hassle">Daily Hassle (Broken Promise / Rude Boss)</button>
            <button class="pill-btn" data-ev="uplift">Daily Uplift (Sincere Praise / Team Win)</button>
          </div>
          <svg viewBox="0 0 680 205" style="width:100%;height:auto;display:block;">
            <defs>
              <marker id="arr-aet" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#2f6f5e"/>
              </marker>
            </defs>
            <rect x="10" y="65" width="125" height="62" rx="8" fill="#e6f2ee" stroke="#2f6f5e" stroke-width="1.5"/>
            <text x="72" y="92" text-anchor="middle" font-size="12" font-weight="700" fill="#1f2933">Work Events</text>
            <text id="aet-ev-txt" x="72" y="110" text-anchor="middle" font-size="11" fill="#52606d">Daily Hassle</text>

            <line x1="135" y1="96" x2="185" y2="96" stroke="#2f6f5e" stroke-width="2" marker-end="url(#arr-aet)"/>

            <rect x="190" y="65" width="135" height="62" rx="8" fill="#fef6e7" stroke="#b45309" stroke-width="1.5"/>
            <text x="257" y="92" text-anchor="middle" font-size="12" font-weight="700" fill="#1f2933">Experienced</text>
            <text id="aet-em-txt" x="257" y="110" text-anchor="middle" font-size="11" fill="#b45309">Anger / Frustration</text>

            <rect x="190" y="150" width="135" height="42" rx="8" fill="#eef0ff" stroke="#4338ca" stroke-width="1.3"/>
            <text x="257" y="175" text-anchor="middle" font-size="11" font-weight="600" fill="#4338ca">Dispositions (Traits)</text>
            <line x1="257" y1="150" x2="257" y2="132" stroke="#4338ca" stroke-width="1.6" marker-end="url(#arr-aet)"/>

            <line x1="325" y1="82" x2="390" y2="42" stroke="#2f6f5e" stroke-width="2" marker-end="url(#arr-aet)"/>
            <line x1="325" y1="112" x2="390" y2="145" stroke="#2f6f5e" stroke-width="2" marker-end="url(#arr-aet)"/>

            <rect x="395" y="12" width="275" height="58" rx="8" fill="#fff1f2" stroke="#9f1239" stroke-width="1.5"/>
            <text x="532" y="34" text-anchor="middle" font-size="12" font-weight="700" fill="#9f1239">Path 1: Affect-Driven (Impulsive)</text>
            <text id="aet-p1" x="532" y="54" text-anchor="middle" font-size="11" fill="#1f2933">Snapping at a coworker immediately</text>

            <rect x="395" y="115" width="120" height="58" rx="8" fill="#eef0ff" stroke="#4338ca" stroke-width="1.5"/>
            <text x="455" y="140" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1f2933">Work Attitudes</text>
            <text id="aet-att" x="455" y="158" text-anchor="middle" font-size="10.5" fill="#4338ca">Satisfaction drops</text>

            <line x1="515" y1="144" x2="545" y2="144" stroke="#2f6f5e" stroke-width="2" marker-end="url(#arr-aet)"/>

            <rect x="550" y="115" width="120" height="58" rx="8" fill="#e6f2ee" stroke="#2f6f5e" stroke-width="1.5"/>
            <text x="610" y="138" text-anchor="middle" font-size="11" font-weight="700" fill="#1f2933">Judgement-Driven</text>
            <text id="aet-p2" x="610" y="156" text-anchor="middle" font-size="10.5" fill="#2f6f5e">Planned quitting</text>
          </svg>
        </div>
      `;
      el.querySelectorAll(".pill-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          el.querySelectorAll(".pill-btn").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          const isHassle = btn.dataset.ev === "hassle";
          el.querySelector("#aet-ev-txt").textContent = isHassle ? "Daily Hassle" : "Daily Uplift";
          el.querySelector("#aet-em-txt").textContent = isHassle ? "Anger / Frustration" : "Joy / Pride";
          el.querySelector("#aet-p1").textContent = isHassle ? "Snapping at a coworker immediately" : "Spontaneously helping a teammate";
          el.querySelector("#aet-att").textContent = isHassle ? "Satisfaction drops" : "Commitment rises";
          el.querySelector("#aet-p2").textContent = isHassle ? "Planned quitting" : "Sustained high effort";
        });
      });
    },

    "c4-sdt": function (el) {
      const stages = [
        { name: "1. Amotivation", type: "None", ex: "Completely disengaged: 'Why bother trying at all?'" },
        { name: "2. External", type: "Controlled", ex: "Working strictly for pay or to avoid getting fired." },
        { name: "3. Introjected", type: "Controlled", ex: "Working out of guilt or ego: 'I'd feel ashamed if I looked lazy.'" },
        { name: "4. Identified", type: "Autonomous", ex: "'I value this outcome because helping clients matters to me.'" },
        { name: "5. Integrated", type: "Autonomous (Optimal!)", ex: "Full harmony between job values and personal identity: feels freely chosen even in a paid job!" },
        { name: "6. Intrinsic", type: "Autonomous", ex: "Doing the task purely because the activity itself is fascinating and fun." }
      ];
      el.innerHTML = `
        <div class="visual-card">
          <h4>Interactive Spectrum: Self-Determination Continuum <span>Deci &amp; Ryan (2000); Gagne &amp; Deci (2005)</span></h4>
          <p class="visual-caption">Click any stage from Controlled (left) to Autonomous (right). Meeting Competence, Autonomy &amp; Relatedness moves people rightward!</p>
          <div class="visual-controls">
            ${stages.map((s, i) => `<button class="pill-btn ${i === 4 ? "active" : ""}" data-idx="${i}">${s.name}</button>`).join("")}
          </div>
          <div id="sdt-box" class="result-banner ok"></div>
        </div>
      `;
      const show = (i) => {
        const s = stages[i];
        const box = el.querySelector("#sdt-box");
        box.className = "result-banner " + (i <= 2 ? "warn" : "ok");
        box.innerHTML = `<strong>${s.name}</strong> (${s.type}): ${s.ex}`;
      };
      show(4);
      el.querySelectorAll(".pill-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          el.querySelectorAll(".pill-btn").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          show(+btn.dataset.idx);
        });
      });
    },

    "c4-vroom": function (el) {
      el.innerHTML = `
        <div class="visual-card">
          <h4>Live Calculator: Vroom's Expectancy Equation (F = V x I x E) <span>Vroom (1964)</span></h4>
          <p class="visual-caption">Slide any ONE variable down to 0 and watch what happens to total Motivational Force (F).</p>
          <div class="slider-row">
            <label><strong>Valence (V)</strong><br/><small>Do I want the reward?</small></label>
            <input type="range" id="v-v" min="0" max="10" value="8" />
            <strong id="v-v-out">8</strong>
          </div>
          <div class="slider-row">
            <label><strong>Instrumentality (I)</strong><br/><small>Perf -> Reward odds</small></label>
            <input type="range" id="v-i" min="0" max="10" value="7" />
            <strong id="v-i-out">7</strong>
          </div>
          <div class="slider-row">
            <label><strong>Expectancy (E)</strong><br/><small>Effort -> Perf odds</small></label>
            <input type="range" id="v-e" min="0" max="10" value="8" />
            <strong id="v-e-out">8</strong>
          </div>
          <div id="v-result" class="result-banner ok"></div>
        </div>
      `;
      const calc = () => {
        const v = +el.querySelector("#v-v").value;
        const i = +el.querySelector("#v-i").value;
        const e = +el.querySelector("#v-e").value;
        el.querySelector("#v-v-out").textContent = v;
        el.querySelector("#v-i-out").textContent = i;
        el.querySelector("#v-e-out").textContent = e;
        const f = v * i * e;
        const res = el.querySelector("#v-result");
        if (f === 0) {
          res.className = "result-banner warn";
          res.innerHTML = `<strong>Motivational Force (F) = 0 / 1000!</strong> Because Vroom's formula is multiplicative, ONE broken link (like rigged promotions where I = 0) kills motivation completely even when the other two are high.`;
        } else if (f < 250) {
          res.className = "result-banner";
          res.innerHTML = `<strong>Motivational Force (F) = ${f} / 1000 (Low).</strong> At least one belief is weak: find out which link feels shaky.`;
        } else {
          res.className = "result-banner ok";
          res.innerHTML = `<strong>Motivational Force (F) = ${f} / 1000 (Strong!).</strong> All three links are working together: clear effort-performance path, trusted reward payout, and personally valued outcome.`;
        }
      };
      ["#v-v", "#v-i", "#v-e"].forEach(s => el.querySelector(s).addEventListener("input", calc));
      calc();
    },

    "c4-jcm": function (el) {
      el.innerHTML = `
        <div class="visual-card">
          <h4>Visual Flowchart: Job Characteristics Model (JCM) <span>Hackman &amp; Oldham (1980)</span></h4>
          <p class="visual-caption">Notice WHICH exact job features feed WHICH of the 3 Critical Psychological States (common exam question!).</p>
          <svg viewBox="0 0 680 205" style="width:100%;height:auto;display:block;">
            <rect x="10" y="10" width="215" height="96" rx="8" fill="#e6f2ee" stroke="#2f6f5e" stroke-width="1.5"/>
            <text x="22" y="34" font-size="12.5" font-weight="700" fill="#2f6f5e">1. Skill Variety</text>
            <text x="22" y="58" font-size="12.5" font-weight="700" fill="#2f6f5e">2. Task Identity (whole piece)</text>
            <text x="22" y="82" font-size="12.5" font-weight="700" fill="#2f6f5e">3. Task Significance (impact)</text>

            <rect x="10" y="116" width="215" height="36" rx="8" fill="#eef0ff" stroke="#4338ca" stroke-width="1.5"/>
            <text x="22" y="139" font-size="12.5" font-weight="700" fill="#4338ca">4. Autonomy (freedom)</text>

            <rect x="10" y="160" width="215" height="36" rx="8" fill="#fef6e7" stroke="#b45309" stroke-width="1.5"/>
            <text x="22" y="183" font-size="12.5" font-weight="700" fill="#b45309">5. Feedback (results info)</text>

            <line x1="225" y1="58" x2="275" y2="58" stroke="#2f6f5e" stroke-width="2"/>
            <line x1="225" y1="134" x2="275" y2="134" stroke="#4338ca" stroke-width="2"/>
            <line x1="225" y1="178" x2="275" y2="178" stroke="#b45309" stroke-width="2"/>

            <rect x="278" y="32" width="195" height="52" rx="8" fill="#e6f2ee" stroke="#2f6f5e" stroke-width="1.5"/>
            <text x="375" y="54" text-anchor="middle" font-size="12" font-weight="700" fill="#1f2933">Experienced</text>
            <text x="375" y="72" text-anchor="middle" font-size="12" font-weight="700" fill="#2f6f5e">MEANINGFULNESS</text>

            <rect x="278" y="112" width="195" height="42" rx="8" fill="#eef0ff" stroke="#4338ca" stroke-width="1.5"/>
            <text x="375" y="138" text-anchor="middle" font-size="12" font-weight="700" fill="#4338ca">PERSONAL RESPONSIBILITY</text>

            <rect x="278" y="160" width="195" height="36" rx="8" fill="#fef6e7" stroke="#b45309" stroke-width="1.5"/>
            <text x="375" y="183" text-anchor="middle" font-size="12" font-weight="700" fill="#b45309">KNOWLEDGE OF RESULTS</text>

            <line x1="473" y1="58" x2="520" y2="104" stroke="#2f6f5e" stroke-width="2"/>
            <line x1="473" y1="134" x2="520" y2="112" stroke="#4338ca" stroke-width="2"/>
            <line x1="473" y1="178" x2="520" y2="122" stroke="#b45309" stroke-width="2"/>

            <rect x="522" y="65" width="150" height="86" rx="10" fill="#2f6f5e"/>
            <text x="597" y="96" text-anchor="middle" font-size="12.5" font-weight="700" fill="#ffffff">High Intrinsic</text>
            <text x="597" y="116" text-anchor="middle" font-size="12.5" font-weight="700" fill="#ffffff">Motivation &amp;</text>
            <text x="597" y="136" text-anchor="middle" font-size="12.5" font-weight="700" fill="#ffffff">Job Satisfaction</text>
          </svg>
        </div>
      `;
    },

    "c5-validity": function (el) {
      const items = [
        { name: "GMA + Integrity Test", r: 0.78, cat: "combo", note: "0.63 (1998) / 0.78 (2016): Top multi-method predictor!" },
        { name: "GMA + Structured Interview", r: 0.76, cat: "combo", note: "0.63 (1998) / 0.76 (2016): Strongest balance of validity and acceptance." },
        { name: "GMA + Work-Sample", r: 0.65, cat: "combo", note: "0.63 (1998) / 0.65 (2016): High face validity + cognitive power." },
        { name: "GMA Test (Standalone)", r: 0.65, cat: "single", note: "0.51 (1998) / 0.65 (2016); 0.50-0.60 UK/EU. Caution: HIGHEST ethnic adverse impact!" },
        { name: "Structured Interview", r: 0.58, cat: "single", note: "0.56 (Salgado, 1999) / 0.58 (2016): High validity AND near-zero post-1996 adverse impact!" },
        { name: "Work-Sample Test", r: 0.54, cat: "single", note: "0.54 (1998) / 0.33 (2016): Favourite of applicants; smaller ethnic gap than GMA." },
        { name: "Personality (Job-Matched)", r: 0.43, cat: "single", note: "0.34-0.43 when theory-matched to role (Hogan & Holland, 2003); low ethnic adverse impact." },
        { name: "Assessment Centres", r: 0.39, cat: "single", note: "0.28-0.39; suffers 'Exercise Effect' construct validity critique (Lievens et al., 2006)." },
        { name: "Biodata (Structured)", r: 0.35, cat: "single", note: "0.35 (1998 & 2016) when scored via BARS." },
        { name: "Unstructured Interview", r: 0.20, cat: "weak", note: "0.20 (Salgado) / 0.33 (McDaniel). Weak reliability in real offices." },
        { name: "Years of Job Experience", r: 0.16, cat: "weak", note: "0.16-0.18: Surprisingly poor predictor despite being prized on CVs!" },
        { name: "Years of Education", r: 0.10, cat: "weak", note: "0.10: Very weak validity." },
        { name: "Graphology / Social Media", r: 0.02, cat: "weak", note: "Graphology = 0.02; Social Media screening = 0.00 (Van Iddekinge et al., 2016)!" }
      ];
      el.innerHTML = `
        <div class="visual-card">
          <h4>Interactive Validity Chart: Table 5.1 Predictors <span>Schmidt &amp; Hunter (1998, 2016); Salgado (1999)</span></h4>
          <p class="visual-caption">Filter by category and click any bar for exam commentary.</p>
          <div class="visual-controls">
            <button class="pill-btn active" data-f="all">All Methods</button>
            <button class="pill-btn" data-f="combo">Top Combos</button>
            <button class="pill-btn" data-f="single">Solid Single Tools</button>
            <button class="pill-btn" data-f="weak">Weak / Invalid Tools</button>
          </div>
          <div id="c5-bars"></div>
          <div id="c5-note" class="result-banner ok">Click any bar above to see its exact meta-analytic numbers and exam caveats.</div>
        </div>
      `;
      const draw = (filter) => {
        const list = filter === "all" ? items : items.filter(x => x.cat === filter);
        const h = list.length * 32 + 12;
        el.querySelector("#c5-bars").innerHTML = `
          <svg viewBox="0 0 650 ${h}" style="width:100%;height:auto;display:block;">
            ${list.map((b, i) => {
              const y = 8 + i * 32;
              const w = Math.max(8, Math.round(b.r * 370));
              const col = b.cat === "combo" ? "#2f6f5e" : b.cat === "single" ? "#4338ca" : "#9f1239";
              return `
                <g class="c5-hit" data-name="${b.name}" style="cursor:pointer;">
                  <text x="6" y="${y + 17}" fill="currentColor" font-size="12" font-weight="600">${b.name}</text>
                  <rect x="200" y="${y + 4}" width="370" height="19" rx="5" fill="rgba(128,128,128,0.14)"></rect>
                  <rect x="200" y="${y + 4}" width="${w}" height="19" rx="5" fill="${col}"></rect>
                  <text x="${208 + w}" y="${y + 18}" fill="currentColor" font-size="12" font-weight="700">${b.r.toFixed(2)}</text>
                </g>
              `;
            }).join("")}
          </svg>
        `;
        el.querySelectorAll(".c5-hit").forEach(g => {
          g.addEventListener("click", () => {
            const it = items.find(x => x.name === g.dataset.name);
            el.querySelector("#c5-note").textContent = `${it.name}: ${it.note}`;
          });
        });
      };
      draw("all");
      el.querySelectorAll(".pill-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          el.querySelectorAll(".pill-btn").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          draw(btn.dataset.f);
        });
      });
    },

    "c5-fourfifths": function (el) {
      el.innerHTML = `
        <div class="visual-card">
          <h4>Live Checker: Four-Fifths (80%) Adverse Impact Rule <span>Collins &amp; Morris (2008)</span></h4>
          <p class="visual-caption">Adjust pass rates for two applicant groups to see instantly when indirect discrimination (adverse impact) is triggered.</p>
          <div class="slider-row">
            <label><strong>Highest Group Pass %</strong></label>
            <input type="range" id="ff-a" min="10" max="100" value="60" />
            <strong id="ff-a-out">60%</strong>
          </div>
          <div class="slider-row">
            <label><strong>Comparison Group %</strong></label>
            <input type="range" id="ff-b" min="5" max="100" value="42" />
            <strong id="ff-b-out">42%</strong>
          </div>
          <div id="ff-res" class="result-banner"></div>
        </div>
      `;
      const calc = () => {
        const a = +el.querySelector("#ff-a").value;
        const b = +el.querySelector("#ff-b").value;
        el.querySelector("#ff-a-out").textContent = a + "%";
        el.querySelector("#ff-b-out").textContent = b + "%";
        const top = Math.max(a, b);
        const low = Math.min(a, b);
        const ratio = (low / top) * 100;
        const minNeeded = (top * 0.8).toFixed(1);
        const res = el.querySelector("#ff-res");
        if (ratio < 80) {
          res.className = "result-banner warn";
          res.innerHTML = `<strong>ADVERSE IMPACT FLAGGED!</strong> Ratio = ${low}% / ${top}% = <strong>${ratio.toFixed(1)}%</strong> (below 80%). To clear the Four-Fifths Rule, the lower group needs at least <strong>${minNeeded}%</strong> pass rate.`;
        } else {
          res.className = "result-banner ok";
          res.innerHTML = `<strong>PASSES FOUR-FIFTHS RULE.</strong> Ratio = ${low}% / ${top}% = <strong>${ratio.toFixed(1)}%</strong> (>= 80%). Still verify job-relevance and differential validity!`;
        }
      };
      el.querySelector("#ff-a").addEventListener("input", calc);
      el.querySelector("#ff-b").addEventListener("input", calc);
      calc();
    },

    "c7-perf": function (el) {
      el.innerHTML = `
        <div class="visual-card">
          <h4>Visual Chart: Rating Reliability &amp; Halo Inflation Trap <span>Viswesvaran et al. (1996, 2005)</span></h4>
          <p class="visual-caption">Look why Cronbach's alpha looks huge (0.85-0.86) while true agreement between raters is only modest (0.42-0.52): HALO BIAS!</p>
          <svg viewBox="0 0 650 185" style="width:100%;height:auto;display:block;">
            <text x="8" y="30" fill="currentColor" font-size="12.5" font-weight="600">Supervisor Interrater</text>
            <rect x="195" y="14" width="380" height="22" rx="5" fill="rgba(128,128,128,0.14)"/>
            <rect x="195" y="14" width="198" height="22" rx="5" fill="#2f6f5e"/>
            <text x="401" y="30" fill="currentColor" font-size="12.5" font-weight="700">0.52 (True agreement)</text>

            <text x="8" y="68" fill="currentColor" font-size="12.5" font-weight="600">Peer Interrater</text>
            <rect x="195" y="52" width="380" height="22" rx="5" fill="rgba(128,128,128,0.14)"/>
            <rect x="195" y="52" width="160" height="22" rx="5" fill="#4338ca"/>
            <text x="363" y="68" fill="currentColor" font-size="12.5" font-weight="700">0.42 (True agreement)</text>

            <text x="8" y="114" fill="currentColor" font-size="12.5" font-weight="600">Supervisor Alpha (0.86)</text>
            <rect x="195" y="98" width="229" height="22" rx="5" fill="#2f6f5e"/>
            <rect x="424" y="98" width="98" height="22" rx="5" fill="#d97706"/>
            <text x="430" y="113" fill="#fff" font-size="11" font-weight="700">~30% Halo</text>

            <text x="8" y="152" fill="currentColor" font-size="12.5" font-weight="600">Peer Alpha (0.85)</text>
            <rect x="195" y="136" width="129" height="22" rx="5" fill="#4338ca"/>
            <rect x="324" y="136" width="194" height="22" rx="5" fill="#9f1239"/>
            <text x="380" y="151" fill="#fff" font-size="11" font-weight="700">~60% Inflated by Halo!</text>
          </svg>
        </div>
      `;
    },

    "c7-feedback": function (el) {
      el.innerHTML = `
        <div class="visual-card">
          <h4>Interactive Comparison: Feedback Intervention Theory (FIT) <span>Kluger &amp; DeNisi (1996)</span></h4>
          <p class="visual-caption">Compare how directing attention toward the TASK vs. the PERSON/EGO flips feedback outcomes.</p>
          <div class="visual-controls">
            <button class="pill-btn active" data-fb="task">Task / Behaviour Focus</button>
            <button class="pill-btn" data-fb="ego">Ego / Person Focus</button>
          </div>
          <div id="fb-out" class="result-banner ok"></div>
        </div>
      `;
      const show = (t) => {
        const out = el.querySelector("#fb-out");
        if (t === "task") {
          out.className = "result-banner ok";
          out.innerHTML = `<strong>Example:</strong> "Using the two-step verification checklist reduced ticket reopenings by 40% this week. What could streamline step 2?"<br/><strong>Result:</strong> Attention stays on work strategies -> <strong>Performance IMPROVES!</strong>`;
        } else {
          out.className = "result-banner warn";
          out.innerHTML = `<strong>Example:</strong> "You ranked last on the team this quarter: everyone else seems more committed than you."<br/><strong>Result:</strong> Attention hijacked by anxiety, anger, and self-defence -> <strong>Performance DROPS (worse than no feedback at all!)</strong>`;
        }
      };
      show("task");
      el.querySelectorAll(".pill-btn").forEach(b => {
        b.addEventListener("click", () => {
          el.querySelectorAll(".pill-btn").forEach(x => x.classList.remove("active"));
          b.classList.add("active");
          show(b.dataset.fb);
        });
      });
    },

    "c9-gas": function (el) {
      const stages = [
        { k: "alarm", title: "Stage 1: ALARM", txt: "Initial shock dips resistance slightly, then adrenalin, noradrenalin, and cortisol spike to mobilize fight-or-flight arousal." },
        { k: "resist", title: "Stage 2: RESISTANCE", txt: "Body stays braced at elevated arousal to cope with ongoing chronic demands, silently draining adaptive energy reserves." },
        { k: "exhaust", title: "Stage 3: EXHAUSTION", txt: "Long-term exposure collapses adaptive defences -> severe burnout, immune failure, cardiovascular illness, or death." }
      ];
      el.innerHTML = `
        <div class="visual-card">
          <h4>Interactive Curve: Selye's General Adaptation Syndrome (GAS) <span>Selye (1956)</span></h4>
          <p class="visual-caption">Click any stage on the curve to inspect what happens inside the body under chronic workplace stress.</p>
          <svg viewBox="0 0 640 190" style="width:100%;height:auto;display:block;">
            <line x1="45" y1="165" x2="615" y2="165" stroke="currentColor" stroke-width="1.5" opacity="0.4"/>
            <line x1="45" y1="20" x2="45" y2="165" stroke="currentColor" stroke-width="1.5" opacity="0.4"/>
            <line x1="45" y1="108" x2="615" y2="108" stroke="#52606d" stroke-dasharray="6,5" stroke-width="1.4"/>
            <text x="52" y="102" font-size="11" fill="#52606d">Normal Homeostasis</text>
            <path d="M45,108 Q85,142 120,108 Q165,45 220,45 L410,45 Q475,45 535,155" fill="none" stroke="#2f6f5e" stroke-width="3.5"/>
            <circle class="gas-dot" data-idx="0" cx="95" cy="123" r="9" fill="#d97706" style="cursor:pointer;"/>
            <text x="95" y="152" text-anchor="middle" font-size="11.5" font-weight="700" fill="#d97706">1. Alarm</text>
            <circle class="gas-dot" data-idx="1" cx="315" cy="45" r="9" fill="#2f6f5e" style="cursor:pointer;"/>
            <text x="315" y="30" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2f6f5e">2. Resistance</text>
            <circle class="gas-dot" data-idx="2" cx="520" cy="138" r="9" fill="#9f1239" style="cursor:pointer;"/>
            <text x="545" y="128" text-anchor="middle" font-size="11.5" font-weight="700" fill="#9f1239">3. Exhaustion</text>
          </svg>
          <div class="visual-controls">
            ${stages.map((s, i) => `<button class="pill-btn ${i === 0 ? "active" : ""}" data-idx="${i}">${s.title}</button>`).join("")}
          </div>
          <div id="gas-info" class="result-banner"></div>
        </div>
      `;
      const show = (i) => {
        const s = stages[i];
        const info = el.querySelector("#gas-info");
        info.className = "result-banner " + (i === 2 ? "warn" : i === 1 ? "ok" : "");
        info.innerHTML = `<strong>${s.title}:</strong> ${s.txt}`;
        el.querySelectorAll(".pill-btn").forEach((b, idx) => b.classList.toggle("active", idx === i));
      };
      show(0);
      el.querySelectorAll(".gas-dot, .pill-btn").forEach(node => {
        node.addEventListener("click", () => show(+node.dataset.idx));
      });
    },

    "c9-invertedu": function (el) {
      el.innerHTML = `
        <div class="visual-card">
          <h4>Interactive Curve: Stress vs. Performance (Simple vs. Complex Tasks) <span>Jex (1998); Motowidlo et al. (1986)</span></h4>
          <p class="visual-caption">Drag the Stress slider and compare how Simple tasks peak at moderate stress while Complex tasks drop immediately!</p>
          <div class="slider-row">
            <label><strong>Stress Level</strong></label>
            <input type="range" id="iu-s" min="5" max="95" value="50" />
            <strong id="iu-out">50</strong>
          </div>
          <svg viewBox="0 0 640 190" style="width:100%;height:auto;display:block;">
            <line x1="45" y1="165" x2="610" y2="165" stroke="currentColor" stroke-width="1.5" opacity="0.4"/>
            <line x1="45" y1="18" x2="45" y2="165" stroke="currentColor" stroke-width="1.5" opacity="0.4"/>
            <path d="M55,150 Q325,-10 595,150" fill="none" stroke="#2f6f5e" stroke-width="3"/>
            <text x="330" y="34" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2f6f5e">Simple / Routine Task (Inverted-U)</text>
            <path d="M55,48 Q260,62 595,158" fill="none" stroke="#9f1239" stroke-width="3" stroke-dasharray="7,4"/>
            <text x="155" y="42" font-size="11.5" font-weight="700" fill="#9f1239">Complex Task (Steady Decline)</text>
            <line id="iu-line" x1="325" y1="18" x2="325" y2="165" stroke="#4338ca" stroke-width="2" stroke-dasharray="4,3"/>
          </svg>
          <div id="iu-msg" class="result-banner ok"></div>
        </div>
      `;
      const update = () => {
        const s = +el.querySelector("#iu-s").value;
        el.querySelector("#iu-out").textContent = s + "%";
        const x = 55 + (s / 100) * 540;
        el.querySelector("#iu-line").setAttribute("x1", x);
        el.querySelector("#iu-line").setAttribute("x2", x);
        const msg = el.querySelector("#iu-msg");
        if (s < 30) {
          msg.className = "result-banner";
          msg.innerHTML = `<strong>Low Arousal (${s}%):</strong> Simple tasks feel boring/sluggish, whereas complex cognitive tasks enjoy clear, calm working memory.`;
        } else if (s <= 65) {
          msg.className = "result-banner ok";
          msg.innerHTML = `<strong>Moderate Arousal (${s}%):</strong> Optimal peak zone for SIMPLE/routine tasks, yet COMPLEX analytical tasks are already starting to lose accuracy!`;
        } else {
          msg.className = "result-banner warn";
          msg.innerHTML = `<strong>High Stress (${s}%):</strong> BOTH simple and complex tasks suffer severe errors, poor memory, and fatigue (Hockey, 1997; Firth-Cozens, 1990).`;
        }
      };
      el.querySelector("#iu-s").addEventListener("input", update);
      update();
    },

    "c9-karasek": function (el) {
      const quads = [
        { t: "HIGH DEMANDS + LOW CONTROL", badge: "HIGH-STRAIN (MOST TOXIC!)", cls: "warn", d: "2-3x higher physical & psychological illness risk and highest healthcare costs (Ganster et al., 2001). Example: machine-paced assembly line or micromanaged call centre." },
        { t: "HIGH DEMANDS + HIGH CONTROL", badge: "ACTIVE JOB (HEALTHY!)", cls: "ok", d: "Stimulating, learning-rich work that promotes well-being and Csikszentmihalyi's FLOW (2008). Example: autonomous surgeon or senior architect with supportive team." },
        { t: "LOW DEMANDS + LOW CONTROL", badge: "PASSIVE JOB", cls: "", d: "Boring, unstimulating work where skills slowly atrophy and motivation drops." },
        { t: "LOW DEMANDS + HIGH CONTROL", badge: "LOW-STRAIN JOB", cls: "ok", d: "Peaceful, relaxed, low-risk work environment with minimal chronic stress." }
      ];
      el.innerHTML = `
        <div class="visual-card">
          <h4>Clickable 2x2 Matrix: Karasek's JDCS Quadrants + Sleep Debt Risks <span>Karasek (1979); Walker (2017)</span></h4>
          <p class="visual-caption">Click any quadrant to inspect its health risk (remember: Social Support adds a protective buffer across all quadrants).</p>
          <div class="matrix-2x2">
            ${quads.map((q, i) => `
              <div class="matrix-cell ${i === 0 ? "active" : ""}" data-q="${i}">
                <h5>${q.badge}</h5>
                <p>${q.t}</p>
              </div>
            `).join("")}
          </div>
          <div id="k-res" class="result-banner warn" style="margin-bottom:14px;"></div>
          <div style="font-size:12.5px;font-weight:700;color:var(--rose);margin-bottom:6px;">Bonus Visual: Health Risks of Sleeping &lt;= 6 Hours/Night (Walker, 2017)</div>
          <svg viewBox="0 0 640 105" style="width:100%;height:auto;display:block;">
            <text x="6" y="22" fill="currentColor" font-size="12" font-weight="600">Hypertension Risk</text>
            <rect x="175" y="8" width="380" height="18" rx="4" fill="#9f1239"/>
            <text x="562" y="21" fill="currentColor" font-size="12" font-weight="700">+190%</text>
            <text x="6" y="54" fill="currentColor" font-size="12" font-weight="600">Chronic Depression</text>
            <rect x="175" y="40" width="220" height="18" rx="4" fill="#b45309"/>
            <text x="403" y="53" fill="currentColor" font-size="12" font-weight="700">+110%</text>
            <text x="6" y="86" fill="currentColor" font-size="12" font-weight="600">Diabetes Risk</text>
            <rect x="175" y="72" width="126" height="18" rx="4" fill="#4338ca"/>
            <text x="309" y="85" fill="currentColor" font-size="12" font-weight="700">+63% (+11.5 sick days/yr)</text>
          </svg>
        </div>
      `;
      const show = (i) => {
        const q = quads[i];
        const r = el.querySelector("#k-res");
        r.className = "result-banner " + q.cls;
        r.innerHTML = `<strong>${q.badge} (${q.t}):</strong> ${q.d}`;
      };
      show(0);
      el.querySelectorAll(".matrix-cell").forEach(c => {
        c.addEventListener("click", () => {
          el.querySelectorAll(".matrix-cell").forEach(x => x.classList.remove("active"));
          c.classList.add("active");
          show(+c.dataset.q);
        });
      });
    },

    "c13-iceberg": function (el) {
      const levels = [
        { title: "Level 1: Espoused Values (Above Waterline)", cls: "", txt: "What the company PUBLICLY CLAIMS to value on mission posters, brochures, and town halls (e.g. 'Innovation & Balance'). Often differs from actual behaviour!" },
        { title: "Level 2: Artefacts (Above Waterline)", cls: "ok", txt: "What an attentive outsider can directly SEE and measure: office layout, hierarchy layers, pay gaps, dress codes, rituals, awards, stories, and jargon (Table 13.1)." },
        { title: "Level 3: Basic Hidden Assumptions (Below Waterline: THE REAL ENGINE!)", cls: "warn", txt: "Unconscious, taken-for-granted unwritten rules that insiders stop noticing ('goldfish in the bowl'): e.g. 'never contradict the CEO', 'meetings always start 10 min late', 'drop everything for customers'." }
      ];
      el.innerHTML = `
        <div class="visual-card">
          <h4>Interactive SVG: Schein's 3-Level Culture Iceberg <span>Schein (1992)</span></h4>
          <p class="visual-caption">Click any layer of the iceberg (above or below the waterline) to see what it reveals.</p>
          <svg viewBox="0 0 640 230" style="width:100%;height:auto;display:block;">
            <rect x="0" y="0" width="640" height="98" fill="rgba(59,130,246,0.08)" rx="8"/>
            <rect x="0" y="98" width="640" height="132" fill="rgba(47,111,94,0.14)" rx="8"/>
            <line x1="0" y1="98" x2="640" y2="98" stroke="#0284c7" stroke-width="2.5" stroke-dasharray="8,5"/>
            <text x="14" y="90" font-size="11" font-weight="700" fill="#0284c7">VISIBLE ABOVE WATERLINE</text>
            <text x="14" y="116" font-size="11" font-weight="700" fill="#2f6f5e">INVISIBLE BELOW WATERLINE</text>

            <polygon class="ice-hit" data-i="0" points="320,10 278,52 362,52" fill="#eef0ff" stroke="#4338ca" stroke-width="2" style="cursor:pointer;"/>
            <text x="320" y="42" text-anchor="middle" font-size="10.5" font-weight="700" fill="#4338ca" style="pointer-events:none;">Espoused</text>

            <polygon class="ice-hit" data-i="1" points="278,52 362,52 396,98 244,98" fill="#fef6e7" stroke="#b45309" stroke-width="2" style="cursor:pointer;"/>
            <text x="320" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="#b45309" style="pointer-events:none;">Artefacts (Visible Clues)</text>

            <polygon class="ice-hit" data-i="2" points="244,98 396,98 475,215 165,215" fill="#2f6f5e" stroke="#1b4338" stroke-width="2" style="cursor:pointer;"/>
            <text x="320" y="152" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff" style="pointer-events:none;">BASIC HIDDEN ASSUMPTIONS</text>
            <text x="320" y="174" text-anchor="middle" font-size="11.5" fill="#e6f2ee" style="pointer-events:none;">(Unconscious unwritten rules driving everything)</text>
          </svg>
          <div id="ice-out" class="result-banner warn"></div>
        </div>
      `;
      const show = (i) => {
        const l = levels[i];
        const out = el.querySelector("#ice-out");
        out.className = "result-banner " + l.cls;
        out.innerHTML = `<strong>${l.title}:</strong> ${l.txt}`;
      };
      show(2);
      el.querySelectorAll(".ice-hit").forEach(p => p.addEventListener("click", () => show(+p.dataset.i)));
    },

    "c13-matrices": function (el) {
      const models = {
        goffee: {
          title: "Goffee & Jones (1998): Sociability x Solidarity",
          cells: [
            { h: "NETWORKED (High Soc / Low Sol)", p: "Warm family vibe, open ideas, BUT tolerates weak performance to avoid hurting feelings." },
            { h: "COMMUNAL (High Soc / High Sol)", p: "Deep mutual care + unified mission (e.g. OXFAM). Tough during layoffs/acquisitions; leans on charismatic leaders." },
            { h: "FRAGMENTED (Low Soc / Low Sol)", p: "Distant and disunited (e.g. siloed university departments); low loyalty to peers or shared goals." },
            { h: "MERCENARY (Low Soc / High Sol)", p: "Intense productivity focus (e.g. cutthroat law firms), risking a toxic 'tournament culture' of power battles." }
          ]
        },
        cvm: {
          title: "Quinn & Rohrbaugh (1981): Competing Values Model (Balance all 4!)",
          cells: [
            { h: "HUMAN RELATIONS (Internal + Flexible)", p: "Focus: training, morale, well-being, commitment. Root: Sociotechnical (C4) & McGregor." },
            { h: "INNOVATION / OPEN SYSTEMS (External + Flexible)", p: "Focus: new products, growth, resource acquisition, market adaptation." },
            { h: "INTERNAL PROCESS (Internal + Control)", p: "Focus: formal rules, efficiency, predictability, resource control. Root: Taylorism." },
            { h: "RATIONAL GOAL (External + Control)", p: "Focus: productivity targets, quality metrics, profitability. Root: Economic model." }
          ]
        }
      };
      el.innerHTML = `
        <div class="visual-card">
          <h4>Interactive 2x2 Explorer: Culture Frameworks <span>Goffee &amp; Jones vs. Competing Values</span></h4>
          <p class="visual-caption">Switch between the two classic culture 2x2 frameworks from Chapter 13.</p>
          <div class="visual-controls">
            <button class="pill-btn active" data-m="goffee">Goffee &amp; Jones (1998)</button>
            <button class="pill-btn" data-m="cvm">Competing Values Model (1981)</button>
          </div>
          <div id="m-title" style="font-size:13px;font-weight:700;margin-bottom:8px;"></div>
          <div id="m-grid" class="matrix-2x2"></div>
        </div>
      `;
      const show = (k) => {
        const m = models[k];
        el.querySelector("#m-title").textContent = m.title;
        el.querySelector("#m-grid").innerHTML = m.cells.map(c => `
          <div class="matrix-cell">
            <h5>${c.h}</h5>
            <p>${c.p}</p>
          </div>
        `).join("");
      };
      show("goffee");
      el.querySelectorAll(".pill-btn").forEach(b => {
        b.addEventListener("click", () => {
          el.querySelectorAll(".pill-btn").forEach(x => x.classList.remove("active"));
          b.classList.add("active");
          show(b.dataset.m);
        });
      });
    },

    "c13-forcefield": function (el) {
      el.innerHTML = `
        <div class="visual-card">
          <h4>Interactive Simulator: Lewin's Forcefield Analysis <span>Lewin (1997); Kahneman (2011)</span></h4>
          <p class="visual-caption">Test BOTH change strategies and see why "releasing the handbrake" beats pushing harder!</p>
          <div class="visual-controls">
            <button class="pill-btn active" data-st="eq">1. Stuck Equilibrium</button>
            <button class="pill-btn" data-st="push">2. Strategy A: Push Driving Forces Harder</button>
            <button class="pill-btn" data-st="release">3. Strategy B: Weaken Restraining Forces (BEST!)</button>
          </div>
          <svg viewBox="0 0 640 155" style="width:100%;height:auto;display:block;">
            <rect id="ff-bar" x="315" y="14" width="10" height="125" rx="4" fill="#4338ca"/>
            <text id="ff-lbl" x="320" y="152" text-anchor="middle" font-size="11.5" font-weight="700" fill="#4338ca">Status Quo</text>
            <g id="ff-drive"></g>
            <g id="ff-resist"></g>
          </svg>
          <div id="ff-msg" class="result-banner"></div>
        </div>
      `;
      const draw = (mode) => {
        const barX = mode === "release" ? 445 : mode === "push" ? 335 : 315;
        el.querySelector("#ff-bar").setAttribute("x", barX);
        el.querySelector("#ff-lbl").setAttribute("x", barX + 5);
        el.querySelector("#ff-lbl").textContent = mode === "release" ? "NEW EQUILIBRIUM ACHIEVED!" : mode === "push" ? "High Tension / Barely Moved" : "Current Status Quo";
        const dLen = mode === "push" ? 270 : 185;
        const rLen = mode === "release" ? 85 : mode === "push" ? 260 : 185;
        el.querySelector("#ff-drive").innerHTML = [36, 76, 114].map((y, i) => `
          <rect x="${barX - dLen - 12}" y="${y - 9}" width="${dLen}" height="18" rx="4" fill="#2f6f5e"/>
          <text x="${barX - dLen - 4}" y="${y + 4}" fill="#fff" font-size="10.5" font-weight="600">${["Market Pressure", "New Tech", "CEO Vision"][i]} -></text>
        `).join("");
        el.querySelector("#ff-resist").innerHTML = [36, 76, 114].map((y, i) => `
          <rect x="${barX + 22}" y="${y - 9}" width="${rLen}" height="18" rx="4" fill="#9f1239"/>
          <text x="${barX + 28}" y="${y + 4}" fill="#fff" font-size="10.5" font-weight="600"><- ${["Fear/Loss", "Habit", "Distrust"][i]}</text>
        `).join("");
        const msg = el.querySelector("#ff-msg");
        if (mode === "eq") {
          msg.className = "result-banner";
          msg.innerHTML = "<strong>Temporary Equilibrium:</strong> Driving forces pushing for change are cancelled out by Restraining forces holding the status quo in place.";
        } else if (mode === "push") {
          msg.className = "result-banner warn";
          msg.innerHTML = "<strong>Pushing Driving Forces Harder BACKFIRES!</strong> Threatening or lecturing staff triggers loss aversion (Kahneman, 2011) and escalates pushback, creating high tension with minimal progress.";
        } else {
          msg.className = "result-banner ok";
          msg.innerHTML = "<strong>Releasing the Handbrake WINS!</strong> Addressing fears via early participation (Daft, 1992), clear communication, and safety shrinks restraining forces so the organization shifts smoothly into the new state.";
        }
      };
      draw("eq");
      el.querySelectorAll(".pill-btn").forEach(b => {
        b.addEventListener("click", () => {
          el.querySelectorAll(".pill-btn").forEach(x => x.classList.remove("active"));
          b.classList.add("active");
          draw(b.dataset.st);
        });
      });
    }
  }
};
