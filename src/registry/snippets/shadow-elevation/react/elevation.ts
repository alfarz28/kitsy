export const elevations = {
  xs: 'shadow-[0_1px_2px_0_rgb(9_9_11/0.05)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.05)]',
  sm: 'shadow-[0_0_0_1px_rgb(9_9_11/0.06),0_1px_3px_0_rgb(9_9_11/0.08)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_1px_3px_0_rgb(0_0_0/0.5)]',
  md: 'shadow-[0_0_0_1px_rgb(9_9_11/0.06),0_2px_4px_-1px_rgb(9_9_11/0.06),0_6px_16px_-4px_rgb(9_9_11/0.12)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_6px_16px_-4px_rgb(0_0_0/0.6)]',
  lg: 'shadow-[0_0_0_1px_rgb(9_9_11/0.06),0_4px_8px_-2px_rgb(9_9_11/0.08),0_16px_32px_-8px_rgb(9_9_11/0.18)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_16px_32px_-8px_rgb(0_0_0/0.7)]',
  xl: 'shadow-[0_0_0_1px_rgb(9_9_11/0.06),0_8px_16px_-4px_rgb(9_9_11/0.1),0_32px_64px_-16px_rgb(9_9_11/0.28)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_32px_64px_-16px_rgb(0_0_0/0.8)]',
} as const;

export type Elevation = keyof typeof elevations;

/** Suggested mapping so the scale stays meaningful: higher layers sit above lower ones. */
export const elevationFor = {
  input: 'xs',
  card: 'sm',
  dropdown: 'md',
  popover: 'lg',
  modal: 'xl',
} as const satisfies Record<string, Elevation>;
