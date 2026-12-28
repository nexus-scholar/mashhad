import { cp, mkdir, rm } from 'node:fs/promises';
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

// Keep the original example URL and publish a short, shareable demo URL.
await cp(path.join(output, 'examples/navigation.html'), path.join(output, 'demo/index.html'));
