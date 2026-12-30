# Developing corner

Node 20.19 or newer.

```
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck, then production build into dist/
npm run preview    # serve the production build
npm run licenses   # rebuild public/licenses.txt (npm run build does this too)
```

## How it fits together

One document type, `World` (`src/shared/types/world.ts`), drives everything: the homepage room, sample worlds, the editor, the play view and downloaded files.

```
src/
  app/        Router, website layout, error page
  website/    Pages, components and styles for the site
  game/
    engine/   RoomEngine (Three.js), room shell, lighting, finishes, sky, RoomView (React wrapper)
    objects/  Voxel kit, mesher, asset definitions, registry
    editor/   Editor page, library, inspector, undo history
    interactions/  Rules core and each object's default behavior
    play/     Play view, play session, character, collision
    audio/    Sound effects and ambience
    dev/      Thumbnail baking (development only)
  shared/     Types, sample data, storage, design system, hooks
```

`website/` never imports `game/`, except for two things it loads only when needed: the homepage hero's `RoomView`, after a pre-rendered image, and the character dialog in Settings.

The way in is `/` (one screen), `/start` (furnished or empty), `/start/:room` (colors), then `/editor/new`. The first three hide the site header and footer, so they carry their own links.

The interface is frosted glass; the worlds and the logo stay voxels. The `--glass`, `--frost`, `--rim` and `--float` values in `base.css` make it. Their tints keep text readable over any world, so check contrast before thinning them. `Backdrop.tsx` draws the soft color behind the reading pages; the homepage and the two steps use `Ombre.tsx`, three very large glows that drift slowly. Give each `animation` its name in the same declaration: the build drops the timing from one without a name. Its colors are `--c1` to `--c3` in `website.css`, set per time of day. The homepage room uses the engine's `transparent` option so the blend shows around it. Cards on scrolling pages are see-through but not frosted, because a dozen live blurs is slow. Links pass `viewTransition` to fade between screens, and `glide()` does the same for a change within one. An element with `backdrop-filter` traps `position: fixed` children, so floating tips are rendered in `body`.

## Decisions

- **Plain Three.js instead of React Three Fiber.** `RoomEngine` receives whole documents through `setWorld()` and rebuilds only what changed. UI renders never touch the frame loop, and disposal is explicit.
- **Three.js is pinned to 0.180.** Later releases dropped the WebGL ambient occlusion pass (`GTAOPass`) that gives rooms their soft corners. Upgrading means moving to the WebGPU renderer's node passes, or owning a copy of the pass.
- **All objects are code.** Each asset draws into a `VoxelModel`. The mesher removes hidden faces, bakes corner shading and merges equal neighbours. Geometry is cached by asset and colours.
- **No tone mapping.** Colours render as authored, so the canvas blends into the page around it.
- **Frames are drawn on demand.** An idle editor uses no GPU time. Only the homepage sway draws continuously, and it pauses off-screen.
- **Undo stores document references.** Documents are immutable, so history shares unchanged data. Rapid edits to one control become one step.
- **No database, no accounts, nothing saved.** Worlds live in the page's memory (`src/shared/storage/projects.ts`) and are gone when the tab closes or reloads. Moving between pages keeps them, as long as links go through the router; a plain `<a href>` reloads the page and clears them. Downloading a `.corner` file is the only way to keep a world. The browser asks before leaving when there are changes that haven't been downloaded. localStorage holds the graphics, motion, sound and character choices only.
- **It is a static site.** `npm run build` makes `dist/`, which any web host can serve. The host must send unknown paths to `index.html` so direct links work.

## Editing objects

- `editor/EditorTools.ts` owns all pointer input over the room: preview, picking, dragging and handles. It draws outlines and handles through `RoomEngine.setOverlay`, after post-processing, so they never appear in thumbnails.
- `editor/placement.ts` decides where an object lands. It is pure geometry with no state, so change placement rules there.
- Tools never move meshes directly. They edit the document through `useEditor.editObjects(group, ids, change)` and the engine follows. A drag uses one `gesture:` group, so it is one undo step.
- Rotation is applied in YXZ order, so Y is always the plain turn around the upright axis.
- Recolored geometry is reference counted (`acquireGeometry` / `releaseGeometry`) and freed with its last user.

## Playing a world

Editing and playing share one document and one engine. `play/PlaySession.ts` brings a world to life and never changes the document, so leaving Play or starting again always returns to what was built.

