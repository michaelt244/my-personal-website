import type { Vec3 } from "@/lib/iso";

export type Tone = "plain" | "signal" | "alert";

export type BlockSpec = {
  id: string;
  at: [x: number, y: number];
  size: [w: number, d: number, h: number];
  label?: string;
  sub?: string;
  tone?: Tone;
  /** Where the label stands: above the block (default) or beside it, for blocks near the front. */
  labelAt?: "top" | "left" | "right";
  /**
   * For crowded rows: a ground point in open space where the label sits instead,
   * on one line, joined to the block by a thin leader line.
   */
  labelOut?: [x: number, y: number];
};

export type FlowSpec = {
  path: Vec3[];
  count: number;
  /** World units per second. */
  speed: number;
  tone: Exclude<Tone, "plain"> | "ink";
};

export type StepCode = {
  repo: "penguin" | "sightline" | "catch" | "dart_concurrency";
  sha: string;
  path: string;
  lines: [start: number, end: number];
  text: string;
};

export type StepSpec = {
  title: string;
  body: string;
  /** Block ids lit up during this step. */
  focus: string[];
  /** Road index (or indices, into scene.roads) carrying active traffic during this step. */
  road?: number | number[];
  /** Short on-scene callout naming what happens at the active block. */
  callout: string;
  /** Highlight tone for active blocks & step traffic; defaults to "signal" (teal). */
  tone?: Exclude<Tone, "plain">;
  code?: StepCode;
};

/** A platform that hosts several blocks (Railway, Supabase): a tinted pad with a name at its back corner. */
export type ZoneSpec = {
  id: string;
  at: [x: number, y: number];
  size: [w: number, d: number];
  label: string;
  sub?: string;
  /** Where the name sits: outside the left corner (default) or under the front corner. */
  labelAt?: "left" | "front";
};

export type Scene = {
  /** Ground plate in world units. */
  size: [w: number, d: number];
  zones?: ZoneSpec[];
  blocks: BlockSpec[];
  roads: Vec3[][];
  flows: FlowSpec[];
  /** What the animation shows, in one sentence (alt text and reduced-motion caption). */
  summary: string;
  readouts: { value: string; label: string }[];
  steps: StepSpec[];
};

type V2 = [number, number];

/** The roads a step lights up, as a list. */
export const stepRoads = (step: StepSpec): number[] =>
  step.road === undefined ? [] : Array.isArray(step.road) ? step.road : [step.road];

/** Offset an axis-aligned polyline sideways (to the left of travel) by o. */
export function offsetPath(path: V2[], o: number): Vec3[] {
  const normal = (a: V2, b: V2): V2 => {
    const dx = Math.sign(b[0] - a[0]);
    const dy = Math.sign(b[1] - a[1]);
    return [-dy, dx];
  };
  return path.map((v, i) => {
    const prev = i > 0 ? normal(path[i - 1], v) : null;
    const next = i < path.length - 1 ? normal(v, path[i + 1]) : null;
    const a = prev ?? next!;
    const b = next ?? prev!;
    const same = a[0] === b[0] && a[1] === b[1];
    const nx = same ? a[0] : a[0] + b[0];
    const ny = same ? a[1] : a[1] + b[1];
    return [v[0] + nx * o, v[1] + ny * o, 0];
  });
}

/** Out along one lane, back along the other. */
export function roundTrip(path: V2[], o = 0.16): Vec3[] {
  return [...offsetPath(path, o), ...offsetPath([...path].reverse(), o)];
}

const w = (path: V2[]): Vec3[] => path.map(([x, y]) => [x, y, 0]);

/*
 * Wave: the whole stack, from the store listing to the database. Drawn from the
 * private repo's structure and design docs (no code is quoted); the numbers are
 * from Michael's resume.
 */
