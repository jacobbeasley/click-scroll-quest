import { getLevel, generateComputerTask } from "../data/computer-levels.js";
import { getHero } from "../data/heroes.js";
import { gameAudio } from "../audio.js";
import { gameTts } from "../tts.js";
import { drawHeroSprite, drawMonsterSprite, drawStarIcon } from "../sprites.js";
import { updateProfile, MAX_HEARTS } from "../storage.js";
import { launchFlyingStar, launchConfettiShower } from "../effects.js";

function esc(s) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function renderComputerChaseScreen(rootEl, ctx, levelId, monsterObj, openingQuip) {
  const profile = ctx.getActiveProfile();
  if (!profile) { ctx.goHome(); return () => {}; }
  const level = getLevel(levelId);
  const hero = getHero(profile.heroId);
  const tpl = monsterObj.template;

  gameAudio.playBgm(monsterObj.isBoss ? "./assets/music/boss.mp3" : "./assets/music/chase.mp3");

  const needed = level.questionsNeeded || 4;
  let solved = 0;
  let errors = 0;
  let streak = 0;
  const WRONG_ANSWER_PENALTY_PCT = 10;
  let targetPenaltyPct = 0;
  let displayPenaltyPct = 0;
  let lungeUntil = 0;
  let lastFrameTs = 0;
  let startedAt = Date.now();
  let finished = false;
  let caughtState = false;
  let rafId = null;
  let currentTask = generateComputerTask(level.id);

  function getPaceSec() {
    const friendly = ctx.getState().settings.friendlyPace !== false;
    return (level.paceSec || 40) * (friendly ? 2.4 : 1.35);
  }

  function getRace() {
    const runnerPct = Math.min(100, (solved / needed) * 100);
    const elapsed = (Date.now() - startedAt) / 1000;
    const rawChaser = (elapsed / getPaceSec()) * 100 - 28 + displayPenaltyPct;
    const chaserPct = Math.min(100, Math.max(0, rawChaser));
    const caught = !finished && (elapsed > 8 || displayPenaltyPct > 0) && rawChaser >= runnerPct && runnerPct < 100;
    return { runnerPct, rawChaser, chaserPct, caught: caughtState || caught };
  }

  function buildHtml() {
    const state = ctx.getState();
    const prof = ctx.getActiveProfile();
    const heartsStr = "❤️".repeat(Math.max(0, prof.hearts ?? MAX_HEARTS)) || "💔";
    rootEl.innerHTML = `
      <div class="hud-bar">
        <div class="hud-group">
          <span class="hud-title">${monsterObj.isBoss ? "👑" : "👾"} ${esc(monsterObj.name.toUpperCase())}</span>
        </div>
        <div class="hud-group">
          <span class="hud-pill" id="hudStep">0 / ${needed}</span>
          <span class="hud-pill hud-hearts-pill" id="hudHearts">${heartsStr}</span>
          <span class="hud-pill hud-star-pill" id="hudStarCounter">★ ${prof.totalStars}</span>
          <button type="button" class="btn btn-icon" id="btnVoice">${state.settings.voiceEnabled !== false ? "🗣️ON" : "🗣️OFF"}</button>
          <button type="button" class="btn btn-icon" id="btnSfx">${state.settings.sfxMuted ? "🔇" : "🔊"}</button>
          <button type="button" class="btn btn-icon" id="btnBgm">${state.settings.bgmEnabled ? "🎵ON" : "🎵OFF"}</button>
        </div>
      </div>

      <div class="pixel-panel chase-arena-wrap">
        <canvas id="chaseCanvas" class="chase-canvas" width="840" height="160"></canvas>
      </div>

      <div class="pixel-panel" style="padding:14px;text-align:center;margin-bottom:10px;">
        <div style="display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <span id="qPrompt" style="font-family:var(--font-mono);font-size:clamp(15px,2.8vw,20px);font-weight:900;"></span>
          <button type="button" class="btn btn-gold btn-sm" id="btnHearAgain">🔊 Hear Again</button>
        </div>
        <div id="taskStage" class="pixel-panel-soft" style="padding:14px;min-height:130px;max-width:560px;margin:0 auto;position:relative;"></div>
      </div>
    `;
  }

  buildHtml();
  const canvas = rootEl.querySelector("#chaseCanvas");
  const gctx = canvas.getContext("2d");
  const hudStep = rootEl.querySelector("#hudStep");
  const hudHearts = rootEl.querySelector("#hudHearts");
  const hudStarCounter = rootEl.querySelector("#hudStarCounter");
  const qPrompt = rootEl.querySelector("#qPrompt");
  const taskStage = rootEl.querySelector("#taskStage");

  function completeTask() {
    if (finished) return;
    solved += 1;
    streak += 1;
    gameAudio.playKeyHit(streak);
    if (solved >= needed) handleWin();
    else {
      currentTask = generateComputerTask(level.id);
      renderTask();
    }
  }

  function missTask(msg) {
    errors += 1;
      targetPenaltyPct += WRONG_ANSWER_PENALTY_PCT;
      lungeUntil = performance.now() + 450;
    streak = 0;
    gameAudio.playKeyMiss();
    if (msg) gameTts.speak(msg);
  }

  function renderTask() {
    hudStep.textContent = `${solved} / ${needed}`;
    qPrompt.textContent = currentTask.prompt;
    gameTts.speak(currentTask.spoken || currentTask.prompt);

    if (currentTask.kind === "click") {
      taskStage.innerHTML = `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;">${currentTask.allButtons
        .map(
          (b) => `<button type="button" class="btn" data-btn-label="${esc(b.label)}" style="background:${b.color};color:#fff;font-size:16px;padding:14px;justify-content:center;font-weight:900;">${esc(b.label)}</button>`
        )
        .join("")}</div>`;
      taskStage.querySelectorAll("[data-btn-label]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (btn.dataset.btnLabel === currentTask.target.label) completeTask();
          else missTask("Oops! Click the other button!");
        });
      });
      return;
    }

    if (currentTask.kind === "dblclick") {
      taskStage.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
          <button type="button" class="btn btn-gold" id="btnDblFolder" style="font-size:20px;padding:18px 26px;">${esc(currentTask.folderName)}</button>
          <div id="dblHint" style="font-size:12.5px;color:var(--ink-muted);">Click twice quickly!</div>
        </div>
      `;
      let lastTap = 0;
      let dblDone = false;
      const folder = taskStage.querySelector("#btnDblFolder");
      const finishDbl = () => {
        if (dblDone) return;
        dblDone = true;
        completeTask();
      };
      folder.addEventListener("dblclick", finishDbl);
      folder.addEventListener("click", () => {
        const now = Date.now();
        if (now - lastTap < 420) finishDbl();
        else {
          lastTap = now;
          taskStage.querySelector("#dblHint").textContent = "Nice first click—now click one more time quickly!";
        }
      });
      return;
    }

    if (currentTask.kind === "rightclick") {
      const rcItem = currentTask.rcItem || "🧰 Mystery Chest";
      const rcSilly = currentTask.rcSilly || "🍌 Feed Banana";
      const rcCorrect = currentTask.rcCorrect || "✨ Open Chest";
      const cleanCorrect = rcCorrect.replace(/^[^a-zA-Z]+/, "");
      taskStage.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;gap:10px;">
          <div style="display:flex;gap:10px;align-items:center;">
            <button type="button" class="btn btn-gold" id="btnChest" style="font-size:22px;padding:16px 24px;">${esc(rcItem)}</button>
            <button type="button" class="btn btn-sm" id="btnChestMenuMobile">⋮ Menu</button>
          </div>
          <div id="ctxMenu" style="display:none;background:#fffdf7;border:3px solid #1b2a4a;border-radius:10px;padding:6px;flex-direction:column;gap:6px;min-width:180px;">
            <button type="button" class="btn btn-sm" id="ctxSilly">${esc(rcSilly)}</button>
            <button type="button" class="btn btn-primary btn-sm" id="ctxOpen">${esc(rcCorrect)}</button>
          </div>
        </div>
      `;
      const menu = taskStage.querySelector("#ctxMenu");
      const showMenu = (e) => { e.preventDefault(); gameAudio.playClick(); menu.style.display = "flex"; };
      taskStage.querySelector("#btnChest").addEventListener("contextmenu", showMenu);
      taskStage.querySelector("#btnChestMenuMobile").addEventListener("click", showMenu);
      taskStage.querySelector("#ctxSilly").addEventListener("click", () => missTask(`Hehe, click ${cleanCorrect}!`));
      taskStage.querySelector("#ctxOpen").addEventListener("click", () => completeTask());
      return;
    }

    if (currentTask.kind === "dragdrop") {
      taskStage.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-around;gap:16px;padding:10px 0;">
          <div id="dragItem" style="position:relative;z-index:20;cursor:grab;user-select:none;-webkit-user-select:none;touch-action:none;background:#fef3c7;border:3px solid #1b2a4a;border-radius:14px;padding:14px 20px;font-size:32px;box-shadow:0 4px 0 #1b2a4a;transition:box-shadow 0.12s;">
            ${currentTask.item}<div style="font-size:12px;font-family:var(--font-mono);font-weight:900;">${esc(currentTask.itemLabel)}</div>
          </div>
          <div style="font-size:24px;font-weight:900;">➔</div>
          <div id="dropZone" style="background:#dcfce7;border:3px dashed #16a34a;border-radius:14px;padding:16px 22px;font-size:32px;min-width:130px;transition:transform 0.12s,background 0.12s;">
            ${currentTask.zone}<div style="font-size:12px;font-family:var(--font-mono);font-weight:900;">Drop Here!</div>
          </div>
        </div>
        <div id="dragHint" style="font-size:12px;color:var(--ink-muted);margin-top:4px;">Drag the item onto the drop box (or tap it, then tap the drop box)!</div>
      `;
      let picked = false;
      let dragging = false;
      let moved = false;
      let activePointerId = null;
      let startX = 0;
      let startY = 0;
      const item = taskStage.querySelector("#dragItem");
      const zone = taskStage.querySelector("#dropZone");
      const dragHint = taskStage.querySelector("#dragHint");

      function isOverZone(clientX, clientY) {
        const zr = zone.getBoundingClientRect();
        const ir = item.getBoundingClientRect();
        const pad = 14;
        const ptHit =
          clientX >= zr.left - pad && clientX <= zr.right + pad &&
          clientY >= zr.top - pad && clientY <= zr.bottom + pad;
        const overlap =
          ir.right >= zr.left - pad && ir.left <= zr.right + pad &&
          ir.bottom >= zr.top - pad && ir.top <= zr.bottom + pad;
        return ptHit || overlap;
      }

      item.addEventListener("pointerdown", (e) => {
        if (finished) return;
        e.preventDefault();
        dragging = true;
        moved = false;
        activePointerId = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        item.style.cursor = "grabbing";
        item.style.zIndex = "50";
        item.style.boxShadow = "0 10px 18px rgba(27,42,74,0.28)";
        try { item.setPointerCapture(e.pointerId); } catch (_) {}
      });

      item.addEventListener("pointermove", (e) => {
        if (!dragging || e.pointerId !== activePointerId) return;
        e.preventDefault();
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.hypot(dx, dy) > 6) moved = true;
        item.style.transform = `translate(${dx}px, ${dy}px) scale(1.06)`;
        const over = isOverZone(e.clientX, e.clientY);
        zone.style.background = over ? "#bbf7d0" : "#dcfce7";
        zone.style.transform = over ? "scale(1.05)" : "";
      });

      function endDrag(e) {
        if (!dragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
        dragging = false;
        activePointerId = null;
        try { item.releasePointerCapture(e.pointerId); } catch (_) {}
        const over = moved && isOverZone(e.clientX, e.clientY);
        item.style.cursor = "grab";
        item.style.zIndex = "20";
        item.style.boxShadow = "0 4px 0 #1b2a4a";
        zone.style.background = "#dcfce7";
        zone.style.transform = "";
        if (over) {
          item.style.transform = "";
          completeTask();
          return;
        }
        item.style.transform = "";
        if (!moved) {
          picked = true;
          gameAudio.playClick();
          item.style.outline = "4px solid #2563eb";
        } else {
          gameAudio.playKeyMiss();
          if (dragHint) {
            dragHint.textContent = `Almost! Drop the ${currentTask.itemLabel} right inside the ${currentTask.zoneLabel} box!`;
            dragHint.style.color = "var(--coral)";
          }
        }
      }

      item.addEventListener("pointerup", endDrag);
      item.addEventListener("pointercancel", endDrag);
      zone.addEventListener("click", () => { if (picked) completeTask(); });
      return;
    }

    if (currentTask.kind === "scroll") {
      taskStage.innerHTML = `
        <div id="scrollBox" style="height:145px;overflow-y:auto;background:#fff;border:3px solid #1b2a4a;border-radius:10px;padding:12px;text-align:left;font-size:14px;line-height:1.6;">
          <p><strong>${esc(currentTask.scrollTitle || "📜 Welcome to Scroll Mountain!")}</strong></p>
          <p>🖱️ Keep scrolling down using your mouse wheel, trackpad, or finger...</p>
          <p>${esc(currentTask.scrollFact || "🐻 Fun fact: Bears really love hamburgers and honey!")}</p>
          <p>🧭 Explorer's Note: Great computer wizards always scroll down to see the whole page!</p>
          <p>🍔 Snack Check: You're halfway down—keep spinning that scroll wheel!</p>
          <p>⭐ Pro Tip: You can also drag the scrollbar on the right edge of this box!</p>
          <p>🚀 Almost there... keep scrolling down just a bit more!</p>
          <p>🌈 You're doing great! The glowing Escape Link is right below!</p>
          <p style="text-align:center;margin:18px 0 8px;">
            <a href="#escape" id="escapeLink" style="display:inline-block;background:#10b981;color:#fff;font-family:var(--font-mono);font-weight:900;padding:10px 18px;border-radius:10px;text-decoration:underline;border:3px solid #1b2a4a;">
              ${esc(currentTask.scrollLink || "✨ CLICK THIS ESCAPE LINK →")}
            </a>
          </p>
        </div>
      `;
      taskStage.querySelector("#escapeLink").addEventListener("click", (e) => {
        e.preventDefault();
        completeTask();
      });
      return;
    }

    if (currentTask.kind === "backspace" || currentTask.kind === "type_space") {
      taskStage.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;gap:10px;">
          <div style="font-family:var(--font-mono);font-size:14px;color:var(--ink-muted);">
            Goal: <strong style="color:var(--teal-dark);font-size:18px;">${esc(currentTask.expected)}</strong>
          </div>
          <div style="display:flex;gap:8px;width:100%;max-width:360px;">
            <input id="csqTextInput" class="pixel-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(currentTask.initialValue)}" style="flex:1;font-size:18px;text-align:center;" />
            <button type="button" class="btn btn-primary" id="btnSubmitText">Enter ↵</button>
          </div>
        </div>
      `;
      const inp = taskStage.querySelector("#csqTextInput");
      const check = () => {
        if (inp.value.trim().toLowerCase() === currentTask.expected.toLowerCase()) {
          inp.blur();
          completeTask();
        } else {
          missTask(`Make sure it says ${currentTask.expected}!`);
        }
      };
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); check(); } });
      taskStage.querySelector("#btnSubmitText").addEventListener("click", check);
      setTimeout(() => { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }, 30);
      return;
    }

    if (currentTask.kind === "checkbox") {
      taskStage.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;gap:12px;">
          <label style="display:flex;align-items:center;gap:10px;font-family:var(--font-mono);font-size:18px;font-weight:900;cursor:pointer;">
            <input type="checkbox" id="chkHero" style="width:24px;height:24px;" /> ${esc(currentTask.checkLabel || "I am a Hero!")}
          </label>
          <button type="button" class="btn btn-primary" id="btnChkGo">${esc(currentTask.checkBtn || "Continue ▶")}</button>
        </div>
      `;
      taskStage.querySelector("#btnChkGo").addEventListener("click", () => {
        if (taskStage.querySelector("#chkHero").checked) completeTask();
        else missTask("Check the checkbox first!");
      });
      return;
    }

    if (currentTask.kind === "dropdown") {
      const opts = currentTask.options || [
        { v: "Apple", l: "🍎 Apple" },
        { v: "Pizza", l: "🍕 Pizza" },
        { v: "Ice Cream", l: "🍦 Ice Cream" }
      ];
      taskStage.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;gap:10px;">
          <select id="selSnack" class="pixel-input" style="font-size:18px;padding:10px 14px;min-width:220px;">
            <option value="">${esc(currentTask.placeholder || "-- Pick One --")}</option>
            ${opts.map((o) => `<option value="${esc(o.v)}">${esc(o.l)}</option>`).join("")}
          </select>
        </div>
      `;
      taskStage.querySelector("#selSnack").addEventListener("change", (e) => {
        if (e.target.value === currentTask.expected) completeTask();
        else if (e.target.value) missTask(`Try picking ${currentTask.expected}!`);
      });
      return;
    }

    // popup
    taskStage.innerHTML = `
      <div style="background:#fff;border:3px solid #1b2a4a;border-radius:12px;padding:12px;max-width:340px;margin:0 auto;box-shadow:0 5px 0 #1b2a4a;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #e2e8f0;padding-bottom:6px;margin-bottom:10px;">
          <strong style="font-family:var(--font-mono);font-size:13px;">${esc(currentTask.popupTitle || "🔔 Silly Pop-Up Ad")}</strong>
          <button type="button" class="btn btn-danger btn-sm" id="btnClosePop" aria-label="Close">✕</button>
        </div>
        <button type="button" class="btn btn-gold" id="btnTrickAd" style="width:100%;justify-content:center;font-size:15px;">${esc(currentTask.popupAd || "🍌 CLICK FOR 1000 BANANAS!")}</button>
      </div>
    `;
    taskStage.querySelector("#btnClosePop").addEventListener("click", () => completeTask());
    taskStage.querySelector("#btnTrickAd").addEventListener("click", () => missTask("Haha! That's a trick ad! Click the X button instead!"));
  }

  rootEl.querySelector("#btnHearAgain")?.addEventListener("click", () => { gameAudio.playClick(); gameTts.speak(currentTask.spoken || currentTask.prompt, { force: true }); });
  rootEl.querySelector("#btnVoice")?.addEventListener("click", (e) => { const st = ctx.toggleVoice(); e.currentTarget.textContent = st.settings.voiceEnabled !== false ? "🗣️ON" : "🗣️OFF"; });
  rootEl.querySelector("#btnSfx")?.addEventListener("click", (e) => { const st = ctx.toggleSfx(); e.currentTarget.textContent = st.settings.sfxMuted ? "🔇" : "🔊"; });
  rootEl.querySelector("#btnBgm")?.addEventListener("click", (e) => { const st = ctx.toggleBgm(monsterObj.isBoss ? "./assets/music/boss.mp3" : "./assets/music/chase.mp3"); e.currentTarget.textContent = st.settings.bgmEnabled ? "🎵ON" : "🎵OFF"; });

  function handleWin() {
    finished = true;
    gameAudio.playEscapeFanfare();
    launchConfettiShower(40);
    const rewardStars = monsterObj.isBoss ? 2 : 1;
    const acc = Math.round((solved / Math.max(1, solved + errors)) * 100);
    let newTotal = profile.totalStars;

    updateProfile(profile.id, (p) => {
      const lv = p.levels[level.id];
      if (!lv.clearedMonsterIds.includes(monsterObj.uid)) {
        lv.clearedMonsterIds.push(monsterObj.uid);
        lv.monsterStars = (lv.monsterStars || 0) + rewardStars;
      }
      lv.bestAcc = Math.max(lv.bestAcc || 0, acc);
      newTotal = p.totalStars + rewardStars;
    });
    ctx.refreshState();

    const cRect = canvas.getBoundingClientRect();
    const sRect = hudStarCounter.getBoundingClientRect();
    for (let i = 0; i < rewardStars; i++) {
      setTimeout(() => {
        launchFlyingStar(cRect.left + cRect.width * 0.8, cRect.top + cRect.height * 0.5, sRect.left + sRect.width / 2, sRect.top + sRect.height / 2, () => {
          hudStarCounter.textContent = `★ ${ctx.getActiveProfile()?.totalStars ?? newTotal}`;
          hudStarCounter.classList.remove("star-pop");
          void hudStarCounter.offsetWidth;
          hudStarCounter.classList.add("star-pop");
        });
      }, i * 180);
    }

    const defeatQuip = tpl.defeatQuips[Math.floor(Math.random() * tpl.defeatQuips.length)];
    gameTts.speak(`You escaped! ${defeatQuip}`);

    const modalRoot = document.getElementById("modalRoot");
    modalRoot.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card" style="text-align:center;">
          <h2 style="font-family:var(--font-mono);color:var(--teal-dark);margin:0 0 6px;">★ YOU ESCAPED! ★</h2>
          <p style="font-size:13.5px;color:var(--ink-muted);margin:0 0 10px;"><strong>${esc(monsterObj.name)}:</strong> "${esc(defeatQuip)}"</p>
          <div class="pixel-panel-soft" style="padding:10px;font-family:var(--font-mono);font-size:14px;font-weight:900;margin-bottom:12px;">
            ACCURACY: ${acc}% · +${rewardStars} ★ STAR${rewardStars > 1 ? "S" : ""}!
          </div>
          <div class="modal-actions" style="justify-content:center;">
            <button type="button" class="btn btn-primary" id="btnBackToMaze" style="font-size:15px;">▶ BACK TO MAZE</button>
          </div>
        </div>
      </div>
    `;
    const backBtn = modalRoot.querySelector("#btnBackToMaze");
    backBtn?.addEventListener("click", () => { gameAudio.playClick(); modalRoot.innerHTML = ""; ctx.goMaze(level.id); });
    setTimeout(() => backBtn?.focus(), 40);
  }

  function handleCaught() {
    finished = true;
    caughtState = true;
    gameAudio.playCaught();
    let remainingHearts = 0;
    updateProfile(profile.id, (p) => { p.hearts = Math.max(0, (p.hearts ?? MAX_HEARTS) - 1); remainingHearts = p.hearts; });
    ctx.refreshState();
    hudHearts.textContent = "❤️".repeat(remainingHearts) || "💔";

    const gag = `${monsterObj.name} turned your mouse cursor into a dancing rubber ducky!`;
    gameTts.speak(gag);

    const modalRoot = document.getElementById("modalRoot");
    modalRoot.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card" style="text-align:center;">
          <h2 style="font-family:var(--font-mono);color:var(--coral);margin:0 0 6px;">🎈 SILLY CATCH! 🎈</h2>
          <p style="font-size:13.5px;color:var(--ink-muted);margin:0 0 10px;">${esc(gag)}</p>
          <div class="pixel-panel-soft" style="padding:10px;font-family:var(--font-mono);font-size:14px;font-weight:900;margin-bottom:12px;">
            HEARTS LEFT: ${"❤️".repeat(remainingHearts) || "💔 NONE"}
          </div>
          <div class="modal-actions" style="justify-content:center;">
            ${
              remainingHearts > 0
                ? `<button type="button" class="btn btn-primary" id="btnRetryChase">🔄 TRY AGAIN!</button>
                   <button type="button" class="btn" id="btnFleeMaze">🗺 Back to Maze</button>`
                : `<button type="button" class="btn btn-gold" id="btnEnterHof">🏆 ENTER HALL OF FAME</button>`
            }
          </div>
        </div>
      </div>
    `;
    modalRoot.querySelector("#btnRetryChase")?.addEventListener("click", () => { modalRoot.innerHTML = ""; ctx.goChase(level.id, monsterObj, openingQuip); });
    modalRoot.querySelector("#btnFleeMaze")?.addEventListener("click", () => { modalRoot.innerHTML = ""; ctx.goMaze(level.id); });
    modalRoot.querySelector("#btnEnterHof")?.addEventListener("click", () => { modalRoot.innerHTML = ""; ctx.openHallOfFameEntryModal("caught", level); });
  }

  function drawArena(ts) {
    const t = ts / 1000;
    const dt = lastFrameTs ? Math.min(0.1, (ts - lastFrameTs) / 1000) : 0.016;
    lastFrameTs = ts;
    if (displayPenaltyPct < targetPenaltyPct) {
      displayPenaltyPct = Math.min(targetPenaltyPct, displayPenaltyPct + dt * 32);
    }
    const race = getRace();
    if (!finished && race.caught) handleCaught();

    const W = canvas.width, H = canvas.height, groundY = H - 34;
    gctx.fillStyle = level.palette.floorA;
    gctx.fillRect(0, 0, W, groundY);
    const scroll = (t * 85) % 48;
    gctx.fillStyle = level.palette.floorB;
    for (let x = -48; x < W + 48; x += 48) gctx.fillRect(x - scroll, 0, 22, groundY);
    gctx.fillStyle = level.palette.wallTop;
    gctx.fillRect(0, groundY, W, H - groundY);
    gctx.fillStyle = level.palette.wallStroke;
    gctx.fillRect(0, groundY, W, 3);

    const finishX = W - 76;
    gctx.fillStyle = "#1b2a4a";
    gctx.fillRect(finishX, groundY - 80, 5, 80);
    gctx.fillStyle = "#ffd94a";
    gctx.fillRect(finishX + 5, groundY - 80, 34, 24);
    drawStarIcon(gctx, finishX + 22, groundY - 68, 9);

    const startX = 185;
    const heroX = startX + (finishX - startX - 24) * (race.runnerPct / 100);
    const gap = Math.max(0, race.runnerPct - race.rawChaser);
    const chaserX = Math.max(46, heroX - Math.max(22, gap * 3.8 + 26));
    if (performance.now() < lungeUntil) {
      gctx.fillStyle = "#ef4444";
      for (let i = 0; i < 3; i++) gctx.fillRect(chaserX - 54 - i * 8, groundY - 44 + i * 12, 22, 4);
    }

    if (streak >= 2) {
      ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#a855f7"].forEach((c, i) => {
        gctx.fillStyle = c;
        gctx.fillRect(heroX - 42 - i * 8, groundY - 26 + i * 3, 28, 4);
      });
    }

    drawMonsterSprite(gctx, tpl, chaserX, groundY + 4, monsterObj.isBoss ? 76 : 64, { time: t, chasing: true });
    drawHeroSprite(gctx, hero, heroX, groundY + 4, 66, { time: t, mode: finished && !caughtState ? "cheer" : "run", dir: "right" });
    rafId = requestAnimationFrame(drawArena);
  }

  renderTask();
  rafId = requestAnimationFrame(drawArena);
  return () => { if (rafId) cancelAnimationFrame(rafId); };
}