- `interactions/logic.ts` is the rules core. Every object is on or off, visible or not, collected or not. Rules read "when this happens, do that, to this object". It has no rendering and no clock, so it runs in Node tests, and a visual logic editor can be built on the same rules. Rules that trigger each other are stopped by depth, step and timer limits.
- Triggers and actions are a closed list in `shared/data/interactions.ts`, with the wording the editor shows. A world file can only pick from it. Never add an action that runs text from a world as code.
- `interactions/behavior.ts` holds defaults, such as a door opening when clicked. Read behavior through `playOf(object)`, not `object.play`, which holds only the person's changes.
- Moving parts (door leaves, lids, levers) are drawn in `moving` on the asset, separately from `build`. The editor draws both as one mesh; Play splits them.
- `play/collision.ts` fills a one-voxel grid from the real models, so archways and stairs need no setup. `STEP` is the highest climb. Tall Nature assets can't be stood on, because foliage works like a staircase.
- Assets marked `helper` (Trigger Zone, Start Point) show in the editor only.
- Add a trigger: `TriggerId`, `TRIGGERS`, then call `logic.trigger()` from the session. Add an action: `ActionId`, `ACTIONS`, then a case in `Logic.run`.

### The character

`shared/data/character.ts` lists every hairstyle, garment, hat and color, and `readCharacter()` checks what comes back from storage. `objects/figure.ts` draws them, for the game, the dialog's preview and the Start Point. A visitor's own character is used in every world. Until they make one, the colors of the world's Start Point apply. To add a hat, add it to `HATS` with its label, then draw it in `figure.ts`.

`npm test` runs the rules, consent and character tests. In development, `window.cornerPlay` is the running session. Browsers don't draw frames in background tabs, so the world stands still there.

## Materials, light and sky

- `engine/finishes.ts` owns object materials. An object without `material` uses the shared matte set, which is cheapest. Any other finish gets a `MeshStandardMaterial`, shared by every object with the same values and reference counted.
- Reflections come from one neutral studio environment. `RoomEngine.applyLighting` dims them to match the room, otherwise metal looks lit at night.
- `engine/lighting.ts` holds the presets. `environment.light` stores only what the person changed on top of a preset, and choosing another preset clears it.
- `lightOf(object)` decides whether an object gives off light: its own `light` setting first, then the asset's built-in lamp. Only the first `MAX_LAMPS` (8) are lit, because every light costs time on every pixel.
- `engine/sky.ts` paints skies onto a small canvas with hard pixels, tinted from the background color.

## Performance

- **Batching.** `RoomEngine.syncBatches` draws objects with the same geometry and finish as one `InstancedMesh`. Their own meshes still exist for picking and bounds, but sit on the `BATCHED` layer, which the camera skips. Aim with `roomRay` (`engine/layers.ts`), because a plain `Raycaster` misses them. Anything that animates on its own must be named in `keepApart`.
- **Shadows** are redrawn only when `shadowsStale` is set. Set it whenever something that casts a shadow moves.
- **`ScenePass`** renders the antialiased scene and ambient occlusion in one step. Separate passes copied the multisampled buffers each time, which cost more than the effect.
- **Auto quality** lowers sharpness first, then effects.
- **Closing a view.** `RoomEngine.dispose()` puts the canvas back on the page before disposing `OrbitControls`. The controls find their key listener through the canvas, and a leftover listener keeps the whole engine in memory. Keep that order.
- **Lost graphics.** `RoomView` rebuilds the engine after a lost WebGL context, up to 3 times, then shows a button.

## Sound

`audio/sounds.ts` builds every sound from Web Audio oscillators and noise. `playSound(id, pan)` is safe to call at any time: it does nothing when muted or before the first click or key press, which browsers require. `setAmbience` controls the water and fire loops. Add a sound by adding its id and recipe, then map assets to it in `soundOf`.

## Accessibility

- `editor/EditorFeedback.tsx` watches the document and adds sounds, the landing bounce, announcements and focus after deleting. Tools don't do this themselves.
- Panels keep the brand colors in every world. `panelTheme.ts` only picks a readable color for what sits straight on a world's background, such as the play title.
- Single-key shortcuts must check `letterKeys` in the preferences, because WCAG 2.1.4 requires a way to turn them off.
- In Play, "Things you can use" appears on keyboard focus and calls the same `act()` as a click.
- Icon-only buttons need an `aria-label`, including those whose text is hidden only on phones.
- To audit, run `npm install --no-save axe-core` and call `axe.run()` in the page.

