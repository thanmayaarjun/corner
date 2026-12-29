# corner

Build tiny voxel worlds in your browser, turn them into games, and walk around inside.

![A furnished voxel bedroom with a clover rug, ivy and a sleeping cat](public/thumbnails/worlds/sample-clover-bedroom.webp)

There are no accounts, no database and no tracking. Worlds live in the browser tab and are gone when it closes, unless you download them.

## What you can do

- **Build** with 299 objects, 179 of them furniture. Move, turn, resize and recolor them, change their material, or make them glow.
- **Set the scene** with color themes, wall and floor patterns, lighting and skies.
- **Make it playable** with rules such as "when this lever is pulled, open that door".
- **Walk around** as a small character who climbs stairs, collects things and uses teleporters.
- **Make the character yours** with hairstyles, clothes, hats, wings and any color you like.
- **Start from a sample.** There are 11 worlds to explore or remix, including two short games.
- **Keep your work** as a `.corner` file, or export a picture.

| Pocket Change | Toadstool Hollow |
| --- | --- |
| ![A garden with a bridge, stairs, a teleporter and floating coins](public/thumbnails/worlds/sample-pocket-change.webp) | ![A night-time room with glowing toadstools](public/thumbnails/worlds/sample-toadstool-hollow.webp) |

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer (20.19 also works).

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site for development |
| `npm run build` | Checks types and builds the site into `dist/` |
| `npm run preview` | Serves the built site |
| `npm test` | Runs the tests for game rules, cookie consent and character choices |

## Put it online

`npm run build` makes a static site, so any static web host can serve `dist/`. Two things to set up:

1. The site expects to be at the root of its address, not in a subfolder.
2. The host must serve `index.html` for unknown paths, so direct links work.

On Vercel, `vercel.json` handles the second one and sends the security headers. On another host, copy both from that file.

Before publishing, fill in `src/shared/data/legal.ts`. The Privacy Policy, Terms and Accessibility Statement are marked as drafts until you do, and they should be read by a lawyer.

## How it's made

React, TypeScript, Three.js, Zustand and Vite. Every object is drawn by code, and every sound is synthesized in the browser, so there are no 3D model or audio files.

- [DEVELOPMENT.md](DEVELOPMENT.md) explains how the code fits together and how to add objects.
- [TODO.md](TODO.md) lists what is done, known limits and ideas.

## Accessibility

The goal is WCAG 2.1 AA. Building and playing work from the keyboard, and motion, sound and single-key shortcuts can be turned off in Settings. It has been checked with an automated tool, not yet with a real screen reader.

## License

No license has been chosen for this code, so all rights are reserved. Fonts and libraries keep their own licenses, listed in [public/licenses.txt](public/licenses.txt).
