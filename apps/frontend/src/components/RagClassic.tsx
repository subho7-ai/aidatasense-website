// The classic RAG diagram: an indexing row on top feeding the vector database, and the
// question → retrieve → augment → generate row underneath.

const K = {
  index: "#0284c7",
  r: "#7c3aed",
  a: "#0d9488",
  g: "#d97706",
  db: "#d97706",
  ink: "#0f172a",
  sub: "#64748b",
};

function Node({ x, y, w, title, sub, color, icon }: { x: number; y: number; w: number; title: string; sub: string; color: string; icon?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={74} rx={14} fill="#ffffff" stroke={color} strokeWidth={2} />
      <rect x={x} y={y} width={w} height={74} rx={14} fill={color} opacity={0.06} />
      {icon && (
        <text x={x + 18} y={y + 31} fontSize={18}>
          {icon}
        </text>
      )}
      <text x={icon ? x + 44 : x + w / 2} y={y + 30} textAnchor={icon ? "start" : "middle"} fontSize={14} fontWeight={700} fill={K.ink}>
        {title}
      </text>
      <text x={x + w / 2} y={y + 55} textAnchor="middle" fontSize={11.5} fill={K.sub}>
        {sub}
      </text>
    </g>
  );
}

function Arrow({ d, color = "#64748b", label, lx, ly }: { d: string; color?: string; label?: string; lx?: number; ly?: number }) {
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={2.5} markerEnd="url(#rc-arrow)" />
      {label && (
        <text x={lx} y={ly} textAnchor="middle" fontSize={11} fontWeight={700} fill={color}>
          {label}
        </text>
      )}
    </g>
  );
}

function StageBand({ x, w, letter, word, color }: { x: number; w: number; letter: string; word: string; color: string }) {
  return (
    <g>
      <rect x={x} y={326} width={w} height={30} rx={8} fill={color} opacity={0.12} />
      <text x={x + 14} y={348} fontSize={20} fontWeight={900} fill={color}>
        {letter}
      </text>
      <text x={x + 36} y={346} fontSize={12} fontWeight={800} letterSpacing={2} fill={color}>
        {word}
      </text>
    </g>
  );
}

