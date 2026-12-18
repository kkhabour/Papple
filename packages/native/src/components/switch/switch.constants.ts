import { Easing } from 'react-native-reanimated';

export const DISPLAY_NAME = {
  SWITCH_ROOT: 'PappleNative.Switch.Root',
  SWITCH_THUMB: 'PappleNative.Switch.Thumb',
  SWITCH_START_CONTENT: 'PappleNative.Switch.StartContent',
  SWITCH_END_CONTENT: 'PappleNative.Switch.EndContent',
  SWITCH_BACKGROUND: 'PappleNative.Switch.Background',
} as const;

export const ANIMATION_DURATION = 175;
export const ANIMATION_EASING = Easing.bezier(0.25, 0.1, 0.25, 1);

export const DEFAULT_TIMING_CONFIG = {
  duration: ANIMATION_DURATION,
  easing: ANIMATION_EASING,
};

export const DEFAULT_SPRING_CONFIG = {
  damping: 120,
  stiffness: 1600,
  mass: 2,
};

export const DEFAULT_THUMB_WIDTH = 28;

export const DEFAULT_THUMB_LEFT = 2;
