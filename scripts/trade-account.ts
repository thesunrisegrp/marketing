/**
 * Create a trade portal account entry.
 *   bun scripts/trade-account.ts buyer@store.com "Store Name" "a-strong-password"
 * Add the printed object to the TRADE_ACCOUNTS JSON array in Vercel.
 */
import { hashPassword } from "../src/lib/trade-auth";

const [email, company, password] = process.argv.slice(2);
if (!email || !company || !password) {
  console.error(
    'Usage: bun scripts/trade-account.ts <email> "<company>" <password>',
  );
  process.exit(1);
}
const salt = crypto.randomUUID();
const hash = await hashPassword(password, salt);
console.log(
  JSON.stringify({ email: email.toLowerCase(), company, salt, hash }),
);
