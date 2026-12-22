"use client";

import { asset } from "@/lib/asset";
import {
  type MetalId,
  metalById,
  type Product,
  type ShapeId,
  viewName,
} from "@/lib/catalog";
import { isPainted } from "@/lib/paint";
import type { Scene, SceneKind } from "@/lib/scenes";
import { studioView } from "@/lib/studio";
import { placed, StoneLayer } from "./StoneLayer";

/**
 * How the certificate lies in the picture of each box: it lays a drawing of
 * 840 by 1160 on the paper (matrix() in scripts/render/studio/gift.py).
 */
const PAPER: Record<string, string> = {
  ring: "matrix(0.89457 -0.06753 0.03993 0.86746 89.45936 281.62154)",
  small: "matrix(0.879 -0.06642 0.03924 0.85221 96.4038 295.8236)",
  large: "matrix(0.75258 -0.0568 0.03393 0.72971 136.61923 354.75262)",
};
/** The four ruled lines of the certificate, in that drawing. */
const LINES = [484, 553, 622, 690];

/**
 * The chosen piece, worn by a model or lying in its Aurevane box. The metal,
 * the shape and the stone follow the client's choice, and so do the lines on
 * the certificate.
 */
export function SceneImage({
  product: p,
  kind,
  scene,
  metal,
  shape,
  stone,
  lines,
  alt,
  sizes = "(min-width: 1024px) 55vw, 100vw",
}: {
  product: Product;
  kind: SceneKind;
  scene: Scene;
  metal: MetalId;
  shape: ShapeId;
  stone: string;
  /** What the certificate says: design, stone, weight and metal. */
  lines?: string[];
  alt: string;
  sizes?: string;
}) {
  const name = viewName(p.render, p.shapeKnown ? shape : undefined);
  const file = p.shapeKnown ? shape : p.render.file;
  const base = asset(`/studio/${kind}/${scene.base}`);
  return (
    <span className="absolute left-0 top-1/2 block aspect-[4/5] w-full -translate-y-1/2">
      {/* biome-ignore lint/performance/noImgElement: static studio picture */}
      <img
        src={`${base}-720.webp`}
        srcSet={`${base}-720.webp 720w, ${base}.webp 1600w`}
        sizes={sizes}
        width={720}
        height={900}
        alt={alt}
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
      {/* biome-ignore lint/performance/noImgElement: the piece itself, laid over the picture */}
      <img
        key={`${name}-${metal}`}
        src={asset(
          `/studio/${kind}/${p.render.kind}-${metalById[metal].family}-${file}.webp`,
        )}
        alt=""
        decoding="async"
        className="animate-fade-in absolute max-w-none"
        style={placed(scene.piece)}
      />
      {isPainted(stone) && (
        <StoneLayer
          key={name}
          map={`${kind}/stones/${name}`}
          box={scene.stones}
          stone={stone}
          run={studioView(name).run}
        />
      )}
      {lines && (
        <svg
          viewBox="0 0 1600 2000"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <g
            transform={PAPER[scene.base]}
            className="fill-[#3b332c] font-display"
            fontSize="26"
          >
            {LINES.map((y, i) => (
              <text key={y} x="743" y={y} textAnchor="end">
                {lines[i]}
              </text>
            ))}
          </g>
        </svg>
      )}
    </span>
  );
}