const wave: Scene = {
  size: [14.6, 12],
  zones: [
    { id: "railway", at: [3.4, 3.2], size: [4.6, 5.0], label: "Railway", sub: "Docker containers" },
    { id: "supabase", at: [9.3, 6.2], size: [5.0, 4.6], label: "Supabase", sub: "Postgres · Auth · Storage", labelAt: "front" },
  ],
  blocks: [
    { id: "stores", at: [0.5, 0.6], size: [1.3, 1.3, 0.7], label: "App Store · Play", sub: "EAS builds" },
    { id: "app", at: [0.5, 6.6], size: [1.3, 1.3, 0.5], label: "Wave app", sub: "React Native · Expo" },
    { id: "api", at: [4.0, 6.0], size: [1.7, 1.7, 1.2], label: "API", sub: "FastAPI" },
    { id: "worker", at: [6.2, 3.8], size: [1.3, 1.3, 0.8], label: "Media worker", sub: "WebP renditions" },
    { id: "redis", at: [9.6, 1.0], size: [1.5, 1.3, 0.8], label: "Redis", sub: "Upstash · cache + queue", tone: "signal" },
    { id: "pg", at: [9.8, 8.4], size: [1.7, 1.7, 1.5], label: "Postgres", sub: "indexed · cursor pages" },
    { id: "storage", at: [12.6, 6.8], size: [1.4, 1.4, 0.9], label: "Storage", sub: "photos", labelAt: "right" },
    { id: "affinity", at: [11.4, 10.9], size: [1.1, 1.1, 0.6], label: "For You model", sub: "retrained weekly", labelAt: "left" },
  ],
  roads: [
    w([[1.15, 7.25], [4.85, 7.25], [4.85, 6.85]]), // 0 app → API
    w([[1.15, 1.25], [1.15, 7.25]]), // 1 stores → app
    w([[4.85, 6.85], [4.85, 1.65], [10.35, 1.65]]), // 2 API → Redis
    w([[4.85, 6.85], [4.85, 9.25], [10.65, 9.25]]), // 3 API → Postgres
    w([[4.85, 6.85], [13.3, 6.85], [13.3, 7.5]]), // 4 API → Storage
    w([[6.85, 4.45], [9.0, 4.45], [9.0, 1.65], [10.35, 1.65]]), // 5 worker ↔ Redis queue
    w([[6.85, 4.45], [13.3, 4.45], [13.3, 7.5]]), // 6 worker → Storage
    w([[11.95, 11.45], [11.95, 9.25], [10.65, 9.25]]), // 7 affinity job → Postgres
  ],
  flows: [
    { path: roundTrip([[1.15, 7.25], [4.85, 7.25], [4.85, 6.85], [4.85, 1.65], [10.35, 1.65]]), count: 6, speed: 1.8, tone: "signal" },
    { path: roundTrip([[4.85, 6.85], [4.85, 9.25], [10.65, 9.25]]), count: 2, speed: 1.2, tone: "ink" },
    { path: roundTrip([[6.85, 4.45], [13.3, 4.45], [13.3, 7.5]]), count: 1, speed: 1, tone: "ink" },
  ],
  summary:
    "The Wave app, shipped to the App Store and Google Play, calls a FastAPI server running in Docker on Railway. Feed reads hit Redis first and fall back to Supabase Postgres; photos go to Supabase Storage and a media worker makes smaller copies from a Redis job queue; a model retrained every week ranks the For You feed.",
  readouts: [
    { value: "400 → 60 ms", label: "feed latency" },
    { value: "10K", label: "requests / day" },
  ],
  steps: [
    {
      title: "One codebase, two stores",
      body: "The app is React Native on Expo. EAS builds it for iOS and Android, and the same code ships to the App Store and Google Play. Sign-in is Apple or Google.",
      focus: ["stores", "app"],
      road: 1,
      callout: "iOS + Android",
    },
    {
      title: "Requests hit FastAPI on Railway",
      body: "120 daily users send 10K requests a day to a FastAPI server. It runs from one Dockerfile: locally with Docker Compose and a health check, and on Railway in production.",
      focus: ["app", "api", "railway"],
      road: 0,
      callout: "10K requests / day",
    },
    {
      title: "Feed reads check Redis first",
      body: "Feed pages and friend lists are cached in Redis under versioned keys. A new post bumps the version, so old pages simply stop being read instead of being hunted down and deleted.",
      focus: ["api", "redis"],
      road: 2,
      callout: "Cache hit path",
    },
    {
      title: "Misses go to Supabase Postgres",
      body: "Uncached reads fall through to Postgres on Supabase. Partial indexes and cursor pagination (seek by time and id, not offset) keep them fast: feed latency fell from 400 ms to 60 ms.",
      focus: ["api", "pg", "supabase"],
      road: 3,
      callout: "400 → 60 ms",
    },
    {
      title: "Uploads: save now, process later",
      body: "The API saves each upload to Supabase Storage and puts a job on a Redis queue, so posting stays quick. A separate media worker does the slow part, like making 320, 800 and 1600 px WebP copies of photos, and the app loads the smallest one that fits the screen.",
      focus: ["api", "redis", "worker", "storage"],
      road: [4, 5, 6],
      callout: "3 WebP sizes",
    },
    {
      title: "For You: a model retrained every week",
      body: "The For You feed ranks posts by each person's likes, friends and joined waves, using a gradient-boosted model retrained every week. Against a plain newest-first feed, its recommendation match rate was 83% higher.",
      focus: ["affinity", "pg", "api"],
      road: [7, 3],
      callout: "+83% match rate",
    },
    {
      title: "Rebuilt off Firebase",
      body: "Wave started as a Firebase MVP. Users, posts and photos moved to Supabase through scripted export, transform, import and verify stages, with Supabase Auth replacing Firebase Auth.",
      focus: ["pg", "storage", "supabase"],
      road: 3,
      callout: "Firebase → Supabase",
    },
  ],
};

type PenguinWorker = {
  id: string;
  y: number;
  h: number;
  label: string;
  sub: string;
  count: number;
  tone: Tone;
};

const penguinWorkers: PenguinWorker[] = [
  { id: "complex", y: 0.9, h: 1.6, label: "Complex", sub: "Qwen 14B", count: 1, tone: "plain" },
  { id: "cleanup", y: 2.6, h: 1.25, label: "Cleanup", sub: "Gemma 9B", count: 1, tone: "plain" },
  { id: "transcribe", y: 4.3, h: 1.05, label: "Transcribe", sub: "Mistral 7B", count: 1, tone: "plain" },
  { id: "design", y: 6.0, h: 0.95, label: "Design", sub: "Qwen 7B", count: 1, tone: "plain" },
  { id: "casual", y: 7.7, h: 0.55, label: "Casual", sub: "Qwen 1.5B · 65%", count: 7, tone: "signal" },
];