export function RagClassic() {
  return (
    <svg viewBox="0 0 1200 560" className="w-full min-w-[780px]" role="img" aria-label="Classic RAG: documents are chunked, embedded and stored in a vector database; a question is embedded, similar chunks are retrieved, added to the prompt, and the LLM generates the answer">
      <defs>
        <marker id="rc-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="context-stroke" />
        </marker>
      </defs>
      <rect width={1200} height={560} rx={20} fill="#f8fafc" />

      {/* indexing row */}
      <rect x={20} y={18} width={760} height={136} rx={16} fill={K.index} opacity={0.05} />
      <text x={40} y={42} fontSize={12} fontWeight={800} letterSpacing={2} fill={K.index}>INDEXING · DONE AHEAD OF TIME</text>
      <Node x={40} y={60} w={170} title="Documents" sub="PDFs, wikis, tickets" color={K.index} icon="📄" />
      <Arrow d="M210 97 H262" color={K.index} />
      <Node x={268} y={60} w={170} title="Chunks" sub="split into passages" color={K.index} icon="✂️" />
      <Arrow d="M438 97 H490" color={K.index} />
      <Node x={496} y={60} w={200} title="Embedding model" sub="each chunk → vector" color={K.index} icon="🧮" />
      <Arrow d="M696 97 Q 760 97 800 190" color={K.index} label="store vectors" lx={770} ly={128} />

      {/* vector DB */}
      <g>
        <rect x={800} y={196} width={170} height={96} fill="#fffbeb" stroke={K.db} strokeWidth={2.5} />
        <ellipse cx={885} cy={292} rx={85} ry={16} fill="#fef3c7" stroke={K.db} strokeWidth={2.5} />
        <rect x={802} y={250} width={166} height={42} fill="#fffbeb" />
        <ellipse cx={885} cy={196} rx={85} ry={16} fill="#fde68a" stroke={K.db} strokeWidth={2.5} />
        <text x={885} y={240} textAnchor="middle" fontSize={16} fontWeight={800} fill={K.ink}>Vector database</text>
        <text x={885} y={262} textAnchor="middle" fontSize={11} fill="#92400e">[0.12, −0.83, 0.47, …]</text>
      </g>

      {/* RAG legend */}
      <g>
        <rect x={1000} y={30} width={180} height={124} rx={14} fill="#ffffff" stroke="#e2e8f0" />
        <text x={1016} y={56} fontSize={12} fontWeight={800} fill={K.ink}>R · A · G</text>
        {[
          ["R", "Retrieve relevant chunks", K.r],
          ["A", "Augment the prompt", K.a],
          ["G", "Generate the answer", K.g],
        ].map(([l, t, c], i) => (
          <g key={l}>
            <circle cx={1026} cy={80 + i * 24} r={9} fill={c} />
            <text x={1026} y={84 + i * 24} textAnchor="middle" fontSize={11} fontWeight={800} fill="#ffffff">{l}</text>
            <text x={1042} y={84 + i * 24} fontSize={11.5} fill="#334155">{t}</text>
          </g>
        ))}
      </g>

      {/* stage bands */}
      <StageBand x={20} w={736} letter="R" word="RETRIEVE" color={K.r} />
      <StageBand x={770} w={200} letter="A" word="AUGMENT" color={K.a} />
      <StageBand x={984} w={196} letter="G" word="GENERATE" color={K.g} />

      {/* query row */}
      <Node x={40} y={376} w={150} title="Question" sub="from the user" color={K.r} icon="🙋" />
      <Arrow d="M190 413 H232" color={K.r} />
      <Node x={238} y={376} w={180} title="Embedding model" sub="same model as above" color={K.r} />
      <Arrow d="M418 413 H460" color={K.r} />
      <Node x={466} y={376} w={170} title="Similarity search" sub="nearest vectors" color={K.r} />
      <path d="M600 376 Q 640 300 796 268" fill="none" stroke={K.r} strokeWidth={2.5} strokeDasharray="6 5" markerEnd="url(#rc-arrow)" />
      <path d="M836 306 Q 780 330 728 384" fill="none" stroke={K.r} strokeWidth={2.5} markerEnd="url(#rc-arrow)" />
      <text x={680} y={300} fontSize={11} fontWeight={700} fill={K.r}>search</text>
      <text x={772} y={318} textAnchor="end" fontSize={11} fontWeight={700} fill={K.r}>top-k chunks</text>
      <Node x={652} y={386} w={104} title="Context" sub="top-k text" color={K.r} />

      <Arrow d="M756 423 H776" color={K.a} />
      <g>
        <rect x={780} y={372} width={186} height={110} rx={14} fill="#ffffff" stroke={K.a} strokeWidth={2} />
        <text x={873} y={394} textAnchor="middle" fontSize={14} fontWeight={700} fill={K.ink}>Augmented prompt</text>
        <rect x={794} y={404} width={158} height={20} rx={5} fill={K.a} opacity={0.15} />
        <text x={802} y={418} fontSize={11} fill="#134e4a">Instructions</text>
        <rect x={794} y={428} width={158} height={20} rx={5} fill={K.r} opacity={0.15} />
        <text x={802} y={442} fontSize={11} fill="#4c1d95">Retrieved context</text>
        <rect x={794} y={452} width={158} height={20} rx={5} fill="#e2e8f0" />
        <text x={802} y={466} fontSize={11} fill="#334155">User question</text>
      </g>
      <Arrow d="M966 427 H990" color={K.g} />
      <Node x={994} y={376} w={176} title="LLM" sub="answers from the context" color={K.g} icon="🧠" />

      {/* answer back to user */}
      <path d="M1082 450 V520 H115 V454" fill="none" stroke={K.g} strokeWidth={2.5} strokeDasharray="7 6" markerEnd="url(#rc-arrow)" />
      <rect x={470} y={507} width={260} height={26} rx={13} fill="#ffffff" stroke={K.g} />
      <text x={600} y={524} textAnchor="middle" fontSize={12} fontWeight={700} fill={K.g}>Grounded answer, with citations</text>
    </svg>
  );
}
