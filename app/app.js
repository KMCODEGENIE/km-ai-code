(function () {
  "use strict";

  const engine = window.KM_ENGINE;
  const DATA = window.KM_DATA;
  const FLOWS = engine.FLOWS;

  let mode = null;        // null = mode-select screen, "reference" = ref library, or a flow id
  let flowState = {};
  let currentIndex = 0;

  const stepRail = document.getElementById("stepRail");
  const content = document.getElementById("content");
  const outputDrawer = document.getElementById("outputDrawer");
  const outputSub = document.getElementById("outputSub");
  const outputBody = document.getElementById("outputBody");
  const tally = document.getElementById("tally");
  const btnAuto = document.getElementById("btnAuto");

  // ---------------- Mode-select (root menu) ----------------
  function renderModeSelect() {
    stepRail.innerHTML = "";
    outputDrawer.hidden = true;
    btnAuto.style.display = "none";

    const wrap = document.createElement("div");
    wrap.className = "step-card";
    wrap.innerHTML = `
      <div class="step-eyebrow">K-M AI CODE V5.0</div>
      <h1 class="step-title">Choose A Studio</h1>
    `;

    const grid = document.createElement("div");
    grid.className = "mode-grid";

    Object.values(FLOWS).forEach((flow) => {
      const card = document.createElement("button");
      card.className = "mode-card";
      card.innerHTML = `<div class="mode-card-title">${flow.label}</div><div class="mode-card-desc">${flow.desc}</div>`;
      card.addEventListener("click", () => { enterFlow(flow.id); });
      grid.appendChild(card);
    });

    const refCard = document.createElement("button");
    refCard.className = "mode-card mode-card-ref";
    refCard.innerHTML = `<div class="mode-card-title">Reference Library</div><div class="mode-card-desc">AI tool directory, Unreal Engine 5.5 toolset, and local hardware spec — browse only, nothing to generate.</div>`;
    refCard.addEventListener("click", () => { enterReference(); });
    grid.appendChild(refCard);

    wrap.appendChild(grid);
    content.innerHTML = "";
    content.appendChild(wrap);
  }

  function enterFlow(flowId) {
    mode = flowId;
    flowState = {};
    currentIndex = 0;
    btnAuto.style.display = "";
    render();
  }

  // ---------------- Reference Library ----------------
  function enterReference() {
    mode = "reference";
    btnAuto.style.display = "none";
    stepRail.innerHTML = "";
    outputDrawer.hidden = true;

    const wrap = document.createElement("div");
    wrap.className = "step-card";
    wrap.innerHTML = `<div class="step-eyebrow">REFERENCE LIBRARY</div><h1 class="step-title">Tools, Engine & Hardware</h1>`;

    const toolsHeading = document.createElement("h2");
    toolsHeading.className = "ref-heading";
    toolsHeading.textContent = "AI Tool Directory";
    wrap.appendChild(toolsHeading);

    DATA.TOOL_DIRECTORY.forEach((cat) => {
      const catEl = document.createElement("div");
      catEl.className = "ref-category";
      const catTitle = document.createElement("div");
      catTitle.className = "ref-category-title";
      catTitle.textContent = cat.category;
      catEl.appendChild(catTitle);
      cat.tools.forEach((t) => {
        const row = document.createElement("div");
        row.className = "ref-row";
        row.innerHTML = `<span class="ref-row-name">${t.name}</span><span class="ref-row-desc">${t.desc}</span>`;
        catEl.appendChild(row);
      });
      wrap.appendChild(catEl);
    });

    const ueHeading = document.createElement("h2");
    ueHeading.className = "ref-heading";
    ueHeading.textContent = "Unreal Engine 5.5 Toolset";
    wrap.appendChild(ueHeading);
    const ueCat = document.createElement("div");
    ueCat.className = "ref-category";
    DATA.UE_TOOLSET.forEach((t) => {
      const row = document.createElement("div");
      row.className = "ref-row";
      row.innerHTML = `<span class="ref-row-name">${t.name}</span><span class="ref-row-desc">${t.desc}</span>`;
      ueCat.appendChild(row);
    });
    wrap.appendChild(ueCat);

    const hwHeading = document.createElement("h2");
    hwHeading.className = "ref-heading";
    hwHeading.textContent = "Local Hardware & Inference Spec";
    wrap.appendChild(hwHeading);
    const hwCat = document.createElement("div");
    hwCat.className = "ref-category";
    DATA.HARDWARE_SPEC.forEach((t) => {
      const row = document.createElement("div");
      row.className = "ref-row";
      row.innerHTML = `<span class="ref-row-name">${t.name}</span><span class="ref-row-desc">${t.desc}</span>`;
      hwCat.appendChild(row);
    });
    wrap.appendChild(hwCat);

    const back = document.createElement("button");
    back.className = "btn btn-gold";
    back.style.marginTop = "20px";
    back.textContent = "Back to Studios";
    back.addEventListener("click", () => { mode = null; render(); });
    wrap.appendChild(back);

    content.innerHTML = "";
    content.appendChild(wrap);
  }

  // ---------------- Step rail ----------------
  function renderRail() {
    const flow = FLOWS[mode];
    stepRail.innerHTML = "";
    const home = document.createElement("div");
    home.className = "step-item";
    home.innerHTML = `<span class="step-num">·</span><span>${flow.label}</span>`;
    home.addEventListener("click", () => { mode = null; render(); });
    home.style.opacity = "0.7";
    stepRail.appendChild(home);

    flow.steps.forEach((step, i) => {
      const item = document.createElement("div");
      item.className = "step-item" + (i === currentIndex ? " active" : "") + (flowState[step.id] !== undefined ? " done" : "");
      item.setAttribute("role", "button");
      item.setAttribute("tabindex", "0");
      item.innerHTML = `<span class="step-num">${step.section || ""}</span><span>${step.title}</span>`;
      item.addEventListener("click", () => { currentIndex = i; render(); });
      item.addEventListener("keydown", (e) => { if (e.key === "Enter") { currentIndex = i; render(); } });
      stepRail.appendChild(item);
    });
  }

  // ---------------- Step content ----------------
  function renderStep() {
    const flow = FLOWS[mode];
    const steps = flow.steps;
    const step = steps[currentIndex];
    const opts = engine.optionsFor(step);
    const card = document.createElement("div");
    card.className = "step-card";

    card.innerHTML = `
      <div class="step-eyebrow">${step.section || ""}${step.required ? "" : " · optional"}</div>
      <h1 class="step-title">${step.title}</h1>
    `;

    if (step.hint) {
      const hint = document.createElement("div");
      hint.className = "option-desc";
      hint.style.marginTop = "-8px";
      hint.textContent = step.hint;
      card.appendChild(hint);
    }

    if (step.inputType === "text") {
      const label = document.createElement("label");
      label.className = "field-label";
      label.textContent = step.title;
      const input = document.createElement("input");
      input.type = "text";
      input.value = flowState[step.id] || "";
      input.placeholder = "Type here...";
      input.addEventListener("input", (e) => { flowState[step.id] = e.target.value; renderRail(); });
      card.appendChild(label);
      card.appendChild(input);
    } else if (step.inputType === "select") {
      const label = document.createElement("label");
      label.className = "field-label";
      label.textContent = "Choose one";
      const select = document.createElement("select");
      const blank = document.createElement("option");
      blank.value = "";
      blank.textContent = "— select —";
      select.appendChild(blank);
      opts.forEach((o) => {
        const opt = document.createElement("option");
        opt.value = o.code || o;
        opt.textContent = (o.code ? o.code + " — " : "") + (o.name || o);
        if (flowState[step.id] === (o.code || o)) opt.selected = true;
        select.appendChild(opt);
      });
      select.addEventListener("change", (e) => {
        flowState[step.id] = e.target.value || undefined;
        renderRail();
        renderDesc();
      });
      card.appendChild(label);
      card.appendChild(select);

      const desc = document.createElement("div");
      desc.className = "option-desc";
      card.appendChild(desc);

      function renderDesc() {
        const found = opts.find((o) => (o.code || o) === flowState[step.id]);
        desc.textContent = found && found.desc ? found.desc : "";
      }
      renderDesc();
    } else if (step.inputType === "multiselect") {
      const label = document.createElement("label");
      label.className = "field-label";
      label.textContent = "Choose any (tap to toggle)";
      card.appendChild(label);
      const grid = document.createElement("div");
      grid.className = "chip-grid";
      const selected = new Set(flowState[step.id] || []);
      opts.forEach((o) => {
        const code = o.code || o;
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "chip" + (selected.has(code) ? " selected" : "");
        chip.textContent = o.name || o;
        chip.addEventListener("click", () => {
          if (selected.has(code)) selected.delete(code); else selected.add(code);
          flowState[step.id] = Array.from(selected);
          chip.classList.toggle("selected");
          renderRail();
        });
        grid.appendChild(chip);
      });
      card.appendChild(grid);
    }

    if (!step.required) {
      const note = document.createElement("div");
      note.className = "step-optional-note";
      note.textContent = "Optional — leave blank to skip.";
      card.appendChild(note);
    }

    const nav = document.createElement("div");
    nav.className = "step-nav";
    if (currentIndex > 0) {
      const prev = document.createElement("button");
      prev.className = "btn";
      prev.textContent = "Back";
      prev.addEventListener("click", () => { currentIndex--; render(); });
      nav.appendChild(prev);
    }
    const next = document.createElement("button");
    next.className = "btn btn-gold";
    next.textContent = currentIndex === steps.length - 1 ? "Generate" : "Next";
    next.addEventListener("click", () => {
      if (step.required && !flowState[step.id]) {
        alert("This step needs a value before continuing.");
        return;
      }
      if (currentIndex === steps.length - 1) {
        runGenerate();
      } else {
        currentIndex++;
        render();
      }
    });
    nav.appendChild(next);
    card.appendChild(nav);

    content.innerHTML = "";
    content.appendChild(card);
  }

  // ---------------- Output rendering ----------------
  function codeBlock(labelText, text) {
    const wrap = document.createElement("div");
    wrap.className = "code-block-wrap";
    const lbl = document.createElement("div");
    lbl.className = "code-block-label";
    lbl.textContent = labelText;
    const pre = document.createElement("pre");
    pre.className = "code-block";
    pre.textContent = text;
    const copyBtn = document.createElement("button");
    copyBtn.className = "btn copy-btn";
    copyBtn.textContent = "Copy";
    copyBtn.addEventListener("click", () => {
      navigator.clipboard.writeText(text).then(() => {
        copyBtn.textContent = "Copied";
        setTimeout(() => { copyBtn.textContent = "Copy"; }, 1200);
      });
    });
    wrap.appendChild(lbl);
    wrap.appendChild(pre);
    wrap.appendChild(copyBtn);
    return wrap;
  }

  function noteBlock(text) {
    const el = document.createElement("div");
    el.className = "watermark-note";
    el.textContent = text;
    return el;
  }

  function renderConfirmationFollowup() {
    const wrap = document.createElement("div");
    wrap.className = "watermark-note";
    wrap.style.marginTop = "18px";
    wrap.innerHTML = `<strong>${engine.CONFIRMATION_FOLLOWUP}</strong>`;
    const btn = document.createElement("button");
    btn.className = "btn";
    btn.style.marginTop = "8px";
    btn.textContent = "Yes, take me back";
    btn.addEventListener("click", () => { render(); content.scrollIntoView({ behavior: "smooth" }); });
    wrap.appendChild(document.createElement("br"));
    wrap.appendChild(btn);
    return wrap;
  }

  function renderMetaGuidance(guidance) {
    const wrap = document.createElement("div");
    wrap.className = "watermark-note";
    wrap.style.marginTop = "18px";
    const title = document.createElement("div");
    title.innerHTML = `<strong>Guidance:</strong> ${guidance.guidance}`;
    wrap.appendChild(title);
    const list = document.createElement("ul");
    list.style.margin = "8px 0 8px 18px";
    list.style.padding = "0";
    guidance.options.forEach((o) => {
      const li = document.createElement("li");
      li.textContent = o;
      list.appendChild(li);
    });
    wrap.appendChild(list);
    const shortcuts = document.createElement("div");
    shortcuts.style.fontFamily = "var(--font-mono)";
    shortcuts.textContent = guidance.shortcuts.map((s) => `${s.command} — ${s.desc}`).join("  ·  ");
    wrap.appendChild(shortcuts);
    return wrap;
  }

  function runGenerate() {
    const flow = FLOWS[mode];
    outputBody.innerHTML = "";
    let result;

    if (mode === "movie") {
      result = flow.generate(flowState, {});
      outputSub.textContent = `${result.header.title} · ${result.header.creatorRole} · ${result.header.genre} ${result.header.type} · ${result.header.platform} (${result.header.aspect}) · ${result.mediaFormat} · ${result.counts.images} image(s) / ${result.counts.videos} video(s)`;
      const logline = document.createElement("p");
      logline.textContent = result.logline;
      outputBody.appendChild(logline);
      if (result.archetypeFollowup) {
        outputBody.appendChild(noteBlock("Flesh out this character — " + result.archetypeFollowup.join(" ")));
      }
      outputBody.appendChild(codeBlock("Screenplay Beat", result.screenplayBeat));
      outputBody.appendChild(codeBlock("Image Prompt", result.imagePromptBlock));
      outputBody.appendChild(codeBlock("Video Prompt", result.videoPromptBlock));
      (result.shotVariants || []).forEach((v, i) => outputBody.appendChild(codeBlock(`Alternate Shot Variant ${i + 1}`, v)));
      outputBody.appendChild(codeBlock("Asset Pack Prompt", result.assetPackBlock));
      if (result.continuity.length) outputBody.appendChild(noteBlock("Continuity locks: " + result.continuity.join(", ")));
      outputBody.appendChild(noteBlock(`Quality lock: JPG ${result.qualityLock.jpg} · PNG ${result.qualityLock.png} · ${result.qualityLock.resolution}`));
      outputBody.appendChild(noteBlock(`Watermark (locked): ${result.watermark.style}, ${result.watermark.position}, ${Math.round(result.watermark.widthPercent)}% width, ${Math.round(result.watermark.opacity * 100)}% opacity.`));
    } else if (mode === "clothes") {
      result = flow.generate(flowState);
      outputSub.textContent = `${result.header.outfitType} · ${result.header.count} option(s)`;
      result.variants.forEach((v, i) => outputBody.appendChild(codeBlock(`Outfit Option ${i + 1}`, v)));
    } else if (mode === "theatrical") {
      result = flow.generate(flowState);
      outputSub.textContent = `${result.header.title} · ${result.header.archetype} · ${result.header.beat} beat`;
      outputBody.appendChild(codeBlock("Scene", result.scene));
      if (result.followup) outputBody.appendChild(noteBlock("Flesh out this character — " + result.followup.join(" ")));
    } else if (mode === "game") {
      result = flow.generate(flowState);
      outputSub.textContent = result.header.title;
      outputBody.appendChild(codeBlock("Game Design Brief", result.brief));
    } else if (mode === "model") {
      result = flow.generate(flowState);
      outputSub.textContent = result.header.title;
      result.stages.forEach((s) => outputBody.appendChild(codeBlock(s.name, s.prompt)));
    } else if (mode === "aiAvatars") {
      result = flow.generate(flowState);
      outputSub.textContent = result.header.title;
      outputBody.appendChild(codeBlock("Script (Hook → Body → Close)", result.script));
      outputBody.appendChild(codeBlock("Edit Brief", result.editBrief));
    } else if (mode === "shorts") {
      result = flow.generate(flowState);
      outputSub.textContent = result.header.title;
      outputBody.appendChild(codeBlock("Repurposing Brief", result.brief));
    }

    const guidance = engine.buildMetaGuidance(mode, flowState, result);
    outputBody.appendChild(renderMetaGuidance(guidance));
    outputBody.appendChild(renderConfirmationFollowup());

    outputDrawer.hidden = false;
    tally.classList.remove("live");
    void tally.offsetWidth;
    tally.classList.add("live");
    outputDrawer.scrollIntoView({ behavior: "smooth", block: "end" });
  }

  // ---------------- Full Auto Mode (RO2) ----------------
  btnAuto.addEventListener("click", () => {
    if (!mode || mode === "reference") return;
    const flow = FLOWS[mode];
    const auto = engine.defaultStateForSteps(flow.steps);
    flowState = Object.assign(auto, flowState);
    flow.steps.forEach((s) => {
      if (s.inputType === "text" && !flowState[s.id]) flowState[s.id] = s.id === "projectTitle" ? "Untitled Project" : s.id === "logline" ? "A story begins." : "";
    });
    currentIndex = flow.steps.length - 1;
    render();
    runGenerate();
  });

  // ---------------- Revert (Rule 0C) — returns to the root menu ----------------
  document.getElementById("btnRevert").addEventListener("click", () => {
    if (!confirm("Revert to start? This clears every answer and returns to the studio menu.")) return;
    mode = null;
    flowState = {};
    currentIndex = 0;
    outputDrawer.hidden = true;
    render();
  });

  // ---------------- Settings modal ----------------
  const settingsModal = document.getElementById("settingsModal");
  document.getElementById("btnSettings").addEventListener("click", () => { settingsModal.hidden = false; });
  

  // ---------------- Help menu (Rule 4) ----------------
  const helpModal = document.getElementById("helpModal");
  const helpCommandList = document.getElementById("helpCommandList");
  DATA.QUICK_START_COMMANDS.forEach((c) => {
    const row = document.createElement("div");
    row.className = "modal-list-row";
    row.innerHTML = `<span class="cmd">${c.command}</span>${c.desc}`;
    helpCommandList.appendChild(row);
  });
  

  // ---------------- Update log (Rule 12) ----------------
  const updateLogModal = document.getElementById("updateLogModal");
  const updateLogList = document.getElementById("updateLogList");
  DATA.UPDATE_LOG.forEach((entry) => {
    const row = document.createElement("div");
    row.className = "modal-list-row";
    row.innerHTML = `<span class="ver">${entry.version}</span>${entry.notes}`;
    updateLogList.appendChild(row);
  });
  document.getElementById("btnUpdateLog").addEventListener("click", () => { updateLogModal.hidden = false; });
  

  // ---------------- Command bar (help / qs / g+ / execute) ----------------
  document.getElementById("cmdBar").addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const raw = e.target.value.trim().toLowerCase();
    e.target.value = "";
    if (!raw) return;

    if (raw === "help") {
      helpModal.hidden = false;
    } else if (raw === "qs") {
      mode = null;
      outputDrawer.hidden = true;
      render();
    } else if (raw === "g+") {
      if (mode && mode !== "reference" && !outputDrawer.hidden) {
        runGenerate();
      } else if (mode && mode !== "reference") {
        alert("Generate once first, then G+ will regenerate.");
      }
    } else if (raw === "execute") {
      if (mode && mode !== "reference") {
        btnAuto.click();
      } else {
        alert("Pick a studio first, then Execute runs Full Auto Mode for it.");
      }
    } else {
      alert(`Unknown command "${raw}". Try: help, qs, g+, execute.`);
    }
  });

  // ---------------- Update check (mobile / web) ----------------
  // Desktop has its own native updater (see desktop/main.js). This is the
  // lightweight equivalent for the mobile build and the browser preview:
  // fetch a small version manifest, and if it's newer, show a dismissible
  // banner linking to the download. Fails silently offline or before a
  // real UPDATE_MANIFEST_URL is configured — never blocks or errors the
  // rest of the app.
  function compareVersions(a, b) {
    const pa = String(a).split(".").map((n) => parseInt(n, 10) || 0);
    const pb = String(b).split(".").map((n) => parseInt(n, 10) || 0);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const diff = (pa[i] || 0) - (pb[i] || 0);
      if (diff !== 0) return diff > 0 ? 1 : -1;
    }
    return 0;
  }

  function checkForUpdate() {
    if (!DATA.UPDATE_MANIFEST_URL || DATA.UPDATE_MANIFEST_URL.indexOf("YOUR_GITHUB_USERNAME") !== -1) return;
    fetch(DATA.UPDATE_MANIFEST_URL, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((manifest) => {
        if (!manifest || !manifest.version) return;
        if (compareVersions(manifest.version, DATA.APP_VERSION) <= 0) return;
        const banner = document.getElementById("updateBanner");
        document.getElementById("updateBannerText").textContent =
          `Version ${manifest.version} is available (you're on ${DATA.APP_VERSION}).`;
        banner.hidden = false;
        document.getElementById("btnUpdateGet").onclick = () => {
          const url = manifest.apkUrl || manifest.url;
          if (url) window.open(url, "_system");
        };
        document.getElementById("btnUpdateDismiss").onclick = () => { banner.hidden = true; };
      })
      .catch(() => { /* offline, or manifest not published yet — stay silent */ });
  }
  checkForUpdate();

  // ---------------- Render orchestration ----------------
  function render() {
    if (mode === null) { renderModeSelect(); return; }
    if (mode === "reference") { enterReference(); return; }
    renderRail();
    renderStep();
  }

  render();
})();
 









// PERMANENT FOREVER FIX - never black, never closes, typing works
(function(){
  function keepVisible(){
    try{
      if(document.documentElement) document.documentElement.style.display='block';
      if(document.body){
        document.body.style.display='block';
        document.body.style.visibility='visible';
        document.body.style.opacity='1';
        document.body.style.pointerEvents='auto';
        document.body.style.overflow='auto';
      }
      document.querySelectorAll('.modal-backdrop').forEach(function(m){
        m.style.display='none'; m.style.pointerEvents='none'; m.hidden=true;
      });
      document.querySelectorAll('button,input,textarea').forEach(function(el){
        el.style.pointerEvents='auto';
      });
    }catch(e){}
  }
  keepVisible();
  document.addEventListener('DOMContentLoaded', keepVisible);
  window.addEventListener('load', function(){setTimeout(keepVisible,100); setTimeout(keepVisible,500);});
})();
