import type { CoverStyle } from "@/lib/portfolio";
import { cn } from "@/lib/utils";

/**
 * Project image. Shows the uploaded thumbnail, or a drawn placeholder in one of
 * three styles until a real screenshot is uploaded from the admin dashboard.
 */
export function ProjectCover({
  title,
  thumbnailUrl,
  style,
  eager = false,
  className,
}: {
  title: string;
  thumbnailUrl: string;
  style: CoverStyle;
  eager?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative aspect-[16/10] overflow-hidden rounded-sm border border-border bg-surface",
        className,
      )}
    >
      {thumbnailUrl ? (
        <img
          src={thumbnailUrl}
          alt={`Screenshot of ${title}`}
          width={1600}
          height={1000}
          loading={eager ? "eager" : "lazy"}
          {...(eager ? { fetchPriority: "high" as const } : {})}
          decoding="async"
          className="size-full object-cover"
        />
      ) : (
        <div role="img" aria-label={`Placeholder illustration for ${title}`} className="size-full">
          {style === "retrieval" ? (
            <Retrieval />
          ) : style === "tokens" ? (
            <Tokens />
          ) : (
            <Grid title={title} />
          )}
        </div>
      )}
    </div>
  );
}

const POINTS: Array<[number, number]> = [
  [60, 60],
  [110, 150],
  [95, 215],
  [170, 90],
  [200, 190],
  [150, 40],
  [250, 60],
  [290, 140],
  [330, 215],
  [370, 80],
  [400, 170],
  [240, 225],
  [345, 35],
  [45, 130],
  [215, 125],
];
const QUERY: [number, number] = [262, 128];
const NEAREST: Array<[number, number]> = [
  [215, 125],
  [290, 140],
  [250, 60],
];

function Retrieval() {
  return (
    <svg viewBox="0 0 480 300" className="paper-grid size-full" aria-hidden>
      {NEAREST.map(([x, y]) => (
        <line
          key={`${x}-${y}`}
          x1={QUERY[0]}
          y1={QUERY[1]}
          x2={x}
          y2={y}
          className="stroke-brand"
          strokeWidth="1.5"
        />
      ))}
      {POINTS.map(([x, y]) => {
        const hit = NEAREST.some(([nx, ny]) => nx === x && ny === y);
        return (
          <circle
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            r={hit ? 6 : 4}
            className={hit ? "fill-brand" : "fill-foreground/25"}
          />
        );
      })}
      <circle
        cx={QUERY[0]}
        cy={QUERY[1]}
        r="16"
        className="fill-none stroke-brand"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      <circle cx={QUERY[0]} cy={QUERY[1]} r="5" className="fill-foreground" />
      <text
        x="24"
        y="278"
        className="fill-muted-foreground font-mono"
        fontSize="11"
        letterSpacing="1"
      >
        QUERY → RETRIEVE → GENERATE
      </text>
      <rect
        x="388"
        y="236"
        width="68"
        height="40"
        rx="2"
        className="fill-background stroke-border"
      />
      <line x1="398" y1="249" x2="446" y2="249" className="stroke-foreground/40" strokeWidth="2" />
      <line x1="398" y1="257" x2="436" y2="257" className="stroke-foreground/40" strokeWidth="2" />
      <line x1="398" y1="265" x2="426" y2="265" className="stroke-brand" strokeWidth="2" />
    </svg>
  );
}

const TOKEN_ROWS: Array<Array<[number, "pos" | "neg" | "neu"]>> = [
  [
    [58, "neu"],
    [36, "neu"],
    [84, "pos"],
    [44, "neu"],
    [70, "neu"],
  ],
  [
    [40, "neu"],
    [92, "neg"],
    [30, "neu"],
    [64, "neu"],
    [52, "pos"],
  ],
  [
    [76, "neu"],
    [48, "neu"],
    [38, "neu"],
    [88, "pos"],
    [34, "neu"],
  ],
  [
    [50, "neg"],
    [66, "neu"],
    [42, "neu"],
    [58, "neu"],
  ],
];

function Tokens() {
  return (
    <svg viewBox="0 0 480 300" className="size-full" aria-hidden>
      {TOKEN_ROWS.map((row, r) => {
        let x = 36;
        return row.map(([w, kind], i) => {
          const el = (
            <rect
              key={`${r}-${i}`}
              x={x}
              y={44 + r * 38}
              width={w}
              height="22"
              rx="2"
              className={
                kind === "pos"
                  ? "fill-brand"
                  : kind === "neg"
                    ? "fill-foreground"
                    : "fill-foreground/12 stroke-border"
              }
            />
          );
          x += w + 10;
          return el;
        });
      })}
      <line x1="36" y1="220" x2="444" y2="220" className="stroke-border" />
      <text
        x="36"
        y="246"
        className="fill-muted-foreground font-mono"
        fontSize="11"
        letterSpacing="1"
      >
        TEXT → SENTIMENT
      </text>
      <rect x="36" y="258" width="250" height="8" rx="1" className="fill-brand" />
      <rect x="290" y="258" width="154" height="8" rx="1" className="fill-foreground/20" />
    </svg>
  );
}

function Grid({ title }: { title: string }) {
  const initials = title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
  return (
    <div className="paper-grid flex size-full items-center justify-center">
      <span className="text-7xl font-semibold tracking-tighter text-foreground/15">{initials}</span>
    </div>
  );
}