const penguin: Scene = {
  size: [13, 9.2],
  blocks: [
    { id: "chat", at: [0.3, 3.9], size: [1.3, 1.3, 0.5], label: "Group chat", sub: "@mention", labelAt: "left" },
    { id: "relay", at: [3.1, 3.8], size: [1.5, 1.5, 0.9], label: "Mac relay", sub: "BlueBubbles" },
    { id: "router", at: [6.0, 3.7], size: [1.7, 1.7, 1.3], label: "Router", sub: "regex → 1.5B" },
    ...penguinWorkers.map((worker): BlockSpec => ({
      id: worker.id,
      at: [9.4, worker.y - 0.55],
      size: [1.3, 1.1, worker.h],
      label: worker.label,
      sub: worker.sub,
      tone: worker.tone,
      labelOut: [11.5, worker.y],
    })),
  ],
  roads: [
    w([[0.95, 4.55], [3.85, 4.55]]),
    w([[3.85, 4.55], [6.85, 4.55]]),
    ...penguinWorkers.map((worker) => w([[6.85, 4.55], [8.2, 4.55], [8.2, worker.y], [10.05, worker.y]])),
  ],
  flows: penguinWorkers.map((worker) => ({
    path: roundTrip(
      ([[0.95, 4.55], [3.85, 4.55], [6.85, 4.55], [8.2, 4.55], [8.2, worker.y], [10.05, worker.y]] as V2[]).filter(
        (p, k, arr) => k === 0 || p[0] !== arr[k - 1][0] || p[1] !== arr[k - 1][1],
      ),
    ),
    count: worker.count,
    speed: 1.6,
    tone: worker.tone === "signal" ? "signal" : "ink",
  })),
  summary:
    "An @mention in iMessage travels through a Mac BlueBubbles relay to a 5-intent router, which sends 65% of queries to the sub-2B casual model and escalates only when needed.",
  readouts: [
    { value: "65%", label: "of queries on sub-2B model" },
    { value: "5", label: "intent-routed models" },
  ],
  steps: [
    {
      title: "iMessage @mention enters via Mac relay",
      body: "An @penguin message in an iMessage group chat hits BlueBubbles on a Mac and forwards over a Cloudflare tunnel to FastAPI.",
      focus: ["chat", "relay"],
      road: 0,
      callout: "@penguin webhook",
      code: {
        repo: "penguin",
        sha: "7d690fa",
        path: "backend/penguin.py",
        lines: [271, 278],
        text: [
          'if "@penguin" not in text.lower():',
          '    print("[penguin] skip: no @penguin mention")',
          '    return {"ok": True}',
          "",
          "clean = text.strip()",
          'for prefix in ("@penguin", "@Penguin"):',
          '    clean = clean.replace(prefix, "")',
          "clean = clean.strip()",
        ].join("\n"),
      },
    },
    {
      title: "Keyword rules match obvious intents first",
      body: "Zero-latency regex checks match casual, cleanup, transcribe, and design requests before calling any classifier model.",
      focus: ["relay", "router"],
      road: 1,
      callout: "Regex pre-filter",
      code: {
        repo: "penguin",
        sha: "7d690fa",
        path: "backend/router.py",
        lines: [122, 131],
        text: [
          "def _keyword_intent(message: str) -> Intent | None:",
          "    if _CASUAL_RE.match(message):",
          '        return "casual"',
          "    if _CLEANUP_RE.search(message):",
          '        return "cleanup"',
          "    if _TRANSCRIBE_RE.search(message):",
          '        return "transcribe"',
          "    if _DESIGN_RE.search(message):",
          '        return "design"',
          "    return None",
        ].join("\n"),
      },
    },
    {
      title: "Qwen 1.5B classifies everything else",
      body: "If no regex matches, a lightweight Qwen2.5-1.5B classifier outputs JSON naming one of the five intents.",
      focus: ["router"],
      road: 1,
      callout: "1.5B JSON classifier",
      code: {
        repo: "penguin",
        sha: "7d690fa",
        path: "backend/router.py",
        lines: [137, 153],
        text: [
          "resp = await client.post(",
          "    HF_BASE,",
          "    headers=HF_HEADERS,",
          "    json={",
          "        \"model\": CLASSIFIER.model_id,",
          "        \"messages\": [",
          "            {\"role\": \"system\", \"content\": _CLASSIFIER_SYSTEM},",
          "            {\"role\": \"user\", \"content\": message},",
          "        ],",
          "        \"max_tokens\": CLASSIFIER.max_tokens,",
          "    },",
          ")",
          "data = resp.json()",
          "raw = data[\"choices\"][0][\"message\"][\"content\"].strip()",
          "parsed = json.loads(raw)",
          "intent = parsed.get(\"intent\", \"complex\")",
          "return intent if intent in _INTENT_MAP else \"complex\"",
        ].join("\n"),
      },
    },
    {
      title: "Each intent maps to its own model",
      body: "Casual runs on Qwen 1.5B (the only sub-2B path), design on Qwen 7B, transcribe on Mistral 7B, cleanup on Gemma 9B, and complex on Qwen 14B.",
      focus: ["router", "casual", "design", "transcribe", "cleanup", "complex"],
      road: 6,
      callout: "65% stay on Qwen 1.5B",
      code: {
        repo: "penguin",
        sha: "7d690fa",
        path: "backend/router.py",
        lines: [64, 70],
        text: [
          "_INTENT_MAP: dict[Intent, ModelConfig] = {",
          '    "casual": WORKER_CASUAL,',
          '    "design": WORKER_DESIGN,',
          '    "transcribe": WORKER_TRANSCRIBE,',
          '    "cleanup": WORKER_CLEANUP,',
          '    "complex": WORKER_COMPLEX,',
          "}",
        ].join("\n"),
      },
    },
    {
      title: "Too-short answers escalate to 14B",
      body: "If a worker returns fewer than 5 completion tokens, the router automatically escalates the prompt and partial reply to Qwen 14B.",
      focus: ["casual", "complex"],
      road: 2,
      callout: "Fallback -> Qwen 14B",
      code: {
        repo: "penguin",
        sha: "7d690fa",
        path: "backend/router.py",
        lines: [181, 188],
        text: [
          "# Fallback: escalate to complex if response too short",
          "if completion_tokens < FALLBACK_TOKEN_THRESHOLD and worker != WORKER_COMPLEX:",
          "    augmented = f\"{message}\\n\\n[partial answer: {response}]\"",
          "    response, completion_tokens = await _call_model(",
          "        WORKER_COMPLEX, _SYSTEM_PROMPTS[\"complex\"], augmented, context",
          "    )",
          "    worker = WORKER_COMPLEX",
          "    intent = \"complex\"",
        ].join("\n"),
      },
    },
  ],
};