## Colors

The five brand colors are at the top of `shared/styles/base.css`: sky `#a6c9dd`, wine `#68002c`, pink `#e098ac`, cream `#fff8d5` and cocoa `#441910`. Pink is only a background or an accent: cream text on it, or pink text on cream, is too faint to read. Everything else in the interface is one of them, or a blend of two. Pages are cream, bars and text are cocoa, and the main button is pink with cocoa text. On the pink evening homepage it turns wine. Wine and cocoa are almost equally dark, so hover states on cocoa use the `--lift` blend. Objects and worlds use any color they like.

## Legal pages and consent

- `shared/data/legal.ts` holds the owner's name, contact (a web page or an email), governing law and host. While any is empty, the pages say they are drafts, show the gaps, and the production build warns.
- The Privacy Policy describes what the code does. Update it whenever the site starts storing or sending anything new.
- **Never add a third-party script to `index.html`.** List it in `OPTIONAL_SCRIPTS` in `shared/consent/consent.ts`. It then stays unloaded until the visitor agrees, and the banner, Settings and Privacy Policy pick it up. The list is empty today, so there is no banner.
- Pictures are renders of our own models, and icons and sounds are made in code. Fonts are self-hosted under the SIL Open Font License. `scripts/licenses.mjs` collects the notices of everything that ships.

## Units and placement

One unit is one voxel. The interior spans -48 to 48 on X and Z, with the floor at Y=0. The left wall is at X=-48 and the right wall at Z=-48. Models face +Z, so turn wall items 90° for the left wall. Floor assets have their origin at bottom centre; wall assets at the bottom centre of the back face.

## Adding an object

1. Add a definition to a file in `src/game/objects/assets/`. `rug-lattice` and `lamp-table` are short examples. Furniture also needs a `group` for the library's filter; `piece('Kitchen')` in `assets/kit.ts` sets it.
2. With `npm run dev` running, open `/dev/bake?only=assets`. It renders every thumbnail into `public/thumbnails/assets/`.

After changing a sample world, the homepage room, a lighting preset or a model used in one, open `/dev/bake?only=worlds`. The bake page and its write endpoint don't exist in production builds.

## World format

`schemaVersion` is 1. `parseWorld()` in `src/shared/storage/worldSchema.ts` validates everything read from storage: it repairs small problems, rejects files from newer versions, and runs `MIGRATIONS` in order. For a breaking change, raise `SCHEMA_VERSION` and add a migration.

Stages 3 and 4 added optional fields only, so the version stayed at 1 and older worlds open unchanged:

| Field | Meaning |
| --- | --- |
| `environment.sky` | Sky behind the room. Missing means a plain color |
| `environment.light` | Changes on top of the lighting preset |
| `object.material` | `roughness`, `metalness`, `opacity`, `glow`. Missing means matte |
| `object.light` | `on`, `color`, `brightness`. Missing means the asset's own lamp, if it has one |
| `object.play` | `rules`, `motion`, `loop`, `startOn`, `resetAfter`, `solid`. Anything missing uses the asset's default |
| `world.play` | `walk: false` turns the character off. `reach: 'near'` means things must be close to use |

Numbers are clamped to safe ranges, unknown values are dropped, and duplicate object ids are replaced. A world may hold up to 4000 objects, each with up to 24 rules. Copying objects goes through `copyObjects()`, which points rules at the copies.

## World files

A `.corner` file is JSON:

```json
{ "format": "corner-world", "fileVersion": 1, "world": { } }
```

`world` is the document above. `src/shared/storage/worldFile.ts` reads and writes these files. An imported file is untrusted: it may be at most 8 MB, it goes through `parseWorld()`, and it always gets a new id so it can't replace an open world. Files hold data only, never code. The site was called ROOMSCAPE at first, so files with the `.roomscape` ending and `roomscape-world` format still open. Raise `fileVersion` only if the wrapper changes.

## Hosting

This is a single-page app, so the host must serve `index.html` for unknown paths. Vite's dev and preview servers already do, and `vercel.json` does it on Vercel. Paths under `assets/` and `thumbnails/`, and any path ending in a file extension, still return a real 404.

`vercel.json` also sends the security headers. The Content Security Policy only allows files from the site itself, so an outside script, font or image is blocked until its address is added there, including anything listed in `OPTIONAL_SCRIPTS`. `npm run preview` sends the same headers; the dev server doesn't.
