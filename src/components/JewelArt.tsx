import {
  type CategoryId,
  gemById,
  type MetalId,
  metalById,
  type ShapeId,
} from "@/lib/catalog";

/**
 * Illustrated product render drawn in SVG, so all 200 demo pieces have a
 * consistent "studio" image in every metal without any photography.
 * Swap for real photography by adding images to the product data.
 */

const METAL_TONES: Record<string, [string, string, string]> = {
  yellow: ["#fbeab6", "#d8b062", "#9c7430"],
  rose: ["#fbd9cb", "#d79a83", "#9b5b48"],
  white: ["#ffffff", "#d7dbe0", "#8e959e"],
  black: ["#8a8a90", "#3a3a40", "#121215"],
  silver: ["#ffffff", "#dfe3e8", "#97a0aa"],
  platinum: ["#fbfbfc", "#cfd3d8", "#848b93"],
};

type P = { x: number; y: number };

function polygon(shape: ShapeId, cx: number, cy: number, s: number): P[] {
  const pts: P[] = [];
  const ring = (rx: number, ry: number, n = 16) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
    }
  };
  const cutRect = (w: number, h: number, c: number) => {
    const l = cx - w;
    const r = cx + w;
    const t = cy - h;
    const b = cy + h;
    pts.push(
      { x: l + c, y: t },
      { x: r - c, y: t },
      { x: r, y: t + c },
      { x: r, y: b - c },
      { x: r - c, y: b },
      { x: l + c, y: b },
      { x: l, y: b - c },
      { x: l, y: t + c },
    );
  };
  switch (shape) {
    case "round":
      ring(s, s);
      break;
    case "oval":
      ring(s * 0.74, s);
      break;
    case "cushion":
      cutRect(s * 0.9, s * 0.9, s * 0.34);
      break;
    case "emerald":
      cutRect(s * 0.68, s * 0.98, s * 0.22);
      break;
    case "princess":
      cutRect(s * 0.84, s * 0.84, 0.01);
      break;
    case "radiant":
      cutRect(s * 0.72, s * 0.94, s * 0.16);
      break;
    case "asscher":
      cutRect(s * 0.86, s * 0.86, s * 0.3);
      break;
    case "marquise":
      for (let i = 0; i <= 16; i++) {
        const t = (i / 16) * Math.PI;
        pts.push({ x: cx + Math.sin(t) * s * 0.55, y: cy - Math.cos(t) * s });
      }
      for (let i = 1; i < 16; i++) {
        const t = (i / 16) * Math.PI;
        pts.push({ x: cx - Math.sin(t) * s * 0.55, y: cy + Math.cos(t) * s });
      }
      break;
    case "pear":
      for (let i = 0; i < 18; i++) {
        const t = (i / 18) * Math.PI * 2;
        const x = Math.sin(t) * s * 0.72 * (t < Math.PI ? 1 : 1);
        const y = -Math.cos(t) * s;
        const taper = y < 0 ? 1 - (-y / s) * 0.78 : 1;
        pts.push({ x: cx + x * taper, y: cy + y });
      }
      break;
    case "heart":
      for (let i = 0; i < 24; i++) {
        const t = (i / 24) * Math.PI * 2;
        const x = 16 * Math.sin(t) ** 3;
        const y = -(
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)
        );
        pts.push({ x: cx + (x / 17) * s, y: cy + (y / 17) * s + s * 0.1 });
      }
      break;
  }
  return pts;
}

const toPath = (pts: P[]) =>
  `${pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")} Z`;

