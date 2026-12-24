/** Frontier Studio design tokens. This is the one file to change to apply your own design system.
 *  Everything else refers to these names, never to a colour, font or radius directly. */
export interface Ink { /** background of a finished print */ deep: string; mid: string; light: string; paper: string }

export const inks: Record<string, Ink> = {
  slow:   { deep: "#b23a0c", mid: "#f0793b", light: "#ffc08f", paper: "#fff3ea" },
  rework: { deep: "#6b5100", mid: "#d9a514", light: "#f7d979", paper: "#fff9e6" },
  find:   { deep: "#17603a", mid: "#3aa565", light: "#a6dfb6", paper: "#eefaf0" },
  wait:   { deep: "#0a5567", mid: "#2a9db8", light: "#a5dce8", paper: "#ebf9fc" },
  risk:   { deep: "#2b3aa3", mid: "#6b7cf0", light: "#bcc6ff", paper: "#f1f3ff" },
  blind:  { deep: "#872a72", mid: "#cf62b5", light: "#f2b8e2", paper: "#fdf0f9" },
};
export const pencil = "#3a3a40";

const shared = {
  "--font": '"Avenir Next","Segoe UI Variable Text","Segoe UI",system-ui,sans-serif',
  "--display": '"Avenir Next","Segoe UI Variable Display","Segoe UI",system-ui,sans-serif',
  "--r": "8px", "--rs": "5px",
  "--ease": "cubic-bezier(.2,.85,.25,1)",
};
export const lightsDown = {
  ...shared, "color-scheme": "dark",
  "--wall": "#19191b", "--wall-lit": "#3b393d", "--panel": "#222225", "--raised": "#2d2d31", "--line": "#414147",
  "--ink": "#f4f3f0", "--muted": "#b3b2b0", "--action": "#f4f3f0", "--on-action": "#19191b",
  "--lamp": "#e59be0", "--lamp-off": "#4b4a50", "--focus": "#e59be0", "--late": "#ff9d77", "--good": "#85d6a2",
  "--shade": "0 10px 22px rgba(0,0,0,.5)",
};
export const lightsUp: typeof lightsDown = {
  ...shared, "color-scheme": "light",
  "--wall": "#dedddb", "--wall-lit": "#f7f6f4", "--panel": "#ffffff", "--raised": "#f1f0ee", "--line": "#cfcecb",
  "--ink": "#1a1a1c", "--muted": "#5b5a5e", "--action": "#1a1a1c", "--on-action": "#ffffff",
  "--lamp": "#8a2f9e", "--lamp-off": "#c6c5c2", "--focus": "#6a2a9c", "--late": "#a13a0c", "--good": "#1c6b3a",
  "--shade": "0 8px 18px rgba(40,38,36,.24)",
};
