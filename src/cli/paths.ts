// Locations of the files the CLI ships with. Both paths are derived from the
// entry module, so the bundled mashhad.mjs at the repository root finds its
// template next to itself no matter where the checkout is mounted.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const MASHHAD_DIR = path.dirname(fileURLToPath(import.meta.url));
export const TEMPLATE_DIR = path.join(MASHHAD_DIR, 'template');