const sightline: Scene = {
  size: [13, 8.6],
  blocks: [
    { id: "camera", at: [0.3, 3.6], size: [1.2, 1.2, 0.5], label: "Glasses", sub: "Meta Ray-Ban · ~3s", labelAt: "left" },
    { id: "vision", at: [2.9, 3.4], size: [1.7, 1.7, 1.4], label: "Vision model", sub: "LLaVA · Gemini Flash" },
    { id: "filter", at: [5.9, 3.5], size: [1.4, 1.4, 0.9], label: "Dedupe", sub: ">70% overlap" },
    { id: "skipped", at: [6.0, 0.4], size: [1.2, 1.0, 0.35], label: "Skipped", sub: "repeat speech" },
    { id: "queue", at: [8.8, 3.5], size: [1.8, 1.4, 0.7], label: "Priority queue", sub: "async TTS", labelAt: "right" },
    { id: "speech", at: [9.1, 6.7], size: [1.3, 1.3, 0.65], label: "Speech", sub: "< 2 s to wearer", tone: "signal", labelAt: "left" },
  ],
  roads: [
    w([[0.9, 4.2], [3.75, 4.2]]),
    w([[3.75, 4.2], [6.6, 4.2]]),
    w([[6.6, 4.2], [6.6, 0.9]]),
    w([[6.6, 4.2], [9.7, 4.2], [9.7, 7.35]]),
    w([[6.6, 4.2], [7.9, 4.2], [7.9, 5.8], [9.7, 5.8], [9.7, 7.35]]),
  ],
  flows: [
    { path: w([[0.9, 4.2], [9.7, 4.2], [9.7, 7.35]]), count: 3, speed: 1.5, tone: "signal" },
    { path: w([[0.9, 4.2], [6.6, 4.2], [6.6, 0.9]]), count: 2, speed: 1.4, tone: "ink" },
    { path: w([[6.6, 4.2], [7.9, 4.2], [7.9, 5.8], [9.7, 5.8], [9.7, 7.35]]), count: 1, speed: 2.8, tone: "alert" },
  ],
  summary:
    "Frames from the glasses pass a black-frame check into the vision model; repeated descriptions (>70% word overlap) are skipped afterward, while hazard alerts jump the speech queue.",
  readouts: [
    { value: "< 2 s", label: "frame to speech" },
    { value: "60%", label: "fewer vision calls" },
  ],
  steps: [
    {
      title: "Frames arrive ~3 s; black frames drop early",
      body: "The browser relays a JPEG frame from the call every ~3 seconds, and the server drops dark or corrupt frames before inference.",
      focus: ["camera"],
      road: 0,
      callout: "Drops dark/corrupt frames",
      code: {
        repo: "sightline",
        sha: "429387b",
        path: "app/vision/vision.py",
        lines: [39, 48],
        text: [
          "def is_black_frame(b64: str) -> bool:",
          '    """Return True if the frame is too dark to be useful (mean brightness < 15)."""',
          "    try:",
          '        img = Image.open(io.BytesIO(base64.b64decode(b64))).convert("L")',
          "        pixels = list(img.getdata())",
          "        if not pixels:",
          "            return True",
          "        return (sum(pixels) / len(pixels)) < 15",
          "    except Exception:",
          "        return True  # treat corrupt frames as skip",
        ].join("\n"),
      },
    },
    {
      title: "LLaVA describes the scene; Gemini backs it up",
      body: "Primary inference runs on LLaVA on AMD; if that fails, VisionService switches to Gemini 2.5 Flash for three cycles.",
      focus: ["camera", "vision"],
      road: 0,
      callout: "LLaVA -> Gemini fallback",
      code: {
        repo: "sightline",
        sha: "429387b",
        path: "app/services/vision_service.py",
        lines: [47, 62],
        text: [
          "if not use_gemini:",
          "    try:",
          "        description = self.amd_engine.describe(frame_b64, prompt)",
          "        used_engine = self.amd_engine.name",
          "    except Exception:",
          '        logger.warning("AMD failed, falling back to Gemini", extra={"event": "amd_fallback"})',
          "        fallback_remaining = 3",
          "        use_gemini = True",
          "",
          "if use_gemini:",
          "    if not self.gemini_engine:",
          '        raise RuntimeError("Gemini engine unavailable: GEMINI_API_KEY not set")',
          "    if fallback_remaining > 0:",
          "        fallback_remaining -= 1",
          "    description = self.gemini_engine.describe(frame_b64, prompt)",
          "    used_engine = self.gemini_engine.name",
        ].join("\n"),
      },
    },
    {
      title: "Repeat descriptions aren't spoken again",
      body: "After the model answers, descriptions sharing >70% word overlap with the previous readout are skipped unless 3 skips have elapsed.",
      focus: ["vision", "filter", "skipped"],
      road: 2,
      callout: ">70% overlap -> skipped",
      code: {
        repo: "sightline",
        sha: "429387b",
        path: "app/main.py",
        lines: [112, 119],
        text: [
          'force_speak = state["consecutive_skips"] >= 3',
          'if vision_service.is_similar(state["last_description"], description) and not force_speak:',
          '    state["consecutive_skips"] += 1',
          "    logger.info(",
          '        "Frame skipped as similar",',
          '        extra={"event": "vision_similar_skip", "context": {"engine": used_engine, "latency_ms": latency_ms}},',
          "    )",
          "    return",
        ].join("\n"),
      },
    },
    {
      title: "Hazard words jump the speech queue",
      body: "Matches on HAZARD_WORDS (car, stairs, edge, obstacle…) bypass the 2s debounce, interrupt active audio, and clear the queue.",
      focus: ["filter", "queue"],
      road: 4,
      tone: "alert",
      callout: "Priority hazard fast lane",
      code: {
        repo: "sightline",
        sha: "429387b",
        path: "app/main.py",
        lines: [149, 161],
        text: [
          "is_hazard = any(w in description.lower() for w in HAZARD_WORDS)",
          "now = time.time()",
          "last_spoken_at = tts_service.last_spoken_at if tts_service else 0.0",
          "if not is_hazard and not force_speak and (now - last_spoken_at < SPEECH_DEBOUNCE_SECS):",
          "    logger.info(",
          '        "Voice debounced",',
          '        extra={"event": "voice_debounced", "context": {"seconds_since_last": round(now - last_spoken_at, 2)}},',
          "    )",
          "    return",
          "",
          'logger.info("Queued speech output", extra={"event": "voice_enqueue", "context": {"priority": is_hazard}})',
          "if tts_service:",
          "    tts_service.enqueue(description, priority=is_hazard)",
        ].join("\n"),
      },
    },
    {
      title: "Speech reaches the wearer in under 2 s",
      body: "The TTS worker plays queued descriptions immediately via ElevenLabs or macOS speech, interrupting stale output when priority is true.",
      focus: ["queue", "speech"],
      road: 3,
      callout: "< 2 s frame to speech",
      code: {
        repo: "sightline",
        sha: "429387b",
        path: "app/services/tts_service.py",
        lines: [64, 68],
        text: [
          "def enqueue(self, text: str, priority: bool = False) -> None:",
          "    if priority:",
          "        self._engine.interrupt()",
          "        self._drain_queue()",
          "    self._queue.put(text)",
        ].join("\n"),
      },
    },
  ],
};

