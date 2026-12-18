import type { ReactNode } from 'react';
import type { PappleNativeConfig } from '../hero-ui-native/types';

/**
 * Configuration object for PappleNativeProviderRaw
 *
 * @description
 * A subset of {@link PappleNativeConfig} containing only the configuration
 * options supported by the raw provider.
 */
export type PappleNativeConfigRaw = Pick<
  PappleNativeConfig,
  'textProps' | 'textInputProps' | 'animation' | 'devInfo' | 'isRTL'
>;

/**
 * Props for PappleNativeProviderRaw component
 *
 * @interface PappleNativeProviderRawProps
 *
 * @description
 * Props for the raw variant of the provider that includes only
 * a subset of functionality from {@link PappleNativeProviderProps}.
 */
export interface PappleNativeProviderRawProps {
  /**
   * Child components to render within the raw provider
   */
  children: ReactNode;

  /**
   * Configuration object for the raw provider
   *
   * @description
   * A subset of configuration options supported by the raw provider.
   * See {@link PappleNativeConfigRaw} for available options.
   */
  config?: PappleNativeConfigRaw;
}
