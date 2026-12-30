# TODO

## Done: Stage 1, website and 3D foundation

- [x] Homepage, Explore, My Worlds, Settings, 404
- [x] Routing with direct links and refresh; editor and play are full-screen
- [x] Design system, responsive layouts, reduced motion
- [x] Three.js engine: orbit, pan, zoom, camera presets, shadows, ambient occlusion, glow
- [x] 97 original voxel objects and 9 sample worlds
- [x] Editor shell: searchable library, room inspector, toolbar, keyboard shortcuts

Pulled forward because Stage 1 pages depend on them:

- [x] Thumbnails, rename, duplicate, delete (My Worlds)
- [x] Undo and redo for room edits
- [x] Themes, wall and floor patterns, lighting presets

## Done: Stage 2, functional editor

- [x] Placement by click, by dragging out of the library, or by keyboard; live preview; lands on the floor, furniture, shelves or walls
- [x] Click to select, shift-click and ⌘A for several, outlines for hover and selection
- [x] Free dragging plus move, rotate (15° steps) and scale (0.1 steps) handles, for one object or a group
- [x] Object panel: name, position, rotation, scale, colors, visible, locked; object list in the Room panel
- [x] Duplicate, delete, quarter turn, drop, nudge, focus, snap to grid
- [x] Everything goes through undo and redo

## Done: Stage 3, creation and customization

- [x] Material finishes, plus roughness, metalness, transparency and glow, for one object or several
- [x] Any object can give off light, with its own color and brightness
- [x] Sun, daylight, lamp, glow and shadow controls on top of the lighting presets
- [x] Skies: clouds, stars and sunset
- [x] 57 more objects (154 in total) and the Copper Kitchen sample
- [x] Download a world and open it again, with imported files checked first
- [x] Save a picture of the room as PNG
- [x] Search and sort in My Worlds

## Done: Stage 4, playable experiences

- [x] A character that walks, climbs stairs and is stopped by walls and furniture
- [x] Rules: 8 triggers, 9 actions, conditions, delays and once-only
- [x] Choose what a rule acts on by clicking it in the room
- [x] Doors, chests, levers, switches, buttons, plates and pickups work without setup
- [x] Movements and looping animations with editable speed, size and time
- [x] Wall with Door, Portcullis, Trigger Zone and Start Point (158 objects in total)
- [x] Two sample games: Five Switches and Pocket Change
- [x] Unit tests for the rules

## Done: Stage 5, a plain website

Replaces the planned online community, by choice: no database, no login, nothing saved.

- [x] Worlds stay in memory until the tab is closed or reloaded
- [x] Download button in the editor, and a browser warning before losing changes
- [x] Accounts, profiles and community page removed
- [x] Building prompts moved to the homepage

## Done: Stage 6, final polish

- [x] Sound: 32 effects plus water and fire, with mute and volume; all made in code, no audio files
- [x] Repeated objects are drawn together, shadows update only when something moves, ambient occlusion costs less
- [x] Auto quality lowers sharpness before it turns effects off
- [x] 3D views are fully freed when leaving a page (camera controls used to keep every one in memory)
- [x] Landing bounce, and pickups that shrink away and pop back
- [x] The character shows through furniture as a pixel pattern
- [x] Building and playing work from the keyboard, with spoken announcements
- [x] The play title stays readable on any background color
- [x] Layouts for phones held upright and sideways
- [x] The 3D view restarts after a graphics failure, and the error page offers worlds for download
- [x] Objects can't be lost under the floor with the handles or keys

## Done: new name, colors and legal pages

- [x] Renamed to corner with a new logo, icon and five-color palette
- [x] Privacy Policy, Terms of Service and Accessibility Statement
- [x] Consent system that holds back optional scripts until someone agrees
- [x] Copyright notice and license notices for fonts and libraries
- [x] Single-key shortcuts can be turned off

## Done: more furniture and a custom character

- [x] 141 more pieces of furniture (299 objects in total), with a filter for seating, beds, tables, storage, kitchen, bathroom and leisure
- [x] Character dialog in Play, Settings and the editor: hair, clothes, hats, faces, things to wear on the back, and colors
- [x] The homepage opens at night
- [x] Building prompts and the list of world kinds removed from the homepage

## Done: simpler way in

- [x] The homepage is one screen: the room, the name and two buttons
- [x] Two quick picks, room then colors, lead from there to the editor
- [x] New five-color palette: Crystal Blue, Beet Red, Sea Pink, Lemon Icing and Rum Raisin

## Done: glass look

- [x] Frosted glass for bars, cards, panels and dialogs
- [x] A slow ombre of two to three palette colors behind the homepage and the two steps
- [x] Screens fade into each other, cards glide in, and buttons respond softly
- [x] Reduced motion switches the movement off, and reduced transparency makes the glass solid

## Before publishing

- [ ] Fill in `src/shared/data/legal.ts`
- [ ] Have a lawyer read the legal pages
- [ ] Check that the name corner is free to use as a trademark and domain

## Later

- [ ] Timeline for animations with several steps
- [ ] Preview movement without leaving the editor
- [ ] Visual logic editor on top of the current rules

## Known limits

- Reloading or closing the tab clears every world that wasn't downloaded. Some phone browsers skip the warning.
- Objects can overlap. Placement keeps things inside the room but doesn't check for collisions.
- Handles and number fields can move things outside the room on purpose, and number fields can put them under the floor; only dragging and placing are kept inside.
- Touch has no multi-select yet.
- Metal reflects a neutral studio, not the room around it.
- Overlapping see-through objects can draw in the wrong order from some angles.
- There is one player and no jumping. Progress in a game isn't saved.
- Lamps don't cast shadows, and only the first 8 in a world give off light.
- Speed was measured on one Mac only, up to 400 objects. Phones and older laptops were tested by screen size, not on real devices.
- Accessibility was checked with axe and by keyboard, not with a real screen reader.
- Only the rules, consent and character choices have automated tests. Rendering, the editor and walking are checked by hand.
