export const UI_THEMES = ["paper", "cosmos"] as const;
export type UiTheme = (typeof UI_THEMES)[number];
