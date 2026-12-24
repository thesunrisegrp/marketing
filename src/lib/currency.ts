/**
 * US dollars are the currency of the house: every price is set and shown in
 * them, wherever a piece is going. Away from home the sign says which dollar.
 */
export function formatPrice(usd: number, abroad = false) {
  const rounded = usd >= 1000 ? Math.round(usd / 10) * 10 : Math.round(usd);
  return `${abroad ? "US$" : "$"}${rounded.toLocaleString("en-US")}`;
}
