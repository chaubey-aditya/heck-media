/* Decode the base64 image files in assets-b64/ into client/public/assets/.
 * Binary files cannot go through the GitHub tool, so the images are kept as
 * base64 text and turned back into real files before each build.
 */
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'assets-b64');
const outDir = join(root, 'client', 'public', 'assets');

async function main() {
  let files = [];
  try {
    files = (await readdir(srcDir)).filter((name) => name.endsWith('.b64'));
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.log('decode-assets: no assets-b64/ folder, nothing to do.');
      return;
    }
    throw error;
  }

  if (files.length === 0) {
    console.log('decode-assets: no .b64 files found.');
    return;
  }

  await mkdir(outDir, { recursive: true });

  for (const name of files) {
    const target = name.slice(0, -'.b64'.length);
    const raw = await readFile(join(srcDir, name), 'utf8');
    // Accept both plain base64 and a data: URL form.
    const base64 = raw.replace(/^data:[^,]*,/, '').replace(/\s+/g, '');
    const bytes = Buffer.from(base64, 'base64');
    if (bytes.length === 0) throw new Error(`decode-assets: ${name} is empty or not base64.`);
    await writeFile(join(outDir, target), bytes);
    console.log(`decode-assets: ${name} -> client/public/assets/${target} (${bytes.length} bytes)`);
  }
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
