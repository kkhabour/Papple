import type { SheetDetent } from '@lodev09/react-native-true-sheet';

/**
 * Display names for BottomSheet components
 */
export const DISPLAY_NAME = {
  ROOT: 'PappleNative.BottomSheet.Root',
  CONTENT: 'PappleNative.BottomSheet.Content',
  HEADER: 'PappleNative.BottomSheet.Header',
  BODY: 'PappleNative.BottomSheet.Body',
  FOOTER: 'PappleNative.BottomSheet.Footer',
  CLOSE: 'PappleNative.BottomSheet.Close',
  TITLE: 'PappleNative.BottomSheet.Title',
  DESCRIPTION: 'PappleNative.BottomSheet.Description',
};

/**
 * Detents used when `BottomSheet` gets none: size the sheet to its content.
 */
export const DEFAULT_DETENTS: SheetDetent[] = ['auto'];

/**
 * Thrown when `@lodev09/react-native-true-sheet` is not installed.
 */
export const MISSING_PACKAGE_ERROR =
  'BottomSheet requires @lodev09/react-native-true-sheet. Install it to use BottomSheet or presentation="bottom-sheet".';
