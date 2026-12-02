// Inside an LLM: the transformer engine. Redrawn from the architecture in Vaswani et al. (2017),
// "Attention Is All You Need", and the Hugging Face LLM course explanation of the three
// transformer families. Bottom-to-top like the original figure: text goes in at the bottom,
// the next token comes out at the top and is fed back in.

const C = {
  enc: "#0284c7",
  dec: "#7c3aed",
  attn: "#ea580c",
  ff: "#2563eb",
  norm: "#94a3b8",
  ink: "#0f172a",
  sub: "#64748b",
};

function Arrow({ x, y1, y2, color = "#64748b" }: { x: number; y1: number; y2: number; color?: string }) {
  // vertical arrow pointing up from y1 (lower) to y2 (upper)
  return (
    <g stroke={color} strokeWidth={2} fill="none">
      <path d={`M${x} ${y1} V${y2 + 3}`} />
      <path d={`M${x - 5} ${y2 + 9} L${x} ${y2 + 2} L${x + 5} ${y2 + 9}`} strokeLinejoin="round" />
    </g>
  );
}

function Box({
  x,
  y,
  w,
  h,
  color,
  title,
  sub,
  solid = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  title: string;
  sub?: string;
  solid?: boolean;
}) {
  const cx = x + w / 2;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill={solid ? color : "#ffffff"} stroke={color} strokeWidth={2} />
      {solid ? null : <rect x={x} y={y} width={w} height={h} rx={10} fill={color} opacity={0.08} />}
      <text x={cx} y={sub ? y + h / 2 - 3 : y + h / 2 + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill={solid ? "#ffffff" : C.ink}>
        {title}
      </text>
      {sub && (
        <text x={cx} y={y + h / 2 + 15} textAnchor="middle" fontSize={11.5} fill={solid ? "#e2e8f0" : C.sub}>
          {sub}
        </text>
      )}
    </g>
  );
}

function Norm({ x, y, w }: { x: number; y: number; w: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={22} rx={7} fill="#f1f5f9" stroke={C.norm} />
      <text x={x + w / 2} y={y + 15} textAnchor="middle" fontSize={11} fontWeight={600} fill="#475569">
        Add &amp; normalise
      </text>
    </g>
  );
}

function Residual({ x, from, to }: { x: number; from: number; to: number }) {
  // skip connection: leaves below a sub-layer and rejoins at its Add & normalise
  return <path d={`M${x + 12} ${from} H${x} V${to} H${x + 12}`} fill="none" stroke={C.norm} strokeWidth={1.5} strokeDasharray="4 4" />;
}

function Chips({ x, y, words, color, highlightLast = false }: { x: number; y: number; words: string[]; color: string; highlightLast?: boolean }) {
  return (
    <g>
      {words.map((w, i) => (
        <g key={`${w}-${i}`}>
          <rect x={x + i * 52} y={y} width={48} height={26} rx={6} fill={highlightLast && i === words.length - 1 ? color : "#ffffff"} stroke={color} strokeWidth={1.5} />
          <text x={x + i * 52 + 24} y={y + 17} textAnchor="middle" fontSize={11.5} fontWeight={600} fill={highlightLast && i === words.length - 1 ? "#ffffff" : C.ink}>
            {w}
          </text>
        </g>
      ))}
    </g>
  );
}

const PROBS = [
  { tok: "s'est", p: 0.61 },
  { tok: "était", p: 0.21 },
  { tok: "a", p: 0.1 },
  { tok: "other", p: 0.08 },
];

