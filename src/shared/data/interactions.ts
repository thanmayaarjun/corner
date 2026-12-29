import type { ActionId, LoopId, MotionId, TriggerId } from '../types/world';

/** Everything an object can do in Play, in the words the editor uses. */
export const TRIGGERS: { id: TriggerId; name: string; walker?: boolean }[] = [
  { id: 'click', name: 'It’s clicked' },
  { id: 'enter', name: 'Someone steps on or in it', walker: true },
  { id: 'leave', name: 'Someone steps off it', walker: true },
  { id: 'near', name: 'Someone comes close', walker: true },
  { id: 'on', name: 'It turns on or opens' },
  { id: 'off', name: 'It turns off or closes' },
  { id: 'all', name: 'Everything it needs is on' },
  { id: 'start', name: 'Play begins' },
];
/** `target`: what the rule asks for besides the action itself. */
export const ACTIONS: { id: ActionId; name: string; target: 'object' | 'place' | 'none'; text?: string }[] = [
  { id: 'toggle', name: 'Switch on or off', target: 'object' },
  { id: 'on', name: 'Turn on or open', target: 'object' },
  { id: 'off', name: 'Turn off or close', target: 'object' },
  { id: 'show', name: 'Make it appear', target: 'object' },
  { id: 'hide', name: 'Make it disappear', target: 'object' },
  { id: 'collect', name: 'Collect it', target: 'object' },
  { id: 'say', name: 'Show a message', target: 'none', text: 'What should it say?' },
  { id: 'teleport', name: 'Take the player to', target: 'place' },
  { id: 'finish', name: 'Finish the game', target: 'none', text: 'You did it!' },
];
export const MOTIONS: { id: MotionId; name: string; amount?: { label: string; min: number; max: number; step: number; start: number; unit: string } }[] = [
  { id: 'none', name: 'Stays put' },
  { id: 'part', name: 'Moving part' },
  { id: 'swing', name: 'Swings open', amount: { label: 'Angle', min: -180, max: 180, step: 5, start: 90, unit: '°' } },
  { id: 'turn', name: 'Turns in place', amount: { label: 'Angle', min: -360, max: 360, step: 15, start: 90, unit: '°' } },
  { id: 'slide', name: 'Slides', amount: { label: 'Distance', min: -96, max: 96, step: 2, start: 24, unit: '' } },
  { id: 'rise', name: 'Rises or sinks', amount: { label: 'Height', min: -60, max: 60, step: 2, start: 24, unit: '' } },
];
export const LOOPS: { id: LoopId; name: string }[] = [
  { id: 'none', name: 'None' }, { id: 'spin', name: 'Spin' }, { id: 'bob', name: 'Float up and down' },
  { id: 'sway', name: 'Sway' }, { id: 'pulse', name: 'Pulse' }, { id: 'flicker', name: 'Flicker its light' },
];
