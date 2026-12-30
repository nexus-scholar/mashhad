import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const output = path.join(root, 'build', 'site');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const source of ['site', 'examples', 'template/mashhad/player']) {
  await cp(path.join(root, source), source === 'site' ? output : path.join(output, source), {
    recursive: true,
    filter: (file) => !path.basename(file).startsWith('.') && !file.endsWith('.md'),
  });
}

// The original files remain usable offline. Resolve scripts from their original directory.
for (const scene of ['animation', 'interactive', 'guided', 'navigation', 'step-sequence', 'taylor-lab', 'taylor-lab-en', 'oscillations', 'rc-circuit', 'monty-hall', 'history-1962', 'french-story', 'rain-shadow']) {
  const directory = path.join(output, scene === 'navigation' ? 'demo' : scene);
  const html = await readFile(path.join(output, 'examples', scene + '.html'), 'utf8');
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, 'index.html'),
    html.replace('<meta charset="utf-8">', '$&\n<base href="../examples/">'));
}