function EngineDiagram() {
  // encoder column: x 40..400 (inner 70..370); decoder column: x 460..840 (inner 490..810)
  const E = { x: 40, w: 360, ix: 70, iw: 300, cx: 220 };
  const D = { x: 460, w: 380, ix: 490, iw: 320, cx: 650 };
  return (
    <svg viewBox="0 0 900 800" className="w-full min-w-[640px]" role="img" aria-label="Transformer architecture: an encoder stack on the left feeds context into a decoder stack on the right, which predicts the next token and feeds it back in">
      <rect x={0} y={0} width={900} height={800} rx={18} fill="#f8fafc" />

      {/* ---------- Encoder ---------- */}
      <g>
        <rect x={E.x} y={24} width={E.w} height={200} rx={14} fill="#ffffff" stroke="#e2e8f0" />
        <text x={E.x + 18} y={52} fontSize={11} fontWeight={800} letterSpacing={2} fill="#d97706">THE WHOLE ENGINE</text>
        <text x={E.x + 18} y={78} fontSize={17} fontWeight={800} fill={C.ink}>Transformer, 2017</text>
        {[
          "Two halves. The encoder reads the whole",
          "input; the decoder writes the output one",
          "token at a time, looking back at what the",
          "encoder understood. Both are stacks of",
          "the same block repeated N times (6 in the",
          "original, up to around 100 in today's LLMs).",
        ].map((line, i) => (
          <text key={line} x={E.x + 18} y={104 + i * 19} fontSize={12.5} fill="#475569">
            {line}
          </text>
        ))}
      </g>

      <Box x={E.ix} y={256} w={E.iw} h={48} color={C.enc} title="Context vectors" sub="the meaning of every input token" solid />
      <Arrow x={E.cx} y1={334} y2={304} color={C.enc} />

      <rect x={E.x} y={334} width={E.w} height={278} rx={16} fill="#ffffff" stroke={C.enc} strokeWidth={2.5} />
      <text x={E.x + 18} y={360} fontSize={12} fontWeight={800} letterSpacing={2} fill={C.enc}>ENCODER BLOCK</text>
      <text x={E.x + 18} y={376} fontSize={11.5} fill={C.sub}>reads the input, both directions</text>
      <rect x={E.x + E.w - 62} y={346} width={46} height={26} rx={13} fill={C.enc} />
      <text x={E.x + E.w - 39} y={364} textAnchor="middle" fontSize={13} fontWeight={800} fill="#ffffff">× N</text>

      <Norm x={E.ix} y={390} w={E.iw} />
      <Arrow x={E.cx} y1={424} y2={412} />
      <Box x={E.ix} y={424} w={E.iw} h={58} color={C.ff} title="Feed-forward network" sub="refines each token on its own" />
      <Arrow x={E.cx} y1={500} y2={482} />
      <Norm x={E.ix} y={500} w={E.iw} />
      <Arrow x={E.cx} y1={534} y2={522} />
      <Box x={E.ix} y={534} w={E.iw} h={58} color={C.attn} title="Multi-head self-attention" sub="every token looks at every other token" />
      <Residual x={E.ix - 18} from={600} to={511} />
      <Residual x={E.ix - 18} from={492} to={401} />

      <Arrow x={E.cx} y1={634} y2={612} color={C.enc} />
      <Box x={E.ix} y={634} w={E.iw} h={44} color={C.sub} title="Embedding + position" sub="each token becomes a vector" />
      <Arrow x={E.cx} y1={696} y2={678} />
      <Chips x={E.ix + 2} y={696} words={["The", "cat", "sat", "on", "the", "mat"]} color={C.enc} />
      <Arrow x={E.cx} y1={748} y2={722} />
      <rect x={E.ix} y={748} width={E.iw} height={34} rx={17} fill={C.enc} opacity={0.12} />
      <text x={E.cx} y={770} textAnchor="middle" fontSize={13} fontWeight={600} fill={C.ink}>Input: &quot;The cat sat on the mat&quot;</text>

      {/* ---------- Cross-attention bridge ---------- */}
      <path d={`M${E.ix + E.iw} 280 H430 V466 H${D.ix - 4}`} fill="none" stroke={C.enc} strokeWidth={3} strokeDasharray="8 6" />
      <path d={`M${D.ix - 12} 460 L${D.ix - 3} 466 L${D.ix - 12} 472`} fill="none" stroke={C.enc} strokeWidth={3} strokeLinejoin="round" />
      <rect x={404} y={366} width={52} height={22} rx={11} fill="#ffffff" stroke={C.enc} />
      <text x={430} y={381} textAnchor="middle" fontSize={11} fontWeight={700} fill={C.enc}>context</text>

      {/* ---------- Decoder ---------- */}
      <rect x={D.ix} y={20} width={D.iw} height={98} rx={12} fill="#ffffff" stroke={C.dec} strokeWidth={2} />
      <text x={D.ix + 14} y={40} fontSize={11} fontWeight={800} letterSpacing={1.5} fill={C.dec}>NEXT-TOKEN PROBABILITIES</text>
      {PROBS.map((p, i) => (
        <g key={p.tok}>
          <text x={D.ix + 60} y={62 + i * 16} textAnchor="end" fontSize={11.5} fontWeight={i === 0 ? 800 : 500} fill={i === 0 ? C.dec : C.sub}>
            {p.tok}
          </text>
          <rect x={D.ix + 68} y={52 + i * 16} width={200 * p.p + 4} height={11} rx={3} fill={C.dec} opacity={i === 0 ? 1 : 0.35} />
          <text x={D.ix + 78 + 200 * p.p} y={62 + i * 16} fontSize={11} fill={C.sub}>
            {Math.round(p.p * 100)}%
          </text>
        </g>
      ))}
      <text x={D.ix + D.iw - 12} y={62} textAnchor="end" fontSize={11} fill={C.sub}>pick one</text>
      <text x={D.ix + D.iw - 12} y={77} textAnchor="end" fontSize={11} fill={C.sub}>(temperature</text>
      <text x={D.ix + D.iw - 12} y={92} textAnchor="end" fontSize={11} fill={C.sub}>sets how freely)</text>

      <Arrow x={D.cx} y1={128} y2={118} color={C.dec} />
      <Box x={D.ix} y={128} w={D.iw} h={40} color={C.dec} title="Softmax" sub="scores become probabilities" />
      <Arrow x={D.cx} y1={182} y2={168} color={C.dec} />
      <Box x={D.ix} y={182} w={D.iw} h={40} color={C.dec} title="Linear" sub="a score for every token in the vocabulary" />
      <Arrow x={D.cx} y1={240} y2={222} color={C.dec} />

      <rect x={D.x} y={240} width={D.w} height={372} rx={16} fill="#ffffff" stroke={C.dec} strokeWidth={2.5} />
      <text x={D.x + 18} y={264} fontSize={12} fontWeight={800} letterSpacing={2} fill={C.dec}>DECODER BLOCK</text>
      <text x={D.x + 18} y={280} fontSize={11.5} fill={C.sub}>writes the output, one token at a time</text>
      <rect x={D.x + D.w - 62} y={252} width={46} height={26} rx={13} fill={C.dec} />
      <text x={D.x + D.w - 39} y={270} textAnchor="middle" fontSize={13} fontWeight={800} fill="#ffffff">× N</text>

      <Norm x={D.ix} y={294} w={D.iw} />
      <Arrow x={D.cx} y1={328} y2={316} />
      <Box x={D.ix} y={328} w={D.iw} h={58} color={C.ff} title="Feed-forward network" sub="refines each token on its own" />
      <Arrow x={D.cx} y1={404} y2={386} />
      <Norm x={D.ix} y={404} w={D.iw} />
      <Arrow x={D.cx} y1={438} y2={426} />
      <Box x={D.ix} y={438} w={D.iw} h={56} color={C.attn} title="Cross-attention" sub="looks back at the encoder's context" />
      <Arrow x={D.cx} y1={512} y2={494} />
      <Norm x={D.ix} y={512} w={D.iw} />
      <Arrow x={D.cx} y1={546} y2={534} />
      <Box x={D.ix} y={546} w={D.iw} h={56} color={C.attn} title="Masked self-attention" sub="each token sees only the tokens before it" />
      <Residual x={D.ix - 18} from={606} to={523} />
      <Residual x={D.ix - 18} from={500} to={415} />
      <Residual x={D.ix - 18} from={398} to={305} />

      <Arrow x={D.cx} y1={634} y2={612} color={C.dec} />
      <Box x={D.ix} y={634} w={D.iw} h={44} color={C.sub} title="Embedding + position" sub="same idea as the encoder side" />
      <Arrow x={D.cx} y1={696} y2={678} />
      <Chips x={D.ix + 82} y={696} words={["<s>", "Le", "chat"]} color={C.dec} highlightLast />
      <Arrow x={D.cx} y1={748} y2={722} />
      <rect x={D.ix} y={748} width={D.iw} height={34} rx={17} fill={C.dec} opacity={0.12} />
      <text x={D.cx} y={770} textAnchor="middle" fontSize={13} fontWeight={600} fill={C.ink}>Output so far: &quot;Le chat&quot;</text>

      {/* ---------- Autoregressive loop ---------- */}
      <path d={`M${D.ix + D.iw} 58 H868 V765 H${D.ix + D.iw + 6}`} fill="none" stroke="#d97706" strokeWidth={3} strokeDasharray="2 8" strokeLinecap="round" />
      <path d={`M${D.ix + D.iw + 16} 758 L${D.ix + D.iw + 6} 765 L${D.ix + D.iw + 16} 772`} fill="none" stroke="#d97706" strokeWidth={3} strokeLinejoin="round" />
      <text x={884} y={410} textAnchor="middle" fontSize={11} fontWeight={800} letterSpacing={1.5} fill="#d97706" transform="rotate(90 884 410)">
        ADD &quot;S&apos;EST&quot; AND REPEAT
      </text>
    </svg>
  );
}

