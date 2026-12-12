/** Build-time configuration (Vite env). Isolated here so tests can substitute it. */
export const CONTACT_ENDPOINT: string | undefined = import.meta.env.VITE_CONTACT_ENDPOINT || undefined;

export const PATHFINDING_URL: string =
  import.meta.env.VITE_PATHFINDING_URL || 'https://master.d2tk2bxuh1d43n.amplifyapp.com/';

export const MINESWEEPER_URL: string =
  import.meta.env.VITE_MINESWEEPER_URL || 'https://master.d2h1ss9oz1hikk.amplifyapp.com/';

export const IS_DEV: boolean = import.meta.env.DEV;
