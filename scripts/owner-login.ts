/**
 * Makes the owner's login for the retailer section.
 *   bun scripts/owner-login.ts "<login ID>" "<password of 14 characters or more>"
 * Add the printed line as TRADE_OWNER in the hosting's settings. It holds a
 * hash, not the password.
 */
import { hashPassword } from "../src/lib/passwords";

const [id, password] = process.argv.slice(2);
if (!id || id.includes(":") || !password || password.length < 14) {
  console.error(
    'Usage: bun scripts/owner-login.ts "<login ID>" "<password of 14 characters or more>"',
  );
  process.exit(1);
}
const salt = crypto.randomUUID();
console.log(`${id}:${salt}:${await hashPassword(password, salt)}`);
