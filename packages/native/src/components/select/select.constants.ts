/**
 * Display names for the Select components
 */
export const DISPLAY_NAME = {
  ROOT: 'PappleNative.Select.Root',
  TRIGGER: 'PappleNative.Select.Trigger',
  TRIGGER_BACKGROUND: 'PappleNative.Select.TriggerBackground',
  VALUE: 'PappleNative.Select.Value',
  PORTAL: 'PappleNative.Select.Portal',
  OVERLAY: 'PappleNative.Select.Overlay',
  CONTENT: 'PappleNative.Select.Content',
  CONTENT_BACKGROUND: 'PappleNative.Select.ContentBackground',
  ITEM: 'PappleNative.Select.Item',
  ITEM_LABEL: 'PappleNative.Select.ItemLabel',
  ITEM_DESCRIPTION: 'PappleNative.Select.ItemDescription',
  ITEM_INDICATOR: 'PappleNative.Select.ItemIndicator',
  LIST_LABEL: 'PappleNative.Select.ListLabel',
  CLOSE: 'PappleNative.Select.Close',
  TRIGGER_INDICATOR: 'PappleNative.Select.TriggerIndicator',
  CHEVRON_DOWN_ICON: 'PappleNative.Select.ChevronDownIcon',
} as const;

/**
 * Default icon size for the indicator
 */
export const DEFAULT_ICON_SIZE = 16;

/**
 * Spring configuration for indicator animation
 */
export const INDICATOR_SPRING_CONFIG = {
  damping: 140,
  stiffness: 1000,
  mass: 4,
};

/**
 * Default offset from trigger element
 */
export const DEFAULT_OFFSET = 8;

/**
 * Default alignment offset
 */
export const DEFAULT_ALIGN_OFFSET = 0;

/**
 * Default screen edge insets
 */
export const DEFAULT_INSETS = {
  top: 12,
  bottom: 12,
  left: 12,
  right: 12,
};