const FAMILIES = [
  {
    name: "Encoder-only",
    verb: "Understands",
    color: C.enc,
    blocks: ["E"],
    what: "Reads the whole text in both directions and outputs meaning (vectors), not new text.",
    use: "Embeddings for RAG search, classification, sentiment, entity extraction.",
    examples: "BERT, RoBERTa, most embedding models",
    highlight: false,
  },
  {
    name: "Decoder-only",
    verb: "Generates",
    color: C.dec,
    blocks: ["D"],
    what: "Keeps only the decoder stack (no encoder, no cross-attention) and predicts the next token from everything before it.",
    use: "This is what almost every chat LLM is today: writing, reasoning, tool calls, code.",
    examples: "GPT, Llama, Mistral, Qwen, DeepSeek",
    highlight: true,
  },
  {
    name: "Encoder-decoder",
    verb: "Transforms",
    color: "#0d9488",
    blocks: ["E", "D"],
    what: "The full engine on the left: one stack reads the input, the other writes a new sequence from it.",
    use: "Translation, summarisation, speech-to-text.",
    examples: "Original transformer, T5, BART, Whisper",
    highlight: false,
  },
];

function FamilyCards() {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Three ways to use the engine</p>
      <div className="mt-2 grid gap-3 md:grid-cols-3">
      {FAMILIES.map((f) => (
        <div
          key={f.name}
          className={`rounded-xl border-2 bg-white p-4 ${f.highlight ? "shadow-md" : ""}`}
          style={{ borderColor: f.highlight ? f.color : `${f.color}55` }}
        >
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              {f.blocks.map((b, i) => (
                <span key={b} className="flex items-center gap-1">
                  {i > 0 && <span className="text-xs font-bold" style={{ color: f.color }}>→</span>}
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-extrabold text-white"
                    style={{ background: b === "E" ? C.enc : C.dec }}
                  >
                    {b}
                  </span>
                </span>
              ))}
            </div>
            <div>
              <p className="whitespace-nowrap font-bold text-slate-900">{f.name}</p>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: f.color }}>
                {f.verb}
              </p>
            </div>
            {f.highlight && (
              <span className="ml-auto whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white" style={{ background: f.color }}>
                Modern LLMs
              </span>
            )}
          </div>
          <p className="mt-2 text-sm text-slate-700">{f.what}</p>
          <p className="mt-1.5 text-sm text-slate-600">
            <span className="font-semibold text-slate-800">Use: </span>
            {f.use}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">e.g. {f.examples}</p>
        </div>
      ))}
      </div>
    </div>
  );
}

