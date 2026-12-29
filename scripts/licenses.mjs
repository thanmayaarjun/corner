// Collects the license of every package that ends up in the published site into public/licenses.txt.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url), read = (p) => readFileSync(new URL(p, root), 'utf8');
const seen = new Map();
const visit = (name) => {
  const dir = `node_modules/${name}/`;
  if (seen.has(name) || !existsSync(new URL(dir, root))) return;
  const pkg = JSON.parse(read(`${dir}package.json`));
  const file = readdirSync(new URL(dir, root)).find((f) => /^licen[cs]e/i.test(f));
  if (!file) throw new Error(`${name} has no license file. Check it by hand.`);
  seen.set(name, `${name} ${pkg.version} (${pkg.license})\n\n${read(dir + file).trim()}`);
  Object.keys(pkg.dependencies ?? {}).forEach(visit);
};
Object.keys(JSON.parse(read('package.json')).dependencies).forEach(visit);
const line = `\n\n${'='.repeat(78)}\n\n`;
writeFileSync(new URL('public/licenses.txt', root), `Third-party software and fonts used by corner.\n\nAll 3D objects, pictures, icons and sounds were made for this site.${line}${[...seen.values()].join(line)}\n`);
console.log([...seen.keys()].join('\n'));
