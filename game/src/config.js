// config.js — table geometry, palette and duel constants for Tide & Ember.
export const W = 1280;
export const H = 720;

export const LANES = [430, 645, 860];       // lane centre x positions
export const OPP_ROW_Y = 234;               // opponent board row centre y
export const YOU_ROW_Y = 416;               // player board row centre y
export const BOARD_W = 132;
export const BOARD_H = 170;
export const HAND_W = 148;
export const HAND_H = 200;
export const HAND_Y = 608;

export const START_LIFE = 20;
export const MAX_MANA = 6;
export const START_HAND = 4;
export const MAX_HAND = 7;

export const INK = '#f4ead2';
export const INK_DIM = '#c9bda0';
export const BRASS = '#d9a84e';
export const PANEL = 'rgba(10, 26, 30, 0.88)';
export const PANEL_EDGE = 'rgba(217, 168, 78, 0.55)';

export const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';
export const TITLE_FONT = 'Georgia, "Times New Roman", serif';

export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function lerp(a, b, t) { return a + (b - a) * t; }
