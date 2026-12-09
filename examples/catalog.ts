import type { Stage } from '../src';

/** Builds a scene's stage on a canvas; URL params allow per-scene options. */
export type MakeStage = (canvas: HTMLCanvasElement, params: URLSearchParams) => Stage;

/**
 * Every scene in this project, by name. Scenes load lazily, so this list can be read anywhere
 * (the player, the render script) without pulling in the scenes themselves. Register new ones here.
 */
export const EXAMPLES: Record<string, () => Promise<MakeStage>> = {
  hello: async () => {
    const { HelloScene } = await import('./hello/main');
    return canvas => new HelloScene(canvas);
  },
  boat: async () => {
    const { BoatScene } = await import('./boat/main');
    return canvas => new BoatScene(canvas);
  },
  'dog-storybook': async () => {
    const { DogStorybookScene } = await import('./dogs/scenes');
    return canvas => new DogStorybookScene(canvas);
  },
  'dog-noir': async () => {
    const { DogNoirScene } = await import('./dogs/scenes');
    return canvas => new DogNoirScene(canvas);
  },
  'dog-shadow': async () => {
    const { DogShadowScene } = await import('./dogs/scenes');
    return canvas => new DogShadowScene(canvas);
  },
  'dog-vellum': async () => {
    const { DogVellumScene } = await import('./dogs/scenes');
    return canvas => new DogVellumScene(canvas);
  },
  'dog-cosmic': async () => {
    const { DogCosmicScene } = await import('./dogs/scenes');
    return canvas => new DogCosmicScene(canvas);
  },
  'dog-winter': async () => {
    const { DogWinterScene } = await import('./dogs/scenes');
    return canvas => new DogWinterScene(canvas);
  },
  'ak-storybook': async () => {
    const { AkStorybookScene } = await import('./acrenkey/scenes');
    return canvas => new AkStorybookScene(canvas);
  },
  'ak-noir': async () => {
    const { AkNoirScene } = await import('./acrenkey/scenes');
    return canvas => new AkNoirScene(canvas);
  },
  'ak-shadow': async () => {
    const { AkShadowScene } = await import('./acrenkey/scenes');
    return canvas => new AkShadowScene(canvas);
  },
  'ak-scene1': async () => {
    const { Scene1Stage } = await import('./acrenkey/Scene1Stage');
    return canvas => new Scene1Stage(canvas);
  },
  'ak-vellum': async () => {
    const { HniVellumScene } = await import('./acrenkey/hniVellum');
    return canvas => new HniVellumScene(canvas);
  },
  'three-areas': async () => {
    const { ThreeAreasStage } = await import('./three-areas/ThreeAreasStage');
    return canvas => new ThreeAreasStage(canvas);
  },
  'ak-cosmic': async () => {
    const { AkCosmicScene } = await import('./acrenkey/scenes');
    return canvas => new AkCosmicScene(canvas);
  },
  'ak-winter': async () => {
    const { AkWinterScene } = await import('./acrenkey/scenes');
    return canvas => new AkWinterScene(canvas);
  },
};
