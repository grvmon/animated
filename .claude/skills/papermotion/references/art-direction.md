# Art direction: sets, light, color, composition

## Sets are the strength: build them in layers

A rich set is 5–8 parallax layers, each simple:

| Depth | What | Notes |
| --- | --- | --- |
| backdrop | `fillGradient` sky, stars | Screen space. A lighter band near the horizon separates the land |
| 0.02–0.06 | sun or moon, clouds, a distant glow (the goal of the story) | Barely moves. Keep clouds off the moon (it reads as a bite) |
| 0.1–0.3 | hills (`drawRidge`), skyline (`building`), far trees | Take on the color of the air: low contrast, the sky's hue |
| 0.35–0.6 | trees, poles, houses, mid ridges | A band of mist (a gradient strip) between layers adds depth |
| 1 | ground, the cast, interactive props, physics, particles, rain with splashes | Full contrast and detail |
| 1.2–1.5 | foreground grass, branches, frames | Dark, low, blurred (`paper.layer` + `'blur(5px)'`). Never cover the key action |
| 2+ | near rain, dust | Sparse, faint, long streaks |

- Place each far layer's props around `cam.toLayer(actionX, depth)`.
- Things the character **touches** must be at depth 1 and physical. Examples:
  - grass bent by `pushers`;
  - a wire that sags (a `chain` with the character's weight added);
  - a jelly (`SoftBody`);
  - kelp (strands with a soft collider);
  - water that splashes (`Particles` + rings).

  Interactions are what make a set feel alive.
- Write your own `PropMaker`s for the set's identity (lamps, fences, signs, boats), and parameterize
  them.
- **Clear the background behind key moments**, e.g. `scatter`'s `avoid` ranges. A dark tree behind a
  character's head reads as a blob.

## Light

- **One light direction per shot:** `paper.light = { x, y }`, the direction the light travels. Rim light
  lands on the side facing the light, and the core shadow on the side away from it. All sheets follow
  it automatically.
- **Motivate the light.** It can come from a low sun behind, a street lamp, a bus door, the moon, or
  shafts under water. Glows and cones are `paper.layer(…, 'screen')` gradients. Rain drawn clipped to
  a light cone glints; that is where rain becomes dramatic.
- **Night:** fade the paper cut edge on far layers (`paper.edgeColor = 'rgba(…, 0.05)'`), or dark
  scenery turns into line art. Lit windows and bulbs sell the city.
- **Flashes** (lightning, a camera flash): `wash(ctx, '#fff', a, 'screen')` plus a brighter sky for a few
  frames, as a double flicker.

## Color and value

- **Pick a palette per set:** a dominant hue, an accent (usually the hero) and neutrals. The protagonist
  should be the most saturated or the highest-contrast element in the frame. For lifestyle characters
  walking across warm ivory/sandstone surfaces, dress them in deep, high-contrast "quiet luxury" tones
  (midnight navy `#1E2E3E`, wine burgundy `#7D2932`, emerald pine `#235347`, graphite `#2D3138`, sable `#8C4B2C`)
  with crisp ivory collar accents and matching top-down plan coats (`PlanFamily`) so they never wash into beige stone.
- **Aerial perspective:** far layers get closer to the sky color and lower in contrast. Near trees that
  are too dark or saturated compete with the character.
- **Tones inside masses:** a base, a lighter top plane and a darker underside. Those, plus rim and core
  shadow, beat any texture.
- **Grayscale or noir:** author in grays and add `grade(ctx, 'grayscale(1) contrast(1.1)')` as a safety
  net. Make contrast carry the drama (lamps, wet reflections, rim light on a dark silhouette), and don't
  let everything sink to black.

## Composition

- Make the subject a clear part of the frame, with its key action in frame and staged in profile.
- Put the horizon low in a wide shot for sky and loneliness, or high to show the ground.
- **Show the goal early.** A distant glow turns "running" into "running toward something".
- **Captions and titles need contrast** (dark text with a light glow on bright skies, and the reverse at
  night). Keep them away from busy areas.
- **Typography as paper:** heavy weights read best as cut paper (e.g. Montserrat 800). For editorial luxury explainers, pair `Cormorant Garamond` 700 headings (bump +4–6 px for fine serif x-height readability on mobile) with clean geometric sans `Manrope` 600–800 for descriptions and numeric specs, and `Josefin Sans` 400 (`#2B2D31`) for quiet unboxed brand marks (`index.html` preloads these).

## Vertical 9:16 & multi-scene continuity

- **Safe-area box first:** For `1080×1920` Reels/Shorts, keep all hero buildings, plans, props, labels, and cast inside the central safe rectangle (e.g. `X: 65–1015, Y: 269–1248`, `950×979`), leaving bottom caption/UI space free of vital details while still dressing `y > 1250` with grounded streets, foliage medians, or torn paper borders so the lower frame never reads as an empty gradient block.
- **Mobile header brand rail:** Place unboxed wordmarks just above the central box (e.g. `y ≈ 224` right-aligned inside `x = 1005`) below top OS/UI chrome (`0–165 px`), with a subtle paper-colored halo (`shadowBlur`) so they stay legible on phones without colliding with zoomed props.
- **Unify paper worlds across scenes:** Never snap from torn warm ivory paper (`#F6F1E8`) to dark striped planks on a cut. Carry shared border motifs (top-left deckle flap + botanical branch, bottom torn ivory edge + soft foliage hill) and tonal paper consistency across scenes so `tearWipe` and crossfades feel like turning pages inside one studio world.
- **One canonical architectural truth:** Reuse one parameterized plan/elevation function across exterior, brochure spread, room zoom, exclusion, wall expansion, whole-floor pull-back, and comparison cards. Never place exterior balconies on party walls adjacent to neighboring units in a later whole-floor pullback.

## Finishing

The order matters: layers → vignette → flash → `grade` → `grain` → fades → `letterbox`.
- `grain` at 0.05–0.15 gives a film or paper feel.
- `letterbox(ctx, 2.39)` gives cinema. Remember the visible band is only the middle 803 px.
- Fade in from black over about 0.7 s and fade out at the end.

## Close-ups

- Line weights are in world px, so they grow with zoom. Scale rim, shade and thin lines by about
  `zoom^-0.55` (the scene sets a `lens` factor on the characters). Scale rain width by `zoom^-0.65`.
- Blur the background (depth of field), and keep one strong shape behind the head (a light, a post).
- Faces need the detail pass (see characters.md). Keep strands and "wet marks" off the eyes.
- Protect the face in the staging too. Wind blowing hair across the face hides the performance; a
  headwind keeps it clear and reads as struggle.
