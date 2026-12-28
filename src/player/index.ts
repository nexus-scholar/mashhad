import { scope } from './globals';
import { mount } from './mount';
import type { MashhadNamespace } from './types';

const previous: MashhadNamespace =
  scope.Mashhad && typeof scope.Mashhad === 'object' ? scope.Mashhad : {};
const mashhad: MashhadNamespace = {};
for (const key of Object.keys(previous)) mashhad[key] = previous[key];
mashhad.mount = mount;
scope.Mashhad = mashhad;

export { mount } from './mount';
export type * from './labels';
export type * from './types';