const STEPS = [
  { n: 1, t: "Tokenise", d: "Text is split into tokens (word pieces) and each gets an ID." },
  { n: 2, t: "Embed", d: "Each ID becomes a vector, plus a signal for its position." },
  { n: 3, t: "Attend", d: "Self-attention lets every token pull in meaning from the others." },
  { n: 4, t: "Refine", d: "A feed-forward network processes each token; add & normalise keeps it stable." },
  { n: 5, t: "Stack", d: "Steps 3 and 4 repeat across N blocks, building richer meaning each time." },
  { n: 6, t: "Predict", d: "The last layer scores every token in the vocabulary, one is picked, and the loop runs again." },
];

export function LlmEngine() {
  return (
    <div className="rounded-2xl border-2 border-amber-200 bg-white p-4 sm:p-5">
      <h4 className="text-base font-semibold text-slate-900">Inside an LLM: encoder, decoder and the whole engine</h4>
      <p className="mt-1 text-sm text-slate-600">
        Every model on this page runs on the transformer. The example translates &quot;The cat sat on the mat&quot; into
        French: the encoder reads the English, the decoder has written &quot;Le chat&quot; so far and is choosing the
        next word.
      </p>
      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
        <EngineDiagram />
      </div>
      <div className="mt-4">
        <FamilyCards />
      </div>
      <ol className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {STEPS.map((s) => (
          <li key={s.n} className="flex gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-500 text-sm font-bold text-white">{s.n}</span>
            <span className="text-sm text-slate-700">
              <span className="font-semibold text-slate-900">{s.t}. </span>
              {s.d}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-slate-500">
        Redrawn from{" "}
        <a className="underline hover:text-slate-700" href="https://arxiv.org/abs/1706.03762" target="_blank" rel="noreferrer">
          Vaswani et al., &quot;Attention Is All You Need&quot; (2017)
        </a>{" "}
        and the{" "}
        <a className="underline hover:text-slate-700" href="https://huggingface.co/learn/llm-course/chapter1/4" target="_blank" rel="noreferrer">
          Hugging Face LLM course
        </a>
        .
      </p>
    </div>
  );
}
