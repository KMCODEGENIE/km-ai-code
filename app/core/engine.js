/**
 * THE (K-M) AI CODE — CORE ENGINE (V5.0)
 * Pure JS, zero dependencies, zero network calls in offline mode.
 * Shared unmodified by the desktop and mobile builds.
 *
 * V5.0 change: the engine now exposes multiple named FLOWS (movie,
 * clothes, theatrical, game) instead of one fixed step list. Every flow
 * is still just { steps: [...], generate(state, options) }, driven by
 * the same generic step renderer in app.js — adding a flow never means
 * writing new UI.
 *
 * Architecture note (AI MODE):
 * Each flow's generate() accepts an optional
 * `options.textProvider(fieldKey, context) -> string`. When no provider
 * is passed, every field is filled deterministically from templates
 * (fully offline). To add "AI mode" later, write a textProvider and pass
 * it in from app.js — nothing in this file needs to change.
 */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) {
    module.exports = factory(require("./data.js"));
  } else {
    root.KM_ENGINE = factory(root.KM_DATA);
  }
})(typeof window !== "undefined" ? window : globalThis, function (DATA) {
  "use strict";

  // ---- Shared helpers ----------------------------------------------------

  function optionsFor(step) {
    if (step.optionsList) return step.optionsList;
    return DATA[step.optionsKey] || [];
  }

  function label(optionsKey, code, optionsList) {
    const opts = optionsList || DATA[optionsKey] || [];
    const found = opts.find((o) => (o.code || o) === code);
    return found ? (found.name || found) : code;
  }

  function defaultStateForSteps(steps) {
    const state = {};
    steps.forEach((step) => {
      if (step.inputType === "text") return;
      const opts = optionsFor(step);
      if (!opts.length) return;
      if (step.inputType === "multiselect") {
        state[step.id] = [opts[0].code || opts[0]];
      } else {
        const def = step.default
          ? opts.find((o) => (o.code || o) === step.default)
          : opts[0];
        state[step.id] = (def && (def.code || def)) || null;
      }
    });
    return state;
  }

  function getCreativeText(fieldKey, ctx, textProvider, templateFn) {
    if (typeof textProvider === "function") {
      try {
        const result = textProvider(fieldKey, ctx);
        if (result) return result;
      } catch (e) {
        // Fall through to the offline template on any AI-mode failure.
      }
    }
    return templateFn(fieldKey, ctx);
  }

  // ---- Negative prompt engine (Rule 0D, expanded) ------------------------

  function buildImageNegativePrompt(extra) {
    const list = DATA.NEGATIVE_PROMPT_BASE.slice();
    if (extra && extra.length) list.push(...extra);
    return "--no " + list.join(", ");
  }

  // ctx: { photorealism: bool, singleTake: bool }, extra: string[]
  function buildVideoNegativePrompt(ctx, extra) {
    ctx = ctx || {};
    const v = DATA.NEGATIVE_PROMPT_VIDEO;
    let list = [].concat(v.quality, v.motionPhysics, v.humanCharacter);
    if (ctx.photorealism) list = list.concat(v.styleConditional.photorealism);
    if (ctx.singleTake) list = list.concat(v.styleConditional.singleTake);
    if (extra && extra.length) list = list.concat(extra);
    return "--no " + list.join(", ");
  }

  function pickTransition(ctx) {
    const enabled = (ctx.enabledTransitions && ctx.enabledTransitions.length)
      ? ctx.enabledTransitions
      : DATA.TRANSITIONS.map((t) => t.code);
    const has = (code) => enabled.includes(code);
    const genreName = label("GENRES", ctx.genre);
    if (has("TR1") && /Action|Thriller/i.test(genreName || "")) {
      return { code: "TR1", reason: "genre calls for energy/action pacing" };
    }
    if (has("TR2")) {
      return { code: "TR2", reason: "dialogue-driven scene — invisible cut keeps pacing natural" };
    }
    const fallback = DATA.TRANSITIONS.find((t) => has(t.code)) || DATA.TRANSITIONS[0];
    return { code: fallback.code, reason: "default choice from your enabled transition set" };
  }

  // =========================================================================
  // FLOW: Cinematic Movie Studio
  // =========================================================================
  const MOVIE_CREATIVE_FIELDS = ["sceneAction", "dialogueLines", "plotTwistNarrative", "loglineExpanded"];

  const MOVIE_STEPS = [
    { id: "creatorRole", section: "STEP 1", title: "Creator Role", inputType: "select", optionsKey: "CREATOR_ROLES", required: true },
    { id: "level", section: "STEP 2", title: "Level", inputType: "select", optionsKey: "LEVELS", required: true },
    { id: "projectTitle", section: "STEP 2B", title: "Project Title", inputType: "text", required: true },
    { id: "logline", section: "STEP 2B", title: "One-Line Logline", inputType: "text", required: true },
    { id: "genre", section: "STEP 3", title: "Genre", inputType: "select", optionsKey: "GENRES", required: true },
    { id: "type", section: "STEP 4", title: "Type", inputType: "select", optionsKey: "TYPES", required: true },
    { id: "workflow", section: "STEP 5", title: "Workflow", inputType: "select", optionsKey: "WORKFLOWS", required: true },
    { id: "characterStyle", section: "STEP 5A", title: "Character Artistic Style", inputType: "select", optionsKey: "CHARACTER_STYLES", required: true },
    { id: "characterArchetype", section: "STEP 5A-2", title: "Character Archetype", inputType: "select", optionsKey: "CHARACTER_ARCHETYPES", required: false },
    { id: "archetypeAnswers", section: "STEP 5A-3", title: "Flesh Out The Character", inputType: "text",
      required: false,
      hint: "If you picked an archetype: which genre fits best, what's the main conflict, and want a dialogue scene drafted?" },
    { id: "plotTwist", section: "STEP 5B", title: "Plot Twist", inputType: "select", optionsKey: "PLOT_TWISTS", required: false },
    { id: "visualStyle", section: "STEP 8", title: "Visual Style", inputType: "select", optionsKey: "VISUAL_STYLES", required: true },
    { id: "vfx", section: "STEP 8A", title: "Atmospheric VFX", inputType: "multiselect", optionsKey: "VFX_PARTICLES", required: false },
    { id: "cameraMove", section: "STEP 9", title: "Camera Movement", inputType: "select", optionsKey: "CAMERA_MOVES", required: true },
    { id: "velocity", section: "STEP 9", title: "Camera Velocity", inputType: "select", optionsKey: "VELOCITIES", required: true },
    { id: "enabledTransitions", section: "STEP 9B", title: "Allowed Transitions", inputType: "multiselect", optionsKey: "TRANSITIONS", required: false },
    { id: "shotContinuity", section: "STEP 9C", title: "Shot Continuity", inputType: "select", optionsKey: "SHOT_CONTINUITY", required: false, default: "SC2" },
    { id: "closeUp", section: "STEP 10", title: "Close-Up Emotion", inputType: "select", optionsKey: "CLOSE_UPS", required: false },
    { id: "lighting", section: "STEP 11", title: "Lighting", inputType: "select", optionsKey: "LIGHTING", required: true },
    { id: "soundMusic", section: "STEP 12", title: "Sound / Music", inputType: "select", optionsKey: "SOUND_MUSIC", required: true },
    { id: "spatialAudio", section: "STEP 12", title: "Spatial Audio Layout", inputType: "select", optionsKey: "SPATIAL_AUDIO", required: false },
    { id: "slowMotion", section: "STEP 13", title: "Slow Motion", inputType: "select", optionsKey: "SLOW_MOTION", required: false },
    { id: "eyeSparkle", section: "STEP 14", title: "Eye Sparkle", inputType: "select", optionsKey: "EYE_SPARKLE", required: false },
    { id: "naturalSounds", section: "STEP 15", title: "Natural Sounds", inputType: "multiselect", optionsKey: "NATURAL_SOUNDS", required: false },
    { id: "personality", section: "STEP 16", title: "Character Personality", inputType: "select", optionsKey: "PERSONALITIES", required: true },
    { id: "emotion", section: "STEP 16A", title: "Emotion Engine", inputType: "select", optionsKey: "EMOTION_ENGINE", required: false },
    { id: "voiceTone", section: "STEP 17", title: "Voice-Over Tone", inputType: "select", optionsKey: "VOICE_TONES", required: false },
    { id: "narrator", section: "STEP 18", title: "Narrator Voice", inputType: "select", optionsKey: "NARRATOR_VOICES", required: false },
    { id: "language", section: "STEP 19", title: "Language", inputType: "select", optionsList: DATA.LANGUAGES, required: true },
    { id: "platform", section: "STEP 29", title: "Target Platform", inputType: "select", optionsKey: "PLATFORMS", required: true },
    { id: "aspectRatioOverride", section: "STEP 21A", title: "Aspect Ratio (override, optional)", inputType: "select", optionsKey: "ASPECT_RATIOS", required: false },
    { id: "imageCount", section: "STEP 21B", title: "Image Count", inputType: "select", optionsKey: "COUNT_OPTIONS", required: true },
    { id: "videoCount", section: "STEP 21D", title: "Video Count", inputType: "select", optionsKey: "COUNT_OPTIONS", required: true },
    { id: "referenceDescription", section: "STEP 26-ID", title: "Reference Photo Description (identity-lock)", inputType: "text", required: false,
      hint: "Offline mode can't scan a photo yet — describe face shape, skin tone, and distinguishing features by hand. AI Mode will auto-fill this from an uploaded image later." },
    { id: "shotVariantCount", section: "STEP 9D", title: "Alternate Shot Variants", inputType: "select", optionsKey: "SHOT_VARIANT_COUNTS", required: false,
      hint: "Scene & Shot Prompt Builder — generate this many alternate camera-move variations of the video prompt." },
    { id: "continuityChecks", section: "STEP 26", title: "Continuity Locks", inputType: "multiselect", optionsKey: "CONTINUITY_CHECKS", required: false },
    { id: "mediaFormat", section: "RULE 0B", title: "Generate", inputType: "select",
      optionsList: [
        { code: "A", name: "Images Only" },
        { code: "B", name: "Videos Only" },
        { code: "C", name: "Both Images & Videos + Asset Packs" }
      ], required: true, default: "C" }
  ];

  function templateMovieCreativeField(fieldKey, ctx) {
    switch (fieldKey) {
      case "loglineExpanded":
        return `${ctx.logline} A ${label("GENRES", ctx.genre)} ${label("TYPES", ctx.type)} told with a ${label("CHARACTER_STYLES", ctx.characterStyle)} visual style.`;
      case "sceneAction":
        return `[Scene action: characters act out the beat implied by the logline, in a ${label("GENRES", ctx.genre)} tone, staged for a ${label("CAMERA_MOVES", ctx.cameraMove)}.]`;
      case "dialogueLines":
        return `[Dialogue: 2-4 lines consistent with a ${label("PERSONALITIES", ctx.personality)} personality, delivered in a ${label("VOICE_TONES", ctx.voiceTone)} tone.]`;
      case "plotTwistNarrative":
        return ctx.plotTwist
          ? `[Twist beat: ${label("PLOT_TWISTS", ctx.plotTwist)} — resolved in the final act.]`
          : "";
      default:
        return "";
    }
  }

  function generateMovie(state, options) {
    options = options || {};
    const textProvider = options.textProvider || null;
    const ctx = state;

    const aspect = ctx.aspectRatioOverride
      ? label("ASPECT_RATIOS", ctx.aspectRatioOverride)
      : (function () {
          const plat = DATA.PLATFORMS.find((p) => p.code === ctx.platform);
          const ar = plat && DATA.ASPECT_RATIOS.find((a) => a.code === plat.aspect);
          return ar ? ar.name : "16:9";
        })();

    const loglineExpanded = getCreativeText("loglineExpanded", ctx, textProvider, templateMovieCreativeField);
    const sceneAction = getCreativeText("sceneAction", ctx, textProvider, templateMovieCreativeField);
    const dialogueLines = getCreativeText("dialogueLines", ctx, textProvider, templateMovieCreativeField);
    const twistNarrative = getCreativeText("plotTwistNarrative", ctx, textProvider, templateMovieCreativeField);

    const imgNeg = buildImageNegativePrompt();
    const isPhotoreal = ctx.visualStyle === "VS1";
    const isSingleTake = ctx.shotContinuity === "SC1";
    const vidNeg = buildVideoNegativePrompt({ photorealism: isPhotoreal, singleTake: isSingleTake });
    const transition = pickTransition(ctx);

    const imagePrompt = [
      `${label("VISUAL_STYLES", ctx.visualStyle)}, ${label("CHARACTER_STYLES", ctx.characterStyle)} character design,`,
      ctx.closeUp ? `${label("CLOSE_UPS", ctx.closeUp)} close-up expression,` : "",
      `${label("LIGHTING", ctx.lighting)} lighting,`,
      ctx.vfx && ctx.vfx.length ? `${ctx.vfx.map((c) => label("VFX_PARTICLES", c)).join(", ")},` : "",
      `aspect ratio ${aspect}, ${DATA.QUALITY_LOCK.resolution}`,
      "--v 6"
    ].filter(Boolean).join(" ");

    const videoPrompt = [
      `${label("CAMERA_MOVES", ctx.cameraMove)} (${label("VELOCITIES", ctx.velocity)} velocity),`,
      ctx.slowMotion && ctx.slowMotion !== "SLM0" ? `${label("SLOW_MOTION", ctx.slowMotion)} slow motion,` : "",
      `${label("SOUND_MUSIC", ctx.soundMusic)}${ctx.spatialAudio ? ", " + label("SPATIAL_AUDIO", ctx.spatialAudio) : ""},`,
      ctx.naturalSounds && ctx.naturalSounds.length ? `natural sound layer: ${ctx.naturalSounds.map((c) => label("NATURAL_SOUNDS", c)).join(", ")},` : "",
      `transition: ${label("TRANSITIONS", transition.code)} (auto-selected — ${transition.reason}),`,
      `aspect ratio ${aspect}, ${DATA.QUALITY_LOCK.resolution}`
    ].filter(Boolean).join(" ");

    const assetPackPrompt = [
      `Character turnaround sheet, ${label("CHARACTER_STYLES", ctx.characterStyle)} style,`,
      "front / 3-quarter / side / back views, neutral studio background,",
      ctx.referenceDescription ? `identity-lock reference: ${ctx.referenceDescription},` : "",
      "for continuity locking:",
      (ctx.continuityChecks && ctx.continuityChecks.length
        ? ctx.continuityChecks.map((c) => label("CONTINUITY_CHECKS", c)).join(", ")
        : "Face Match Lock, Outfit / Wardrobe Lock, Hair Consistency")
    ].filter(Boolean).join(" ");

    const mediaFormatLabel = label("mediaFormat", ctx.mediaFormat, [
      { code: "A", name: "Images Only" }, { code: "B", name: "Videos Only" }, { code: "C", name: "Both Images & Videos + Asset Packs" }
    ]);

    const archetypeFollowup = ctx.characterArchetype ? DATA.ARCHETYPE_FOLLOWUP : null;

    // Scene & Shot Prompt Builder — 3-5 alternate shot prompts cycling
    // through other camera moves, keeping every other parameter fixed.
    let shotVariants = [];
    if (ctx.shotVariantCount) {
      const n = parseInt(label("SHOT_VARIANT_COUNTS", ctx.shotVariantCount), 10) || 0;
      const moves = DATA.CAMERA_MOVES;
      const startIdx = moves.findIndex((m) => m.code === ctx.cameraMove);
      for (let i = 1; i <= n; i++) {
        const move = moves[(startIdx + i) % moves.length];
        const variantPrompt = [
          `${move.name} (${label("VELOCITIES", ctx.velocity)} velocity),`,
          `${label("SOUND_MUSIC", ctx.soundMusic)},`,
          `transition: ${label("TRANSITIONS", transition.code)},`,
          `aspect ratio ${aspect}, ${DATA.QUALITY_LOCK.resolution}`
        ].join(" ");
        shotVariants.push(variantPrompt + "\n" + vidNeg);
      }
    }

    return {
      header: {
        title: ctx.projectTitle || "Untitled Project",
        creatorRole: label("CREATOR_ROLES", ctx.creatorRole),
        level: label("LEVELS", ctx.level),
        genre: label("GENRES", ctx.genre),
        type: label("TYPES", ctx.type),
        platform: label("PLATFORMS", ctx.platform),
        aspect
      },
      logline: loglineExpanded,
      screenplayBeat: `${sceneAction}\n${dialogueLines}${twistNarrative ? "\n" + twistNarrative : ""}`,
      imagePromptBlock: imagePrompt + "\n" + imgNeg,
      videoPromptBlock: videoPrompt + "\n" + vidNeg,
      assetPackBlock: assetPackPrompt + "\n" + imgNeg,
      shotVariants,
      mediaFormat: mediaFormatLabel,
      counts: {
        images: label("COUNT_OPTIONS", ctx.imageCount),
        videos: label("COUNT_OPTIONS", ctx.videoCount)
      },
      watermark: DATA.WATERMARK_SPEC,
      qualityLock: DATA.QUALITY_LOCK,
      continuity: (ctx.continuityChecks || []).map((c) => label("CONTINUITY_CHECKS", c)),
      archetypeFollowup
    };
  }

  // =========================================================================
  // FLOW: AI Clothes Changer
  // =========================================================================
  const CLOTHES_STEPS = [
    { id: "basePhotoDesc", section: "STEP 1", title: "Base Photo Description", inputType: "text", required: true,
      hint: "Describe pose, body type, lighting, background, and current outfit. AI Mode will auto-fill this from an uploaded photo later." },
    { id: "outfitType", section: "STEP 2", title: "Outfit Type", inputType: "select", optionsKey: "OUTFIT_TYPES", required: true },
    { id: "outfitCount", section: "STEP 3", title: "How Many Options", inputType: "select", optionsKey: "OUTFIT_COUNT", required: true, default: "OC3" },
    { id: "styleNotes", section: "STEP 4", title: "Style Notes (color, fabric, occasion)", inputType: "text", required: false }
  ];

  function generateClothes(state) {
    const ctx = state;
    const count = parseInt(label("OUTFIT_COUNT", ctx.outfitCount), 10) || 3;
    const outfitType = label("OUTFIT_TYPES", ctx.outfitType);
    const neg = buildImageNegativePrompt(["outfit clipping through body", "mismatched lighting between subject and garment"]);

    const variants = [];
    for (let i = 1; i <= count; i++) {
      variants.push(
        [
          `Virtual fitting room — same subject, base photo: ${ctx.basePhotoDesc}.`,
          `Change outfit to: ${outfitType}, variation ${i} of ${count}${ctx.styleNotes ? `, ${ctx.styleNotes}` : ""}.`,
          "Preserve pose, body type, lighting, and background exactly from the base photo.",
          DATA.QUALITY_LOCK.resolution
        ].join(" ") + "\n" + neg
      );
    }

    return {
      header: { title: "AI Clothes Changer", outfitType, count },
      variants
    };
  }

  // =========================================================================
  // FLOW: Theatrical & Dramatic Writing
  // =========================================================================
  const THEATRICAL_STEPS = [
    { id: "playTitle", section: "STEP 1", title: "Play / Scene Title", inputType: "text", required: true },
    { id: "genreArchetype", section: "STEP 2", title: "Genre Archetype", inputType: "select", optionsKey: "CHARACTER_ARCHETYPES", required: true },
    { id: "structuralBeat", section: "STEP 3", title: "Structural Beat", inputType: "select", optionsKey: "STRUCTURAL_BEATS", required: true },
    { id: "personality", section: "STEP 4", title: "Lead Character Personality", inputType: "select", optionsKey: "PERSONALITIES", required: true },
    { id: "setting", section: "STEP 5", title: "Setting / World-Building Notes", inputType: "text", required: false }
  ];

  function generateTheatrical(state) {
    const ctx = state;
    const archetype = label("CHARACTER_ARCHETYPES", ctx.genreArchetype);
    const beat = label("STRUCTURAL_BEATS", ctx.structuralBeat);
    const personality = label("PERSONALITIES", ctx.personality);

    const scene = [
      `${(ctx.playTitle || "UNTITLED").toUpperCase()}`,
      "",
      `${ctx.setting ? ctx.setting.toUpperCase() : "INT. LOCATION — TIME"}`,
      "",
      `(Stage direction: establish mood for the ${beat} beat, ${archetype.toLowerCase()} tone.)`,
      "",
      "LEAD CHARACTER",
      `(${personality.toLowerCase()}, addressing another character)`,
      "[Dialogue line reflecting the personality and structural beat above.]",
      "",
      "(Stage direction: physical action or reaction that advances the beat.)"
    ].join("\n");

    return {
      header: { title: ctx.playTitle || "Untitled Scene", archetype, beat, personality },
      scene,
      followup: DATA.ARCHETYPE_FOLLOWUP
    };
  }

  // =========================================================================
  // FLOW: Game Generator
  // =========================================================================
  const GAME_STEPS = [
    { id: "gameType", section: "STEP 1", title: "Game Type", inputType: "select", optionsKey: "GAME_TYPES", required: true },
    { id: "bossArchetype", section: "STEP 2", title: "Boss Archetype", inputType: "select", optionsKey: "BOSS_ARCHETYPES", required: true },
    { id: "activeModules", section: "STEP 3", title: "Active Modules", inputType: "multiselect", optionsKey: "GAME_MODULES", required: false }
  ];

  function generateGame(state) {
    const ctx = state;
    const gameType = DATA.GAME_TYPES.find((g) => g.code === ctx.gameType);
    const boss = DATA.BOSS_ARCHETYPES.find((b) => b.code === ctx.bossArchetype);
    const modules = (ctx.activeModules || []).map((c) => DATA.GAME_MODULES.find((m) => m.code === c)).filter(Boolean);

    const brief = [
      `GAME TYPE: ${gameType ? gameType.name : "—"} — ${gameType ? gameType.desc : ""}`,
      `BOSS ENCOUNTER: ${boss ? boss.name : "—"} — ${boss ? boss.desc : ""}`,
      modules.length ? `ACTIVE MODULES: ${modules.map((m) => m.name).join(", ")}` : "",
      `RENDER TARGET: Unreal Engine 5.5 — ${DATA.UE_TOOLSET.slice(0, 3).map((t) => t.name).join(", ")}`,
      DATA.QUALITY_LOCK.resolution
    ].filter(Boolean).join("\n");

    return {
      header: { title: gameType ? gameType.name : "Game Brief" },
      brief
    };
  }

  // =========================================================================
  // FLOW: Model Design Studio (cars, bikes, boats, planes, mansions, etc.)
  // =========================================================================
  const MODEL_STEPS = [
    { id: "modelCategory", section: "STEP 1", title: "Model Category", inputType: "select", optionsKey: "MODEL_CATEGORIES", required: true },
    { id: "subjectDesc", section: "STEP 2", title: "Subject Description", inputType: "text", required: true,
      hint: "What is it, specifically? e.g. \"1967 fastback coupe\", \"twin-engine light jet\", \"three-story coastal mansion\"." },
    { id: "styleNotes", section: "STEP 3", title: "Style / Material Notes", inputType: "text", required: false }
  ];

  function generateModel(state) {
    const ctx = state;
    const category = label("MODEL_CATEGORIES", ctx.modelCategory);
    const neg = buildImageNegativePrompt(["inaccurate proportions", "structurally impossible geometry"]);

    const stages = DATA.MODEL_STAGES.map((stage) => {
      const body = [
        `${category}: ${ctx.subjectDesc}.`,
        `Stage: ${stage.name} — ${stage.desc}`,
        ctx.styleNotes ? `Style notes: ${ctx.styleNotes}.` : "",
        DATA.QUALITY_LOCK.resolution
      ].filter(Boolean).join(" ");
      return { name: stage.name, prompt: body + "\n" + neg };
    });

    return {
      header: { title: `${category} — ${ctx.subjectDesc}` },
      stages
    };
  }

  // =========================================================================
  // FLOW: AI Avatars & Video Workflow (Script -> Hook -> Edit)
  // =========================================================================
  const AVATAR_STEPS = [
    { id: "scriptTopic", section: "STEP 1", title: "Script Topic / Key Message", inputType: "text", required: true },
    { id: "hookStyle", section: "STEP 2", title: "Hook Style", inputType: "select", optionsKey: "HOOK_STYLES", required: true },
    { id: "voiceTone", section: "STEP 3", title: "Avatar Voice Tone", inputType: "select", optionsKey: "VOICE_TONES", required: false },
    { id: "editNotes", section: "STEP 4", title: "Edit Notes (pacing, captions, b-roll)", inputType: "text", required: false }
  ];

  function generateAvatars(state) {
    const ctx = state;
    const hook = DATA.HOOK_STYLES.find((h) => h.code === ctx.hookStyle);

    const script = [
      `[Hook — ${hook ? hook.name : "—"}]: opening line built around: ${ctx.scriptTopic}.`,
      `[Body]: expand on "${ctx.scriptTopic}" in 3-4 short beats.`,
      `[Close]: one clear call-to-action tied back to the hook.`
    ].join("\n");

    const editBrief = [
      `Avatar voice tone: ${label("VOICE_TONES", ctx.voiceTone) || "match script energy"}.`,
      ctx.editNotes ? `Edit notes: ${ctx.editNotes}.` : "Edit notes: fast cuts on beat changes, captions burned in.",
      DATA.QUALITY_LOCK.resolution
    ].join(" ");

    return {
      header: { title: ctx.scriptTopic || "Untitled Script" },
      script,
      editBrief
    };
  }

  // =========================================================================
  // FLOW: Shorts Studio (platform preset + repurposing brief)
  // =========================================================================
  const SHORTS_STEPS = [
    { id: "platform", section: "STEP 1", title: "Platform Preset", inputType: "select", optionsKey: "PLATFORMS", required: true },
    { id: "sourceDesc", section: "STEP 2", title: "Source Video Description", inputType: "text", required: true,
      hint: "Offline mode can't process an uploaded video file — describe the clip and this builds the repurposing brief around it." },
    { id: "hookStyle", section: "STEP 3", title: "Hook Style", inputType: "select", optionsKey: "HOOK_STYLES", required: false }
  ];

  function generateShorts(state) {
    const ctx = state;
    const plat = DATA.PLATFORMS.find((p) => p.code === ctx.platform);
    const ar = plat && DATA.ASPECT_RATIOS.find((a) => a.code === plat.aspect);
    const hook = DATA.HOOK_STYLES.find((h) => h.code === ctx.hookStyle);

    const brief = [
      `Platform: ${plat ? plat.name : "—"} (crop to ${ar ? ar.name : "9:16"}).`,
      `Source: ${ctx.sourceDesc}.`,
      hook ? `Open on a ${hook.name.toLowerCase()}: ${hook.desc}` : "Open on the strongest 1-2 seconds of the source clip.",
      "Crop to safe zone, burn in captions, trim dead air.",
      DATA.QUALITY_LOCK.resolution
    ].filter(Boolean).join("\n");

    return {
      header: { title: plat ? plat.name : "Shorts Brief" },
      brief
    };
  }

  // =========================================================================
  // Dynamic Meta AI Guidance & Suggestion Protocol (Rule 3)
  // Runs after every generate() call, regardless of flow.
  // =========================================================================
  function buildMetaGuidance(flowId, ctx, result) {
    const guidanceByFlow = {
      movie: "Dial in camera, lighting, and continuity until the prompt blocks read the way you'd shoot it.",
      clothes: "Compare the outfit variants side by side, then regenerate just the ones that need a different look.",
      theatrical: "Read the scene aloud — if a beat feels rushed, revisit the Structural Beat step.",
      game: "Pair the boss archetype with an active module or two before treating this brief as final.",
      model: "Check the Wood Baseline stage first — fix proportions there before refining materials.",
      aiAvatars: "Read the hook out loud in under 3 seconds — if it drags, try a different Hook Style.",
      shorts: "Match the hook to the platform — fast pattern interrupts tend to outperform on short-form feeds."
    };
    const suggestionsByFlow = {
      movie: [
        "Option A — Try RG+ for an alternate take on the current step.",
        "Option B — Add another continuity lock before generating the asset pack.",
        "Option C — Switch Shot Continuity to Single Take and compare the negative prompt."
      ],
      clothes: [
        "Option A — Increase outfit count for more variety to choose from.",
        "Option B — Add style notes (fabric, color, occasion) for tighter results.",
        "Option C — Type G+ to regenerate this batch."
      ],
      theatrical: [
        "Option A — Change the Structural Beat and compare pacing.",
        "Option B — Add setting/world-building notes for richer stage directions.",
        "Option C — Answer the follow-up questions to flesh out the lead character."
      ],
      game: [
        "Option A — Toggle on another active module for a richer brief.",
        "Option B — Try a different boss archetype for contrast.",
        "Option C — Type G+ to regenerate the brief."
      ],
      model: [
        "Option A — Add material/style notes for the refinement stage.",
        "Option B — Compare this category against a related one for contrast.",
        "Option C — Type G+ to regenerate all three stages."
      ],
      aiAvatars: [
        "Option A — Try a different Hook Style and compare opening lines.",
        "Option B — Add edit notes for pacing and caption style.",
        "Option C — Type G+ to regenerate the script."
      ],
      shorts: [
        "Option A — Try a different platform preset to compare crops.",
        "Option B — Add a Hook Style if you left it blank.",
        "Option C — Type G+ to regenerate the brief."
      ]
    };
    return {
      guidance: guidanceByFlow[flowId] || "Review the output, then regenerate anything that doesn't fit.",
      options: suggestionsByFlow[flowId] || [
        "Option A — Type G+ to regenerate.",
        "Option B — Adjust an earlier step and generate again.",
        "Option C — Type QS to return to the studio menu."
      ],
      shortcuts: DATA.QUICK_START_COMMANDS
    };
  }

  // =========================================================================
  // Flow registry
  // =========================================================================
  const FLOWS = {
    movie: {
      id: "movie",
      label: "Cinematic Movie Studio",
      desc: "Full scene-to-prompt wizard — camera, lighting, continuity, export.",
      steps: MOVIE_STEPS,
      generate: generateMovie,
      creativeFields: MOVIE_CREATIVE_FIELDS
    },
    clothes: {
      id: "clothes",
      label: "AI Clothes Changer",
      desc: "Outfit-variation prompts for a virtual fitting room.",
      steps: CLOTHES_STEPS,
      generate: generateClothes
    },
    theatrical: {
      id: "theatrical",
      label: "Theatrical & Dramatic Writing",
      desc: "Stage-play formatted scene scaffolding.",
      steps: THEATRICAL_STEPS,
      generate: generateTheatrical
    },
    game: {
      id: "game",
      label: "Game Generator",
      desc: "Boss encounters and module briefs, Unreal Engine 5.5 target.",
      steps: GAME_STEPS,
      generate: generateGame
    },
    model: {
      id: "model",
      label: "Model Design Studio",
      desc: "Cars, bikes, boats, planes, mansions — wood baseline to photoreal masterpiece.",
      steps: MODEL_STEPS,
      generate: generateModel
    },
    aiAvatars: {
      id: "aiAvatars",
      label: "AI Avatars & Video Workflow",
      desc: "Script, hook, and edit brief for talking-head / avatar video.",
      steps: AVATAR_STEPS,
      generate: generateAvatars
    },
    shorts: {
      id: "shorts",
      label: "Shorts Studio",
      desc: "Platform preset + repurposing brief for short-form video.",
      steps: SHORTS_STEPS,
      generate: generateShorts
    }
  };

  return {
    FLOWS,
    optionsFor,
    label,
    defaultStateForSteps,
    buildImageNegativePrompt,
    buildVideoNegativePrompt,
    buildMetaGuidance,
    CONFIRMATION_FOLLOWUP: DATA.CONFIRMATION_FOLLOWUP,
    CLAUDE_PROMPT_MANDATE: DATA.CLAUDE_PROMPT_MANDATE
  };
});
