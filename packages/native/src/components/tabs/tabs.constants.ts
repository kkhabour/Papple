import type { WithSpringConfig } from 'react-native-reanimated';

export const DISPLAY_NAME = {
  ROOT: 'PappleNative.Tabs.Root',
  LIST: 'PappleNative.Tabs.List',
  LIST_BACKGROUND: 'PappleNative.Tabs.ListBackground',
  SCROLL_VIEW: 'PappleNative.Tabs.ScrollView',
  TRIGGER: 'PappleNative.Tabs.Trigger',
  LABEL: 'PappleNative.Tabs.Label',
  INDICATOR: 'PappleNative.Tabs.Indicator',
  SEPARATOR: 'PappleNative.Tabs.Separator',
  CONTENT: 'PappleNative.Tabs.Content',
} as const;

export const DEFAULT_INDICATOR_SPRING_CONFIG: WithSpringConfig = {
  stiffness: 1200,
  damping: 120,
};