function Gem({
  shape,
  cx,
  cy,
  s,
  id,
  prongs,
  metal,
}: {
  shape: ShapeId;
  cx: number;
  cy: number;
  s: number;
  id: string;
  prongs?: boolean;
  metal?: string;
}) {
  const outer = polygon(shape, cx, cy, s);
  const table = outer.map((p) => ({
    x: cx + (p.x - cx) * 0.5,
    y: cy + (p.y - cy) * 0.5 - s * 0.04,
  }));
  const prongPts =
    prongs && metal
      ? [0, 0.25, 0.5, 0.75].map(
          (f) => outer[Math.floor(f * outer.length) % outer.length],
        )
      : [];
  return (
    <g>
      <path
        d={toPath(outer)}
        fill={`url(#${id}-gem)`}
        stroke={`url(#${id}-gemEdge)`}
        strokeWidth={Math.max(0.6, s * 0.03)}
      />
      {outer.map((p, i) => (
        <line
          // biome-ignore lint/suspicious/noArrayIndexKey: static geometry
          key={i}
          x1={p.x}
          y1={p.y}
          x2={table[i].x}
          y2={table[i].y}
          stroke="#ffffff"
          strokeOpacity={i % 2 ? 0.35 : 0.6}
          strokeWidth={Math.max(0.4, s * 0.02)}
        />
      ))}
      <path
        d={toPath(table)}
        fill={`url(#${id}-table)`}
        stroke="#ffffff"
        strokeOpacity={0.7}
        strokeWidth={Math.max(0.4, s * 0.02)}
      />
      {s > 14 && (
        <path
          d={`M${cx - s * 0.32},${cy - s * 0.42} l${s * 0.08},${s * 0.2} l${s * 0.2},${s * 0.08} l-${s * 0.2},${s * 0.08} l-${s * 0.08},${s * 0.2} l-${s * 0.08},-${s * 0.2} l-${s * 0.2},-${s * 0.08} l${s * 0.2},-${s * 0.08} Z`}
          fill="#fff"
          opacity={0.9}
        />
      )}
      {prongPts.map((p, i) => (
        <ellipse
          // biome-ignore lint/suspicious/noArrayIndexKey: static geometry
          key={i}
          cx={p.x}
          cy={p.y}
          rx={s * 0.1}
          ry={s * 0.12}
          fill={`url(#${id}-metal)`}
          stroke={metal}
          strokeWidth={0.5}
        />
      ))}
    </g>
  );
}

function shade(hex: string, amt: number) {
  const n = Number.parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, ((n >> 16) & 255) + amt));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 255) + amt));
  const b = Math.min(255, Math.max(0, (n & 255) + amt));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export type JewelArtProps = {
  category: CategoryId;
  style: string;
  shape: ShapeId;
  gem: string;
  metal: MetalId;
  seed?: string;
  className?: string;
  /** Angle variant for the gallery: 0 front, 1 close-up, 2 on hand-tone backdrop. */
  view?: 0 | 1 | 2;
  title?: string;
};

