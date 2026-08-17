/**
 * THE (K-M) AI CODE — DATA TABLES
 * Single source of truth for every selectable option in the wizard.
 * Both the desktop (Electron) and mobile (Capacitor) builds load this
 * exact file — do not fork it per platform.
 *
 * OWNER LOCK: This file is editable only from Settings > Owner Mode
 * inside the app (PIN-gated). The running app never edits it on its own.
 */
(function (root) {
  "use strict";

  const CREATOR_ROLES = [
    { code: "T1", name: "Storyteller", desc: "Narrative-first voice, character-driven pacing." },
    { code: "T2", name: "Movie Producer", desc: "Big-picture, budget-and-schedule-aware framing." },
    { code: "T3", name: "Screenwriter", desc: "Dialogue and scene-structure focused." },
    { code: "T4", name: "Director", desc: "Shot-by-shot visual and performance direction." },
    { code: "T5", name: "Cinematographer", desc: "Lens, light, and camera-move focused." },
    { code: "T6", name: "Content Creator", desc: "Fast, platform-native, hook-first framing." },
    { code: "T7", name: "Brand Strategist", desc: "Message and audience-outcome focused." },
    { code: "T8", name: "Creative Director", desc: "Full creative oversight across every step." }
  ];

  const LEVELS = [
    {
      code: "L1", name: "Level 1 — Beginner",
      desc: "Hides technical parameters, applies polished defaults automatically.",
      mode: "RO2"
    },
    {
      code: "L3", name: "Level 3 — Intermediate",
      desc: "Exposes 8 core creative levers for story, tone, and mood.",
      mode: "RO1"
    },
    {
      code: "L4", name: "Level 4 — Pro",
      desc: "Full manual access to every parameter in the system.",
      mode: "RO1"
    }
  ];

  const ENTRY_MODES = [
    { code: "STORYBOARD_INTERACTIVE", name: "Storyboard Interactive", desc: "Step through every choice with guidance." },
    { code: "STORYBOARD_AUTO", name: "Storyboard Full AI Auto", desc: "One-click complete run using smart defaults." },
    { code: "QUICK_GENERATE", name: "Regular Quick Generate", desc: "Skip straight to a minimal set of questions." }
  ];

  const GENRES = [
    "Action", "Sci-Fi", "Fantasy", "Horror", "Thriller", "Drama",
    "Comedy", "Romance", "Documentary", "Animation", "Neo-Noir", "Musical"
  ].map((n, i) => ({ code: "G" + (i + 1), name: n }));

  const TYPES = [
    "Movie", "Series Episode", "TikTok / Short-Form", "YouTube Long-Form",
    "Commercial / Ad", "Music Video", "Trailer", "Documentary Short"
  ].map((n, i) => ({ code: "TY" + (i + 1), name: n }));

  const WORKFLOWS = [
    { code: "W1", name: "Linear Scene-by-Scene", desc: "Build and review one scene at a time." },
    { code: "W2", name: "Chapter Batch", desc: "Group scenes into chapters, review per chapter." },
    { code: "W3", name: "Full Script Auto-Generate", desc: "Generate the whole script in one pass." }
  ];

  const CHARACTER_STYLES = [
    { code: "CS1", name: "Storybook", desc: "Soft, illustrated, picture-book rendering." },
    { code: "CS2", name: "Pixelated", desc: "Retro low-res pixel rendering." },
    { code: "CS3", name: "Comic Book", desc: "Bold ink lines, halftone shading." },
    { code: "CS4", name: "Anime", desc: "Cel-shaded anime/manga rendering." },
    { code: "CS5", name: "8-Bit", desc: "Classic 8-bit game sprite rendering." }
  ];

  const PLOT_TWISTS = [
    { code: "TW1", name: "Hidden Identity Reveal", desc: "A character is not who they appeared to be." },
    { code: "TW2", name: "Betrayal From Ally", desc: "A trusted character turns against the lead." },
    { code: "TW3", name: "False Victory", desc: "An apparent win is undercut by a hidden cost." },
    { code: "TW4", name: "Time-Loop Reveal", desc: "Events are revealed to be repeating." },
    { code: "TW5", name: "Unreliable Narrator Reveal", desc: "The telling of events is shown to be false." },
    { code: "TW6", name: "Sacrificial Turn", desc: "A character gives up something vital to resolve the story." }
  ];

  const VISUAL_STYLES = [
    "Photorealistic", "Cinematic Film Grain", "Stylized Painterly",
    "Hyper-Saturated Commercial", "Muted Neo-Noir", "Pastel Dreamlike"
  ].map((n, i) => ({ code: "VS" + (i + 1), name: n }));

  const VFX_PARTICLES = [
    "Dust Motes", "Rain", "Fog / Mist", "Embers & Sparks",
    "Snow", "Lens Flare", "Bokeh", "Drifting Smoke"
  ].map((n, i) => ({ code: "VFX" + (i + 1), name: n }));

  const CAMERA_MOVES = [
    "Slow Push-In", "Dolly Out", "Static Lock-Off", "Handheld Follow",
    "Crane Rise", "Crane Descend", "Whip Pan", "Slow Pan Left",
    "Slow Pan Right", "Orbit / Arc Shot", "Tracking Side-Follow",
    "Steadicam Walk-and-Talk", "Dutch Tilt", "Rack Focus Pull",
    "Drone Flyover", "Zoom Punch-In"
  ].map((n, i) => ({ code: "CM" + (i + 1), name: n }));

  const VELOCITIES = ["Slow", "Medium", "Fast", "Snap"].map((n, i) => ({ code: "V" + (i + 1), name: n }));

  const CLOSE_UPS = [
    "Joy / Elation", "Grief / Sorrow", "Fear / Dread", "Anger / Rage",
    "Determination", "Surprise / Shock", "Love / Tenderness", "Contempt / Disgust",
    "Nervous Anticipation", "Quiet Resolve", "Heartbreak", "Triumph",
    "Suspicion", "Confusion", "Longing", "Relief",
    "Jealousy", "Pride", "Regret", "Awe"
  ].map((n, i) => ({ code: "CU" + (i + 1), name: n }));

  const LIGHTING = [
    "Golden Hour", "Blue Hour", "High-Key", "Low-Key Chiaroscuro",
    "Practical Neon", "Overcast Soft", "Candlelit Warm", "Harsh Noon Sun",
    "Moonlit Cool", "Studio Three-Point"
  ].map((n, i) => ({ code: "LT" + (i + 1), name: n }));

  const SOUND_MUSIC = [
    "Orchestral Score", "Ambient Drone", "Tension Strings", "Upbeat Pop Underscore",
    "Minimalist Piano", "Synthwave", "Silence / Diegetic Only"
  ].map((n, i) => ({ code: "SM" + (i + 1), name: n }));

  const SPATIAL_AUDIO = ["Stereo", "5.1 Surround", "Dolby Atmos", "Binaural"]
    .map((n, i) => ({ code: "SA" + (i + 1), name: n }));

  const SLOW_MOTION = ["Off", "2x", "4x", "8x", "Ramp In / Out", "Freeze Frame"]
    .map((n, i) => ({ code: "SLM" + i, name: n }));

  const EYE_SPARKLE = ["Off (Natural)", "Subtle Catchlight", "Bright Anime Sparkle", "Reflective Tear Glisten"]
    .map((n, i) => ({ code: "ES" + i, name: n }));

  const NATURAL_SOUNDS = [
    "Wind Rustle", "Footsteps on Gravel", "Rain on Window", "Distant Traffic",
    "Birdsong", "Ocean Waves", "Fire Crackle", "Fabric Rustle",
    "Room Tone / Breath", "Crowd Murmur"
  ].map((n, i) => ({ code: "NS" + (i + 1), name: n }));

  const PERSONALITIES = [
    "Confident", "Shy / Reserved", "Sarcastic / Witty", "Warm / Nurturing",
    "Cold / Calculating", "Chaotic / Impulsive", "Stoic", "Charismatic"
  ].map((n, i) => ({ code: "P" + (i + 1), name: n }));

  const EMOTION_ENGINE = [
    "Joy", "Sadness", "Fear", "Anger", "Surprise", "Trust", "Anticipation"
  ].map((n, i) => ({ code: "EE" + (i + 1), name: n }));

  const VOICE_TONES = [
    "Warm Narrator", "Gritty Noir", "Youthful Energetic",
    "Deep Authoritative", "Soft Whisper", "Robotic / AI"
  ].map((n, i) => ({ code: "VO" + (i + 1), name: n }));

  const NARRATOR_VOICES = [
    "Classic Documentary", "Noir Detective", "Fairy Tale Storyteller",
    "Sports Commentator", "News Anchor", "Wise Elder",
    "Comedic Sidekick", "Epic Trailer Voice", "Intimate Confessional", "Child-like Wonder"
  ].map((n, i) => ({ code: "NV" + (i + 1), name: n }));

  const LANGUAGES = [
    "English", "Spanish", "French", "German", "Portuguese",
    "Japanese", "Korean", "Mandarin", "Hindi", "Arabic"
  ];

  const EXPORT_QUALITY = [
    "4K / 30fps", "4K / 60fps", "8K / 30fps", "8K / 60fps"
  ].map((n, i) => ({ code: "EQ" + (i + 1), name: n }));

  const ASPECT_RATIOS = [
    { code: "AR1", name: "16:9", desc: "Widescreen — YouTube, TV" },
    { code: "AR2", name: "9:16", desc: "Vertical — TikTok, Reels, Shorts" },
    { code: "AR3", name: "1:1", desc: "Square — feed post" },
    { code: "AR4", name: "4:5", desc: "Portrait — feed post" },
    { code: "AR5", name: "2.39:1", desc: "Cinemascope — cinematic" }
  ];

  const PLATFORMS = [
    { code: "PL1", name: "YouTube", aspect: "AR1" },
    { code: "PL2", name: "TikTok", aspect: "AR2" },
    { code: "PL3", name: "Instagram Reels", aspect: "AR2" },
    { code: "PL4", name: "Instagram Feed", aspect: "AR4" },
    { code: "PL5", name: "Instagram Story", aspect: "AR2" },
    { code: "PL6", name: "Facebook", aspect: "AR1" },
    { code: "PL7", name: "X / Twitter", aspect: "AR1" },
    { code: "PL8", name: "LinkedIn", aspect: "AR1" },
    { code: "PL9", name: "Snapchat", aspect: "AR2" },
    { code: "PL10", name: "Pinterest", aspect: "AR4" }
  ];

  const CONTINUITY_CHECKS = [
    "Face Match Lock", "Outfit / Wardrobe Lock", "Hair Consistency", "Prop Continuity",
    "Height / Build Consistency", "Voice Consistency", "Scene Lighting Match",
    "Time-of-Day Continuity", "Location Geometry Lock", "Spatial Position Matrix",
    "Eye Color Lock", "Age Consistency", "Accessory Lock",
    "Full-Body Turnaround Reference", "Multi-Character Group Composition Lock"
  ].map((n, i) => ({ code: "CB" + (i + 1), name: n }));

  const COUNT_OPTIONS = Array.from({ length: 10 }, (_, i) => ({ code: "X" + (i + 1), name: String(i + 1) }));

  const WATERMARK_SPEC = {
    position: "bottom-right",
    widthPercent: 10,
    opacity: 0.8,
    style: "gold logo, drop shadow",
    locked: true
  };

  const NEGATIVE_PROMPT_BASE = [
    "extra limbs", "distorted hands", "warped face", "text artifacts",
    "watermark (other than the locked brand mark)", "low resolution", "compression artifacts",
    "inconsistent character design", "duplicate frames", "mutated anatomy"
  ];

  // ---- V5.0 additions ---------------------------------------------------

  // Expanded video negative-prompt package, organized by category so the
  // engine can apply the style-conditional entries only when relevant.
  const NEGATIVE_PROMPT_VIDEO = {
    quality: [
      "low resolution", "blurry", "pixelated", "jagged edges", "low quality",
      "digital noise", "artifacting", "compression artifacts", "oversaturated",
      "watermark", "signature", "logo overlay", "copyright text", "subtitles"
    ],
    motionPhysics: [
      "static", "frozen", "no motion", "jittery movement", "erratic pan",
      "jerky motion", "linear motion", "unnatural warp-speed ramp",
      "morphing objects", "melting structures", "floating objects"
    ],
    humanCharacter: [
      "plastic skin", "glossy artificial skin", "generic AI face", "uncanny valley",
      "deformed hands", "warped fingers", "extra limbs", "asymmetric eyes",
      "morphing faces", "changing facial features", "extra heads"
    ],
    styleConditional: {
      photorealism: ["cartoon", "illustration", "anime", "3D render", "painting"],
      singleTake: ["montage", "cutaways", "unprompted cuts", "multi-shot sequence"]
    }
  };

  const SHOT_CONTINUITY = [
    { code: "SC1", name: "Single Continuous Take", desc: "One unbroken shot — no cutaways or montage." },
    { code: "SC2", name: "Multi-Shot / Montage", desc: "Normal editing with cuts between shots." }
  ];

  const TRANSITIONS = [
    { code: "TR1", name: "Whip Pan", desc: "Fast motion-blurred pan; cut on peak movement speed.", bestFor: "Action / energy" },
    { code: "TR2", name: "J-Cut / L-Cut", desc: "Next clip's audio starts before or after the video cut.", bestFor: "Dialogue / narrative pacing" },
    { code: "TR3", name: "Object Masking", desc: "Hide the cut behind a passing object — hand, pole, wall.", bestFor: "Seamless time-skips" },
    { code: "TR4", name: "Light Leaks & Burns", desc: "Warm stylized flash or color overlay across the cut.", bestFor: "Time or location changes" }
  ];

  // Locked per the Universal Asset Quality Mandate — not user-editable in
  // the wizard, always applied to every export.
  const QUALITY_LOCK = {
    jpg: "Quality 100 / lossless",
    png: "24/32-bit, lossless compression",
    resolution: "UHD / 4K+ minimum on every render"
  };

  const CHARACTER_ARCHETYPES = [
    { code: "AR-F", name: "Fantasy", genre: "Fantasy" },
    { code: "AR-SF", name: "Sci-Fi", genre: "Sci-Fi" },
    { code: "AR-H", name: "Horror", genre: "Horror" },
    { code: "AR-MT", name: "Mystery / Thriller", genre: "Thriller" },
    { code: "AR-R", name: "Romance", genre: "Romance" },
    { code: "AR-C", name: "Comedy", genre: "Comedy" }
  ];

  // Shown automatically after an archetype is picked (Universal Follow-Up Protocol).
  const ARCHETYPE_FOLLOWUP = [
    "Which of these genre archetypes fits your story idea best?",
    "What is the main conflict they are facing?",
    "I can draft a character dialogue scene for you."
  ];

  // Shown after any "lock this in" confirmation (Confirmation Prompt Rule).
  const CONFIRMATION_FOLLOWUP = "Would you like to go back to the section where we left off?";

  const OUTFIT_TYPES = ["Dress", "Shirt", "Jacket"].map((n, i) => ({ code: "OT" + (i + 1), name: n }));

  const OUTFIT_COUNT = Array.from({ length: 7 }, (_, i) => ({ code: "OC" + (i + 1), name: String(i + 1) }));

  const STRUCTURAL_BEATS = ["Exposition", "Rising Action", "Climax", "Resolution"]
    .map((n, i) => ({ code: "SB" + (i + 1), name: n }));

  const BOSS_ARCHETYPES = [
    { code: "B1", name: "Apex Predator", desc: "Fast, aggressive, punishes hesitation." },
    { code: "B2", name: "Equal-Scale Duelist", desc: "Human-scale, parry/counter-focused skill check." },
    { code: "B3", name: "Industrial Titan", desc: "Large, arena-shaping, telegraphed heavy attacks." }
  ];

  const GAME_TYPES = [
    { code: "GT1", name: "Dark Fantasy Souls-lite", desc: "Deliberate combat, environmental storytelling, tough-but-fair encounters." }
  ];

  const GAME_MODULES = [
    { code: "G-EX3", name: "Interactive Dialogue & Quest Architecture", desc: "Branching dialogue and quest-state tracking." },
    { code: "G-EX4", name: "Advanced Combat & Boss Encounter Architecture", desc: "Boss archetypes, telegraphs, and phase design." },
    { code: "G-EX5", name: "Fully Automated Game Generator", desc: "One-pass generation pipeline at max asset quality." },
    { code: "G-EX6", name: "Dynamic Procedural Environment Generator", desc: "Room node layout and hazard spacing rules." }
  ];

  const TOOL_DIRECTORY = [
    {
      category: "Assistants / Reasoning",
      tools: [
        { name: "Claude Opus 5", desc: "Handles all prompt generation, script drafting, and creative writing (Prompt Engineering Mandate)." },
        { name: "GPT-5.6 Sol", desc: "General-purpose reasoning and chat assistant." },
        { name: "Gemini 3.1 Pro", desc: "General-purpose reasoning and chat assistant." },
        { name: "Grok 4.6", desc: "General-purpose reasoning and chat assistant." },
        { name: "Llama 4", desc: "Open-weight general-purpose assistant model." },
        { name: "DeepSeek V4 Pro", desc: "Reasoning-focused chat and coding assistant." }
      ]
    },
    {
      category: "Image / Vision",
      tools: [
        { name: "Midjourney v6", desc: "Inpainting, Pan, Zoom, and Style Tuner." },
        { name: "Black Forest Labs Flux.1", desc: "Open image model prioritizing typography and prompt adherence." },
        { name: "Seedream 5.0 Pro", desc: "Flagship image companion to the Seedance video pipeline." },
        { name: "Nano Banana Pro / 2 Lite", desc: "Character consistency and multi-reference blending." },
        { name: "Gemini 3.1 Flash (Lite / Image / Pro)", desc: "Fast multimodal image generation and editing." }
      ]
    },
    {
      category: "Audio & Music",
      tools: [
        { name: "ElevenLabs", desc: "Voice cloning, multilingual dubbing, sound effects." },
        { name: "Suno & Udio", desc: "Text-to-music with stem splitting and lyric inpainting." }
      ]
    },
    {
      category: "Video Generation",
      tools: [
        { name: "Runway Gen-4", desc: "Motion Brush, Camera Controls, Act-One performance transfer." },
        { name: "Luma AI (Dream Machine)", desc: "Realistic camera pans and asset physics." },
        { name: "Google Veo 3.1", desc: "Native synced audio, Ingredients to Video, Scene Extension." },
        { name: "ByteDance Seedance 2.5", desc: "30-second single takes, skeleton motion tracking." },
        { name: "Grok Imagine", desc: "Text-to-image/video/video-to-video in one pipeline with synced audio." }
      ]
    },
    {
      category: "3D Generation",
      tools: [
        { name: "Meshy AI", desc: "General-purpose 3D asset generation." },
        { name: "Tripo AI", desc: "Game-ready assets with auto-rigging." },
        { name: "Hyper3D Rodin", desc: "Ultra-high-polygon geometric detail." }
      ]
    },
    {
      category: "Search",
      tools: [
        { name: "Perplexity Pro Search", desc: "Multi-step reasoning that runs successive web searches and synthesizes reports." }
      ]
    }
  ];

  // Every prompt/script/creative-writing field in this app is written by
  // Claude when AI Mode is on — see Rule 5 (Claude Prompt Engineering
  // Mandate). Offline mode uses the deterministic templates below instead.
  const CLAUDE_PROMPT_MANDATE = true;

  const MODEL_CATEGORIES = [
    "Car", "Bike", "ATV", "Boat", "Yacht", "Plane", "Jet", "Mansion", "Landscape / ATC"
  ].map((n, i) => ({ code: "MC" + (i + 1), name: n }));

  const MODEL_STAGES = [
    { code: "MS1", name: "Wood Model Baseline", desc: "Precision-engineered wood-model form, correct proportions and structure." },
    { code: "MS2", name: "Multi-Pass Refinement", desc: "Surface detail, materials, and mechanical accuracy pass over the baseline." },
    { code: "MS3", name: "Photorealistic Masterpiece", desc: "Final flawless, photorealistic render at locked max quality." }
  ];

  const HOOK_STYLES = [
    { code: "H1", name: "Question Hook", desc: "Opens by asking the viewer a direct question." },
    { code: "H2", name: "Bold Statement", desc: "Opens with a confident, attention-grabbing claim." },
    { code: "H3", name: "Pattern Interrupt", desc: "Opens with something unexpected that breaks scroll momentum." },
    { code: "H4", name: "Relatable Problem", desc: "Opens by naming a problem the viewer recognizes in themselves." }
  ];

  const SHOT_VARIANT_COUNTS = [3, 4, 5].map((n) => ({ code: "SV" + n, name: String(n) }));

  // Typed shortcuts recognized by the app's command bar (Rule 4 / Command Reference).
  const QUICK_START_COMMANDS = [
    { command: "help", desc: "Opens the Help Menu with choices, suggestions, and examples." },
    { command: "qs", desc: "Jumps back to the Quick-Start studio menu." },
    { command: "g+", desc: "Regenerates output for the current step." },
    { command: "execute", desc: "Runs Full Auto Mode for the current studio." }
  ];

  // Bump this on every release. Both the desktop updater's version compare
  // and the mobile update-checker read this same constant.
  const APP_VERSION = "6.0.0";

  // Where the mobile build checks for a newer release. Point this at a raw
  // GitHub URL for a small JSON file in your release repo, e.g.:
  // https://raw.githubusercontent.com/<owner>/<repo>/main/version.json
  // Leave the placeholder in and the check just fails silently (offline
  // mode keeps working exactly as before).
  const UPDATE_MANIFEST_URL = "https://raw.githubusercontent.com/YOUR_GITHUB_USERNAME/YOUR_REPO_NAME/main/version.json";

  const UPDATE_LOG = [
    { version: "V4.0", notes: "Initial offline cinematic wizard — creator role through export, camera/lighting/continuity, negative-prompt engine, watermark lock." },
    { version: "V5.0", notes: "Added multi-studio root menu; AI Clothes Changer, Theatrical Writing, Game Generator, Reference Library; expanded video negatives, transitions, archetype follow-up protocol, quality lock." },
    { version: "V6.0", notes: "Added Model Design Studio, AI Avatars & Video Workflow, Shorts Studio; Scene & Shot Prompt Builder (alternate shot variants); command bar (help / qs / g+ / execute); Meta AI guidance + 3 suggestions after every generate; refreshed tool directory; update log." }
  ];

  const UE_TOOLSET = [
    { name: "Nanite & Lumen", desc: "Real-time global illumination at peak hardware raytracing efficiency." },
    { name: "MegaLights", desc: "Hundreds of dynamic, shadow-casting area lights with soft shadows." },
    { name: "Modular Control Rig & Deformers", desc: "Skeletal rigging and contact deformation for bipeds/quadrupeds." },
    { name: "MetaHuman Animator", desc: "Offline audio-driven facial animation and gesture inference." },
    { name: "Mutable Character Customization", desc: "Runtime skeletal mesh and material/texture layering." },
    { name: "Movie Render Graph & Path Tracer", desc: "Production path tracing and render queue configuration." },
    { name: "PCG & Python Automation", desc: "Rule-based environment scattering and editor scripting." }
  ];

  const HARDWARE_SPEC = [
    { name: "GPU", desc: "NVIDIA GeForce RTX 5090 (or RTX 5080 / 4090) for local generation headroom." },
    { name: "Inference backend", desc: "Llama.cpp for lightweight C++ model execution." },
    { name: "Local deployment", desc: "Managed via LM Studio or Ollama." },
    { name: "Acceleration stack", desc: "NVIDIA CUDA and TensorRT-LLM for tensor throughput and fine-tuning." }
  ];

  const DATA = {
    CREATOR_ROLES, LEVELS, ENTRY_MODES, GENRES, TYPES, WORKFLOWS,
    CHARACTER_STYLES, PLOT_TWISTS, VISUAL_STYLES, VFX_PARTICLES,
    CAMERA_MOVES, VELOCITIES, CLOSE_UPS, LIGHTING, SOUND_MUSIC,
    SPATIAL_AUDIO, SLOW_MOTION, EYE_SPARKLE, NATURAL_SOUNDS,
    PERSONALITIES, EMOTION_ENGINE, VOICE_TONES, NARRATOR_VOICES,
    LANGUAGES, EXPORT_QUALITY, ASPECT_RATIOS, PLATFORMS,
    CONTINUITY_CHECKS, COUNT_OPTIONS, WATERMARK_SPEC, NEGATIVE_PROMPT_BASE,
    NEGATIVE_PROMPT_VIDEO, TRANSITIONS, SHOT_CONTINUITY, QUALITY_LOCK, CHARACTER_ARCHETYPES,
    ARCHETYPE_FOLLOWUP, CONFIRMATION_FOLLOWUP, OUTFIT_TYPES, OUTFIT_COUNT,
    STRUCTURAL_BEATS, BOSS_ARCHETYPES, GAME_TYPES, GAME_MODULES,
    TOOL_DIRECTORY, UE_TOOLSET, HARDWARE_SPEC, CLAUDE_PROMPT_MANDATE,
    MODEL_CATEGORIES, MODEL_STAGES, HOOK_STYLES, SHOT_VARIANT_COUNTS,
    QUICK_START_COMMANDS, UPDATE_LOG, APP_VERSION, UPDATE_MANIFEST_URL
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = DATA;
  } else {
    root.KM_DATA = DATA;
  }
})(typeof window !== "undefined" ? window : globalThis);