const catchScene: Scene = {
  size: [12, 8],
  blocks: [
    { id: "camera", at: [0.3, 3], size: [1.2, 1.2, 0.5], label: "Camera", sub: "30+ FPS" },
    { id: "pose", at: [3, 2.8], size: [1.8, 1.6, 1.2], label: "Pose model", sub: "YOLOv8 · TensorRT" },
    { id: "s1", at: [6.2, 3], size: [0.6, 1.2, 0.4], label: "3-stage check", sub: "state machine", labelAt: "left" },
    { id: "s2", at: [6.9, 3], size: [0.6, 1.2, 0.6] },
    { id: "s3", at: [7.6, 3], size: [0.6, 1.2, 0.8], tone: "alert" },
    { id: "aws", at: [9.6, 2.8], size: [1.6, 1.6, 1.2], label: "AWS", sub: "alert pipeline" },
    { id: "call", at: [9.8, 6.3], size: [1.2, 1.2, 0.7], label: "Voice call", sub: "Twilio", tone: "signal", labelAt: "left" },
    { id: "report", at: [9.8, 0], size: [1.2, 1, 0.5], label: "Report", sub: "Gemini Flash", tone: "signal" },
  ],
  roads: [
    w([[0.9, 3.6], [7.9, 3.6]]),
    w([[7.9, 3.6], [10.4, 3.6]]),
    w([[10.4, 0.5], [10.4, 6.9]]),
  ],
  flows: [
    { path: w([[0.9, 3.6], [7.9, 3.6]]), count: 8, speed: 2.6, tone: "signal" },
    { path: w([[7.9, 3.6], [10.4, 3.6], [10.4, 6.9]]), count: 1, speed: 1.4, tone: "alert" },
    { path: w([[7.9, 3.6], [10.4, 3.6], [10.4, 0.5]]), count: 1, speed: 1.4, tone: "alert" },
  ],
  summary:
    "Camera frames stream through a pose model and a three-stage check; a confirmed fall sends an alert through AWS to a voice call and a written report.",
  readouts: [
    { value: "30+", label: "frames / second" },
    { value: "< 2 s", label: "fall to alert" },
  ],
  steps: [
    {
      title: "YOLOv8n-pose + ByteTrack track 17 keypoints",
      body: "Every frame runs through YOLOv8n-pose with ByteTrack persistence at 30+ FPS, extracting 17 COCO body keypoints per tracked person.",
      focus: ["camera", "pose"],
      road: 0,
      callout: "30+ FPS · 17 keypoints",
      code: {
        repo: "catch",
        sha: "1b4b9da",
        path: "AWS-INRIX-Hack-Pack-2025/backend/simple_backend.py",
        lines: [440, 448],
        text: [
          "# Run YOLO pose detection with tracking",
          "if self.use_tracking:",
          "    results = self.model.track(",
          "        source=frame,",
          "        persist=True,  # keep IDs across frames",
          "        imgsz=self.imgsz,",
          "        verbose=False,",
          "        tracker=self.tracker_cfg,",
          "    )",
        ].join("\n"),
      },
    },
    {
      title: "3-stage state machine confirms fall posture",
      body: "Tracks transitions from fast downward descent (v_norm > 0.8) to horizontal torso (>70°) to sustained stillness.",
      focus: ["s1", "s2", "s3"],
      road: 0,
      callout: "descent -> horizontal -> still",
      code: {
        repo: "catch",
        sha: "1b4b9da",
        path: "AWS-INRIX-Hack-Pack-2025/backend/simple_backend.py",
        lines: [131, 152],
        text: [
          "if st[\"stage\"] == \"none\" and v_norm > 0.8:  # Fast descent detected",
          "    st[\"stage\"] = \"descending\"",
          "    st[\"t0\"] = self.frame_count",
          "elif st[\"stage\"] == \"descending\":",
          "    if torso_angle > 70:  # Horizontal-ish",
          "        st[\"k\"] += 1",
          "        if (",
          "            self.frame_count - st[\"t0\"] <= self.fall_duration_frames",
          "            and st[\"k\"] >= 2",
          "        ):",
          "            st[\"stage\"] = \"horizontal\"",
          "    else:",
          "        # Timeout - reset if too long",
          "        if self.frame_count - st[\"t0\"] > self.fall_duration_frames:",
          "            st[\"stage\"] = \"none\"",
          "            st[\"k\"] = 0",
          "elif st[\"stage\"] == \"horizontal\":",
          "    # Wait for stillness measured via velocity < threshold",
          "    st[\"m\"] += 1",
          "    if st[\"m\"] >= self.still_frames_needed:",
          "        return 2.5  # Strong pattern detected",
          "return 0.0",
        ].join("\n"),
      },
    },
    {
      title: "Severity score 1–10 filters false positives",
      body: "Combines velocity, torso angle, floor proximity, and pattern score while penalizing sit/stand and bending motions.",
      focus: ["s2", "s3"],
      callout: "Suppresses sitting & leaning",
      code: {
        repo: "catch",
        sha: "1b4b9da",
        path: "AWS-INRIX-Hack-Pack-2025/backend/simple_backend.py",
        lines: [181, 193],
        text: [
          "# False positive suppression rules",
          "# Sit/stand transitions: large knee bend but torso stays < 45 degrees",
          "if torso_angle < 45 and v_norm > 0.6:",
          "    severity -= 1.0  # Likely sitting/standing",
          "",
          "# Tying shoes/leaning: torso > 60 degrees but hip doesn't drop much",
          "if torso_angle > 60 and v_norm < 0.3:",
          "    severity -= 0.5  # Likely bending/leaning",
          "",
          "# Ensure severity is within bounds",
          "severity = max(1.0, min(10.0, severity))",
          "",
          "return severity",
        ].join("\n"),
      },
    },
    {
      title: "AWS logs event & launches Gemini medical report",
      body: "A confirmed fall uploads the incident frame to S3, saves to DynamoDB, and dispatches Gemini Flash analysis (plus Twilio alerts in the AWS flow) in <2 s.",
      focus: ["aws", "call", "report"],
      road: 1,
      tone: "alert",
      callout: "S3 + DynamoDB + Gemini < 2 s",
      code: {
        repo: "catch",
        sha: "1b4b9da",
        path: "AWS-INRIX-Hack-Pack-2025/backend/simple_backend.py",
        lines: [650, 666],
        text: [
          "self.save_emergency_event(",
          "    max_severity, avg_velocity, avg_angle, video_url",
          ")",
          "",
          "# Analyze with Gemini AI in background thread",
          "if gemini_analyzer:",
          "    self.last_emergency_data = {",
          '        "severity": max_severity,',
          '        "velocity": avg_velocity,',
          '        "angle": avg_angle,',
          '        "timestamp": datetime.now().isoformat(),',
          "    }",
          "    threading.Thread(",
          "        target=self.analyze_with_gemini,",
          "        args=(frame, max_severity, avg_velocity, avg_angle),",
          "        daemon=True,",
          "    ).start()",
        ].join("\n"),
      },
    },
  ],
};