export function JewelArt({
  category,
  style,
  shape,
  gem,
  metal,
  seed = "x",
  className,
  view = 0,
  title,
}: JewelArtProps) {
  const id = `j${seed.replace(/[^a-z0-9]/gi, "")}${view}${metal.replace(/[^a-z0-9]/g, "")}`;
  const family = metalById[metal]?.family ?? "yellow";
  const [mLight, mMid, mDark] = METAL_TONES[family];
  const gemColor = gemById[gem]?.color ?? "#f4f7fb";
  const isDiamond = gem === "diamond";
  const sideGem: ShapeId = "round";
  const st = style.toLowerCase();
  const bg =
    view === 2
      ? ["#f7e6df", "#ecd2c6"]
      : category === "necklaces" || category === "bracelets"
        ? ["#fbf7f1", "#efe4d4"]
        : ["#fdfaf5", "#efe5d8"];

  let body: React.ReactNode = null;

  if (
    category === "engagement-rings" ||
    category === "rings" ||
    category === "wedding-bands"
  ) {
    const cy = 240;
    const r = 96;
    const isBand = category === "wedding-bands";
    const headY = cy - r - 4;
    const big = isBand
      ? 0
      : st.includes("cocktail") || st.includes("cluster")
        ? 46
        : st.includes("stacking") ||
            st.includes("open") ||
            st.includes("crossover")
          ? 22
          : 40;
    const halo =
      st.includes("halo") || st.includes("cluster") || st.includes("cocktail");
    const three = st.includes("three");
    const toi = st.includes("toi");
    const pave =
      st.includes("pavé") ||
      st.includes("cathedral") ||
      st.includes("hidden") ||
      st.includes("milgrain");
    const bezel = st.includes("bezel");
    const signet = st.includes("signet");
    const bandStones = isBand
      ? st.includes("half")
        ? 9
        : st.includes("comfort")
          ? 0
          : 15
      : pave
        ? 9
        : 0;
    const arc = isBand && !st.includes("half") ? 300 : 140;
    body = (
      <g>
        <ellipse
          cx={200}
          cy={352}
          rx={110}
          ry={10}
          fill="#000"
          opacity={0.08}
        />
        <circle
          cx={200}
          cy={cy}
          r={r}
          fill="none"
          stroke={`url(#${id}-metal)`}
          strokeWidth={isBand ? 26 : 17}
        />
        <circle
          cx={200}
          cy={cy}
          r={r - (isBand ? 12 : 8)}
          fill="none"
          stroke={mDark}
          strokeOpacity={0.35}
          strokeWidth={2}
        />
        <circle
          cx={200}
          cy={cy}
          r={r + (isBand ? 12 : 8)}
          fill="none"
          stroke={mLight}
          strokeOpacity={0.7}
          strokeWidth={1.5}
        />
        {st.includes("milgrain") && (
          <circle
            cx={200}
            cy={cy}
            r={r + 9}
            fill="none"
            stroke={mDark}
            strokeOpacity={0.5}
            strokeWidth={2}
            strokeDasharray="1.5 3"
          />
        )}
        {st.includes("scalloped") && (
          <circle
            cx={200}
            cy={cy}
            r={r - 13}
            fill="none"
            stroke={mDark}
            strokeOpacity={0.5}
            strokeWidth={3}
            strokeDasharray="6 4"
          />
        )}
        {Array.from({ length: bandStones }).map((_, i) => {
          const a =
            ((-90 - arc / 2 + (arc / Math.max(1, bandStones - 1)) * i) *
              Math.PI) /
            180;
          return (
            <Gem
              // biome-ignore lint/suspicious/noArrayIndexKey: static geometry
              key={i}
              shape={isBand && st.includes("channel") ? "princess" : sideGem}
              cx={200 + Math.cos(a) * r}
              cy={cy + Math.sin(a) * r}
              s={isBand ? 9 : 6}
              id={isBand ? id : `${id}-s`}
            />
          );
        })}
        {signet && (
          <g>
            <ellipse
              cx={200}
              cy={headY + 6}
              rx={46}
              ry={30}
              fill={`url(#${id}-metal)`}
              stroke={mDark}
              strokeOpacity={0.4}
            />
            <Gem shape={shape} cx={200} cy={headY + 6} s={14} id={id} />
          </g>
        )}
        {!isBand && !signet && (
          <g>
            <path
              d={`M${200 - big * 0.7},${headY + big * 0.55} L200,${headY + big * 1.35} L${200 + big * 0.7},${headY + big * 0.55}`}
              fill="none"
              stroke={`url(#${id}-metal)`}
              strokeWidth={5}
            />
            {three && (
              <>
                <Gem
                  shape={sideGem}
                  cx={200 - big * 1.15}
                  cy={headY + big * 0.35}
                  s={big * 0.52}
                  id={`${id}-s`}
                  prongs
                  metal={mDark}
                />
                <Gem
                  shape={sideGem}
                  cx={200 + big * 1.15}
                  cy={headY + big * 0.35}
                  s={big * 0.52}
                  id={`${id}-s`}
                  prongs
                  metal={mDark}
                />
              </>
            )}
            {halo &&
              Array.from({ length: 18 }).map((_, i) => {
                const a = (i / 18) * Math.PI * 2;
                return (
                  <Gem
                    // biome-ignore lint/suspicious/noArrayIndexKey: static geometry
                    key={i}
                    shape="round"
                    cx={200 + Math.cos(a) * big * 1.18}
                    cy={headY + Math.sin(a) * big * 1.18}
                    s={big * 0.16}
                    id={`${id}-s`}
                  />
                );
              })}
            {bezel && (
              <circle
                cx={200}
                cy={headY}
                r={big * 1.08}
                fill={`url(#${id}-metal)`}
              />
            )}
            {toi ? (
              <>
                <Gem
                  shape={shape}
                  cx={200 - big * 0.62}
                  cy={headY + 4}
                  s={big * 0.72}
                  id={id}
                  prongs
                  metal={mDark}
                />
                <Gem
                  shape="pear"
                  cx={200 + big * 0.62}
                  cy={headY - 4}
                  s={big * 0.72}
                  id={`${id}-s`}
                  prongs
                  metal={mDark}
                />
              </>
            ) : (
              <Gem
                shape={shape}
                cx={200}
                cy={headY}
                s={big}
                id={id}
                prongs={!bezel}
                metal={mDark}
              />
            )}
          </g>
        )}
      </g>
    );
  } else if (category === "earrings") {
    const hoops = st.includes("hoop") || st.includes("huggie");
    const drop = st.includes("drop") || st.includes("chandelier");
    const climber = st.includes("climber");
    const halo = st.includes("halo") || st.includes("chandelier");
    const ear = (cx: number, k: number) => {
      if (hoops) {
        const rr = st.includes("huggie") ? 46 : 70;
        const n = st.includes("huggie") ? 7 : 9;
        return (
          <g key={k}>
            <circle
              cx={cx}
              cy={190}
              r={rr}
              fill="none"
              stroke={`url(#${id}-metal)`}
              strokeWidth={14}
            />
            {Array.from({ length: n }).map((_, i) => {
              const a = ((10 + (160 / (n - 1)) * i) * Math.PI) / 180;
              return (
                <Gem
                  // biome-ignore lint/suspicious/noArrayIndexKey: static geometry
                  key={i}
                  shape="round"
                  cx={cx + Math.cos(a) * rr}
                  cy={190 + Math.sin(a) * rr}
                  s={6}
                  id={id}
                />
              );
            })}
          </g>
        );
      }
      if (climber) {
        return (
          <g key={k}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Gem
                key={i}
                shape={i === 0 ? shape : "round"}
                cx={cx - 18 + i * 9}
                cy={250 - i * 30}
                s={i === 0 ? 20 : 13 - i}
                id={i === 0 ? id : `${id}-s`}
                prongs
                metal={mDark}
              />
            ))}
          </g>
        );
      }
      return (
        <g key={k}>
          <Gem
            shape="round"
            cx={cx}
            cy={120}
            s={drop ? 14 : 0.1}
            id={`${id}-s`}
            prongs={drop}
            metal={mDark}
          />
          {drop && (
            <line
              x1={cx}
              y1={134}
              x2={cx}
              y2={178}
              stroke={mMid}
              strokeWidth={4}
            />
          )}
          {halo &&
            Array.from({ length: 16 }).map((_, i) => {
              const a = (i / 16) * Math.PI * 2;
              const y0 = drop ? 225 : 190;
              return (
                <Gem
                  // biome-ignore lint/suspicious/noArrayIndexKey: static geometry
                  key={i}
                  shape="round"
                  cx={cx + Math.cos(a) * 44}
                  cy={y0 + Math.sin(a) * 44}
                  s={6}
                  id={`${id}-s`}
                />
              );
            })}
          <Gem
            shape={drop && shape === "round" ? "pear" : shape}
            cx={cx}
            cy={drop ? 225 : 190}
            s={drop ? 36 : 38}
            id={id}
            prongs
            metal={mDark}
          />
        </g>
      );
    };
    body = (
      <g>
        <ellipse cx={200} cy={330} rx={130} ry={8} fill="#000" opacity={0.06} />
        {ear(128, 0)}
        {ear(272, 1)}
      </g>
    );
  } else if (category === "necklaces") {
    const tennis = st.includes("tennis");
    const station = st.includes("station");
    const lariat = st.includes("lariat");
    const bar = st.includes("bar");
    const halo = st.includes("halo");
    const curve = "M20,20 Q200,420 380,20";
    const at = (t: number) => {
      const x = (1 - t) ** 2 * 20 + 2 * (1 - t) * t * 200 + t ** 2 * 380;
      const y = (1 - t) ** 2 * 20 + 2 * (1 - t) * t * 420 + t ** 2 * 20;
      return { x, y };
    };
    body = (
      <g>
        <path
          d={curve}
          fill="none"
          stroke={mDark}
          strokeOpacity={0.35}
          strokeWidth={4}
        />
        <path
          d={curve}
          fill="none"
          stroke={`url(#${id}-metal)`}
          strokeWidth={tennis ? 10 : 3}
          strokeDasharray={tennis ? "0" : "5 2"}
        />
        {tennis &&
          Array.from({ length: 23 }).map((_, i) => {
            const p = at(0.12 + i * 0.034);
            return (
              <Gem
                // biome-ignore lint/suspicious/noArrayIndexKey: static geometry
                key={i}
                shape="round"
                cx={p.x}
                cy={p.y}
                s={7}
                id={id}
              />
            );
          })}
        {station &&
          [0.25, 0.37, 0.5, 0.63, 0.75].map((t) => {
            const p = at(t);
            return (
              <Gem
                key={t}
                shape={shape}
                cx={p.x}
                cy={p.y}
                s={11}
                id={id}
                prongs
                metal={mDark}
              />
            );
          })}
        {lariat && (
          <>
            <line
              x1={200}
              y1={222}
              x2={200}
              y2={330}
              stroke={mMid}
              strokeWidth={3}
              strokeDasharray="5 2"
            />
            <Gem
              shape={shape}
              cx={200}
              cy={345}
              s={22}
              id={id}
              prongs
              metal={mDark}
            />
          </>
        )}
        {bar && (
          <rect
            x={160}
            y={214}
            width={80}
            height={16}
            rx={3}
            fill={`url(#${id}-metal)`}
          />
        )}
        {bar &&
          [0, 1, 2, 3, 4].map((i) => (
            <Gem
              key={i}
              shape="round"
              cx={170 + i * 15}
              cy={222}
              s={5}
              id={id}
            />
          ))}
        {!tennis && !station && !lariat && !bar && (
          <g>
            <circle
              cx={200}
              cy={232}
              r={7}
              fill="none"
              stroke={`url(#${id}-metal)`}
              strokeWidth={4}
            />
            {halo &&
              Array.from({ length: 16 }).map((_, i) => {
                const a = (i / 16) * Math.PI * 2;
                return (
                  <Gem
                    // biome-ignore lint/suspicious/noArrayIndexKey: static geometry
                    key={i}
                    shape="round"
                    cx={200 + Math.cos(a) * 46}
                    cy={282 + Math.sin(a) * 46}
                    s={6}
                    id={`${id}-s`}
                  />
                );
              })}
            <Gem
              shape={shape}
              cx={200}
              cy={282}
              s={st.includes("solitaire") ? 40 : 34}
              id={id}
              prongs
              metal={mDark}
            />
          </g>
        )}
      </g>
    );
  } else {
    const tennis = st.includes("tennis");
    const bangle = st.includes("bangle");
    const cuff = st.includes("cuff");
    const station = st.includes("station") || st.includes("chain");
    const n = tennis ? 21 : station ? 5 : bangle ? 9 : 3;
    body = (
      <g>
        <ellipse
          cx={200}
          cy={318}
          rx={160}
          ry={14}
          fill="#000"
          opacity={0.07}
        />
        <ellipse
          cx={200}
          cy={210}
          rx={150}
          ry={86}
          fill="none"
          stroke={`url(#${id}-metal)`}
          strokeWidth={bangle ? 20 : cuff ? 28 : tennis ? 14 : 4}
          strokeDasharray={cuff ? "760 120" : station ? "6 3" : undefined}
          strokeDashoffset={cuff ? -360 : undefined}
        />
        <ellipse
          cx={200}
          cy={210}
          rx={150}
          ry={86}
          fill="none"
          stroke={mLight}
          strokeOpacity={0.6}
          strokeWidth={1.2}
        />
        {Array.from({ length: n }).map((_, i) => {
          const a = ((20 + (140 / Math.max(1, n - 1)) * i) * Math.PI) / 180;
          return (
            <Gem
              // biome-ignore lint/suspicious/noArrayIndexKey: static geometry
              key={i}
              shape={tennis ? "round" : shape}
              cx={200 + Math.cos(a) * 150}
              cy={210 + Math.sin(a) * 86}
              s={tennis ? 8.5 : bangle ? 8 : 13}
              id={id}
              prongs={!tennis && !bangle}
              metal={mDark}
            />
          );
        })}
      </g>
    );
  }

  const zoom = view === 1 ? "translate(-100 -60) scale(1.5)" : undefined;

  return (
    <svg
      viewBox="0 0 400 400"
      className={className}
      role="img"
      aria-label={title ?? `${style} in ${metalById[metal]?.label ?? "gold"}`}
    >
      <title>
        {title ?? `${style} in ${metalById[metal]?.label ?? "gold"}`}
      </title>
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="38%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor={bg[0]} />
          <stop offset="100%" stopColor={bg[1]} />
        </radialGradient>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={mLight} />
          <stop offset="45%" stopColor={mMid} />
          <stop offset="70%" stopColor={mLight} />
          <stop offset="100%" stopColor={mDark} />
        </linearGradient>
        <linearGradient id={`${id}-gem`} x1="0" y1="0" x2="1" y2="1">
          <stop
            offset="0%"
            stopColor={isDiamond ? "#ffffff" : shade(gemColor, 70)}
          />
          <stop offset="50%" stopColor={isDiamond ? "#dfe8f2" : gemColor} />
          <stop
            offset="100%"
            stopColor={isDiamond ? "#a9b8c9" : shade(gemColor, -60)}
          />
        </linearGradient>
        <linearGradient id={`${id}-gemEdge`} x1="0" y1="0" x2="1" y2="1">
          <stop
            offset="0%"
            stopColor={isDiamond ? "#b9c6d4" : shade(gemColor, -30)}
          />
          <stop
            offset="100%"
            stopColor={isDiamond ? "#7d8c9e" : shade(gemColor, -80)}
          />
        </linearGradient>
        <radialGradient id={`${id}-table`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={0.95} />
          <stop
            offset="100%"
            stopColor={isDiamond ? "#e6eef7" : shade(gemColor, 40)}
            stopOpacity={0.6}
          />
        </radialGradient>
        <linearGradient id={`${id}-s-gem`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#e3ebf4" />
          <stop offset="100%" stopColor="#a9b8c9" />
        </linearGradient>
        <linearGradient id={`${id}-s-gemEdge`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#b9c6d4" />
          <stop offset="100%" stopColor="#7d8c9e" />
        </linearGradient>
        <radialGradient id={`${id}-s-table`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e6eef7" stopOpacity={0.6} />
        </radialGradient>
        <linearGradient id={`${id}-s-metal`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={mLight} />
          <stop offset="100%" stopColor={mDark} />
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill={`url(#${id}-bg)`} />
      <g transform={zoom}>{body}</g>
    </svg>
  );
}
