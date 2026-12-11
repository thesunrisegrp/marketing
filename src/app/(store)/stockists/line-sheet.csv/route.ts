import { site } from "@/lib/site";
import { lineSheet, lineSheetRow, termsNote } from "@/lib/stockists";

export const dynamic = "force-static";

const cell = (v: string | number) => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function GET() {
  const head = [
    "SKU",
    "Design",
    "Category",
    "Collection",
    "Metal",
    "Stone",
    "Carat",
    "Retail USD",
    "Trade USD",
    "Trade USD 10+",
    "Trade USD 25+",
    "Minimum per design",
    "Lead time",
    "Link",
  ];
  const rows = lineSheet()
    .map(lineSheetRow)
    .map((r) => [
      r.sku,
      r.name,
      r.category,
      r.collection,
      r.metal,
      r.stone,
      r.carat,
      r.retail,
      r.trade,
      r.trade10,
      r.trade25,
      r.moq,
      r.lead,
      `${site.url}/product/${r.slug}`,
    ]);
  const csv = [
    [
      `${site.brand} sample line sheet. ${termsNote} Ex works, before duties and taxes.`,
    ],
    head,
    ...rows,
  ]
    .map((r) => r.map(cell).join(","))
    .join("\n");
  return new Response(`${csv}\n`, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="aurevane-line-sheet.csv"`,
    },
  });
}