const bobathon: Scene = {
  size: [11, 8],
  blocks: [
    { id: "ide", at: [0.3, 3], size: [1.3, 1.3, 0.5], label: "VS Code", sub: "Bob session" },
    { id: "mcp", at: [3.6, 2.9], size: [1.6, 1.6, 1.2], label: "MCP server", sub: "FastAPI" },
    { id: "cache", at: [7.6, 0.4], size: [1.5, 1.3, 0.7], label: "Seen before", sub: "similarity + regex", tone: "signal" },
    { id: "kb", at: [7.6, 4.6], size: [1.8, 1.8, 1.6], label: "Knowledge base", sub: "every Bob chat", labelAt: "right" },
  ],
  roads: [
    w([[0.95, 3.65], [4.4, 3.65]]),
    w([[4.4, 3.65], [6.4, 3.65], [6.4, 1.05], [8.35, 1.05]]),
    w([[4.4, 3.65], [6.4, 3.65], [6.4, 5.5], [8.5, 5.5]]),
  ],
  flows: [
    { path: roundTrip([[0.95, 3.65], [4.4, 3.65], [6.4, 3.65], [6.4, 1.05], [8.35, 1.05]]), count: 2, speed: 1.6, tone: "signal" },
    { path: roundTrip([[0.95, 3.65], [4.4, 3.65], [6.4, 3.65], [6.4, 5.5], [8.5, 5.5]]), count: 3, speed: 1.6, tone: "ink" },
  ],
  summary:
    "Before IBM Bob answers in VS Code, the extension asks an MCP server whether someone already solved the problem. If so, that past answer comes back as context. Every new conversation is saved for next time.",
  readouts: [
    { value: "40%", label: "of repeats from cache" },
    { value: "3rd / 158", label: "teams" },
  ],
  steps: [
    {
      title: "You ask Bob in VS Code",
      body: "A developer asks IBM Bob a question. Before Bob answers, our extension sends it to an MCP server.",
      focus: ["ide", "mcp"],
      road: 0,
      callout: "VS Code → MCP",
    },
    {
      title: "Has someone solved this before?",
      body: "The server looks for a past conversation that matches, by similarity and simple patterns. If it finds one, Bob gets that answer as context. 40% of repeat questions were answered this way.",
      focus: ["mcp", "cache"],
      road: 1,
      callout: "Past answer reused",
    },
    {
      title: "Every conversation is saved",
      body: "New conversations go into the knowledge base, so the next person with the same problem gets the answer without digging through Slack.",
      focus: ["mcp", "kb"],
      road: 2,
      callout: "Saved for next time",
    },
    {
      title: "Placed 3rd out of 158 teams",
      body: "Built at IBM's Bobathon in Python, FastAPI and TypeScript. We placed 3rd out of 158 teams.",
      focus: ["cache", "kb"],
      road: 1,
      callout: "3rd / 158 teams",
    },
  ],
};

