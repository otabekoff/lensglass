// Copies the demos, lab, examples and library source into docs/public so the docs site serves
// them as-is (they import ../src/index.js). These copies are git-ignored.
import { cpSync, rmSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const out = new URL('docs/public/', root);
for (const dir of ['demos', 'lab', 'examples', 'src']) {
  const to = new URL(`${dir}/`, out);
  if (existsSync(to)) rmSync(to, { recursive: true, force: true });
  cpSync(new URL(`${dir}/`, root), to, { recursive: true });
}
console.log('copied demos, lab, examples and src into docs/public');
