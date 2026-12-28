// Ambient browser-side contracts for the classic player scripts the browser
// checks drive. This file is never executed: it only types page.evaluate()
// callbacks, which run inside the page next to those scripts.
import type {
  GuidedCheckpointSnapshot,
  GuidedEngine,
} from './artifacts.mts';
import type { GuidedNamespace, GuidedPanelNamespace } from '../src/guided/types';

declare global {
  interface MashhadSceneState {
    reducedMotion: boolean;
  }

  interface MashhadScene {
    duration?: number;
    draw?(seconds: number, state: MashhadSceneState): void;
    resize?(width: number, height: number): void;
    reset?(): void;
    beginInteraction?(
      checkpoint: unknown,
      complete: () => void,
    ): (() => void) | void;
  }

  interface MashhadGuidedOptions {
    pacing?: string;
    checkpoints?: unknown[];
  }

  interface MashhadMountOptions {
    mode?: 'animation' | 'interactive';
    motion?: 'auto' | 'smooth' | 'reduced';
    labels?: Record<string, string>;
    guided?: MashhadGuidedOptions;
  }

  interface MashhadPlayer {
    readonly time: number;
    readonly playing: boolean;
    readonly pacing: string | null;
    readonly active: number | null;
    readonly checkpoints:
      | GuidedCheckpointSnapshot[]
      | { checkpoints: GuidedCheckpointSnapshot[] };
    readonly canContinue: boolean;
    play(): void;
    pause(): void;
    seek(seconds: number): void;
    reset(): void;
    retry?(): void;
    setPacing?(value: string): void;
    destroy(): void;
  }

  interface MashhadStatic {
    mount(
      root: Element,
      scene: MashhadScene,
      options?: MashhadMountOptions,
    ): MashhadPlayer;
  }

  interface MashhadGuidedStatic {
    create(config: unknown, duration: unknown): GuidedEngine;
  }

  interface MashhadGuidedPanelStatic {
    mount(...args: unknown[]): unknown;
  }

  interface Window {
    player: MashhadPlayer;
    iframePlayer: MashhadPlayer;
    Mashhad: MashhadStatic;
    // The guided sources own these two globals; keep the declarations here
    // identical to src/guided/types.ts so one program can merge both.
    MashhadGuided?: GuidedNamespace;
    MashhadGuidedPanel?: GuidedPanelNamespace;
    __draws: Array<[seconds: number, reducedMotion: boolean]>;
    __scene: { pos: number; resets: number };
    sceneKeys: number;
    sceneHandler: EventListener;
  }

  // The player scripts publish these on the global object, so bare
  // references inside the page resolve to the same values as window.*.
  var player: MashhadPlayer;
  var Mashhad: MashhadStatic;
  var MashhadGuided: MashhadGuidedStatic;
}

export {};