const dartLanes: V2[][] = [
  [[3.5, 3.9], [5, 3.9], [5, 0.55], [8, 0.55], [8, 3.9], [9.9, 3.9]],
  [[3.5, 3.9], [5, 3.9], [5, 1.53], [8, 1.53], [8, 3.9], [9.9, 3.9]],
  [[3.5, 3.9], [5, 3.9], [5, 2.51], [8, 2.51], [8, 3.9], [9.9, 3.9]],
  [[3.5, 3.9], [5, 3.9], [5, 3.49], [8, 3.49], [8, 3.9], [9.9, 3.9]],
  [[3.5, 3.9], [5, 3.9], [5, 4.47], [8, 4.47], [8, 3.9], [9.9, 3.9]],
  [[3.5, 3.9], [5, 3.9], [5, 5.45], [8, 5.45], [8, 3.9], [9.9, 3.9]],
  [[3.5, 3.9], [5, 3.9], [5, 6.43], [8, 6.43], [8, 3.9], [9.9, 3.9]],
  [[3.5, 3.9], [5, 3.9], [5, 7.41], [8, 7.41], [8, 3.9], [9.9, 3.9]],
];

const dart: Scene = {
  size: [12, 8.2],
  blocks: [
    { id: "corpus", at: [0.2, 3.1], size: [1.6, 1.6, 1.4], label: "Corpus", sub: "16 files · 43 MB" },
    { id: "split", at: [3.0, 3.4], size: [1, 1, 0.6], label: "Split", sub: "by file size" },
    { id: "iso0", at: [6, 0.20], size: [0.9, 0.7, 0.6], label: "8 isolates", sub: "own memory each" },
    { id: "iso1", at: [6, 1.18], size: [0.9, 0.7, 0.6] },
    { id: "iso2", at: [6, 2.16], size: [0.9, 0.7, 0.6] },
    { id: "iso3", at: [6, 3.14], size: [0.9, 0.7, 0.6] },
    { id: "iso4", at: [6, 4.12], size: [0.9, 0.7, 0.6] },
    { id: "iso5", at: [6, 5.10], size: [0.9, 0.7, 0.6] },
    { id: "iso6", at: [6, 6.08], size: [0.9, 0.7, 0.6] },
    { id: "iso7", at: [6, 7.06], size: [0.9, 0.7, 0.6] },
    { id: "merge", at: [9.2, 3.2], size: [1.4, 1.4, 1], label: "Merge + check", sub: "same counts?", tone: "signal", labelAt: "right" },
    { id: "java", at: [10.2, 6.7], size: [1.2, 1.2, 0.6], label: "Java threads", sub: "one shared counter", tone: "alert", labelAt: "left" },
  ],
  roads: [w([[1, 3.9], [3.5, 3.9]]), ...dartLanes.map(w)],
  flows: [
    { path: w([[1, 3.9], [3.5, 3.9]]), count: 2, speed: 1.4, tone: "ink" },
    ...dartLanes.map((lane) => ({ path: w(lane), count: 1, speed: 1.5, tone: "signal" as const })),
  ],
  summary:
    "A 43 MB corpus is split by file size across 8 Dart isolates that count words in their own memory; the counts are merged and checked against the one-core answer.",
  readouts: [
    { value: "4.61×", label: "faster on 8 isolates" },
    { value: "1,872 → 406 ms", label: "8M words, compiled" },
  ],
  steps: [
    {
      title: "Split the files so each isolate gets equal work",
      body: "Files are sorted biggest first, and each one goes to the group with the least work so far, so no isolate is stuck with all the big files.",
      focus: ["corpus", "split"],
      road: 0,
      callout: "Biggest file first",
      code: {
        repo: "dart_concurrency",
        sha: "27e52f4",
        path: "lib/parallel.dart",
        lines: [46, 65],
        text: [
          "/// Splits the files into groups of about the same total size: biggest file",
          "/// first, always to the group with the least work so far.",
          "List<List<String>> splitBySize(List<String> paths, int groups) {",
          "  final groupCount = min(groups, paths.length);",
          "  final sizes = {for (final path in paths) path: File(path).lengthSync()};",
          "  final largestFirst = [...paths]",
          "    ..sort((a, b) => sizes[b]!.compareTo(sizes[a]!));",
          "",
          "  final buckets = List.generate(groupCount, (_) => <String>[]);",
          "  final loads = List.filled(groupCount, 0);",
          "  for (final path in largestFirst) {",
          "    var lightest = 0;",
          "    for (var i = 1; i < groupCount; i++) {",
          "      if (loads[i] < loads[lightest]) lightest = i;",
          "    }",
          "    buckets[lightest].add(path);",
          "    loads[lightest] += sizes[path]!;",
          "  }",
          "  return buckets;",
          "}",
        ].join("\n"),
      },
    },
    {
      title: "Each isolate counts in its own memory",
      body: "Every group runs in a new isolate. It can't touch the main isolate's memory: it gets file names, reads the files itself, and sends back its counts.",
      focus: ["iso0", "iso1", "iso2", "iso3", "iso4", "iso5", "iso6", "iso7"],
      road: [1, 2, 3, 4, 5, 6, 7, 8],
      callout: "No shared memory",
      code: {
        repo: "dart_concurrency",
        sha: "27e52f4",
        path: "lib/parallel.dart",
        lines: [32, 44],
        text: [
          "/// Counts [group] in a new isolate. The isolate has its own memory, so it",
          "/// can't touch anything in the main isolate. It only gets file names, reads",
          "/// the files itself, and sends back its counts and how long it took.",
          "///",
          "/// This is its own small function so the closure only captures `group`.",
          "Future<(Map<String, int>, Duration)> countInIsolate(List<String> group) =>",
          "    Isolate.run(() => timedCount(group));",
          "",
          "(Map<String, int>, Duration) timedCount(List<String> group) {",
          "  final clock = Stopwatch()..start();",
          "  final counts = countFiles(group);",
          "  return (counts, clock.elapsed);",
          "}",
        ].join("\n"),
      },
    },
    {
      title: "The merge waits for the slowest isolate",
      body: "Future.wait starts every isolate at once, so the merge can't begin until the last one finishes. Compiled, 8 isolates spent 404 ms counting against a 234 ms ideal.",
      focus: ["merge"],
      road: [1, 2, 3, 4, 5, 6, 7, 8],
      callout: "Slowest isolate sets the pace",
      code: {
        repo: "dart_concurrency",
        sha: "27e52f4",
        path: "lib/parallel.dart",
        lines: [18, 29],
        text: [
          "// Start every isolate at once and wait until they've all sent results back.",
          "final results = await Future.wait([",
          "  for (final group in groups) countInIsolate(group),",
          "]);",
          "",
          "final total = <String, int>{};",
          "var slowest = Duration.zero;",
          "for (final (counts, time) in results) {",
          "  mergeInto(total, counts);",
          "  if (time > slowest) slowest = time;",
          "}",
          "return (total, slowest);",
        ].join("\n"),
      },
    },
    {
      title: "Every version must get the same answer",
      body: "Each parallel run is compared word by word with the one-core counts. All 8,000,000 words matched in every version, from 1 to 8 isolates.",
      focus: ["merge"],
      callout: "Check passed",
      code: {
        repo: "dart_concurrency",
        sha: "27e52f4",
        path: "bin/wordfreq.dart",
        lines: [64, 71],
        text: [
          "for (final n in isolateCounts) {",
          "  final (time, (counts, counting)) =",
          "      await timeIt(runs, () => countFilesInParallel(paths, n));",
          "  final matches = sameCounts(oneCoreCounts, counts);",
          "  allMatch = allMatch && matches;",
          "  breakdown.add((n, time, counting));",
          "  printRow('$n isolate${n == 1 ? '' : 's'}', time, oneCoreTime, matches);",
          "}",
        ].join("\n"),
      },
    },
    {
      title: "Java threads lose updates; isolates can't",
      body: "For contrast, two Java threads adding to one counter without a lock lost up to 979,329 of 2,000,000 adds. Isolates have no shared counter to race on.",
      focus: ["java"],
      tone: "alert",
      callout: "979,329 adds lost",
      code: {
        repo: "dart_concurrency",
        sha: "27e52f4",
        path: "java/RaceDemo.java",
        lines: [24, 38],
        text: [
          "for (int run = 1; run <= 3; run++) {",
          "    counter = 0;",
          "    runTwoThreads(() -> counter++);",
          "    report(\"No lock, try \" + run, counter);",
          "}",
          "System.out.println();",
          "",
          "// Java's fix: the programmer has to remember to add a lock.",
          "counter = 0;",
          "runTwoThreads(() -> {",
          "    synchronized (lock) {",
          "        counter++;",
          "    }",
          "});",
          "report(\"With lock    \", counter);",
        ].join("\n"),
      },
    },
  ],
};

export const scenes: Record<string, Scene> = {
  wave,
  penguin,
  sightline,
  catch: catchScene,
  bobathon,
  dart,
};
