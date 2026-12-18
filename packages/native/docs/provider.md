# PappleNativeProvider

Configure Papple Native provider with text, text input, animation, toast, and layout direction settings

## Overview

The provider serves as the main entry point for Papple Native, wrapping your application with essential contexts and configurations:

- **Safe Area Insets**: Automatically handles safe area insets updates via `SafeAreaListener` and syncs them with Uniwind for use in Tailwind classes (e.g., `pb-safe-offset-3`)
- **Text Configuration**: Global text component settings for consistency across all Papple components
- **Text Input Configuration**: Global text input settings for consistency across all Papple input components
- **Animation Configuration**: Global animation control to disable all animations across the application
- **Toast Configuration**: Global toast system configuration including insets, default props, and wrapper components
- **Layout Direction**: Global right-to-left flag used by component logic that runs in JavaScript instead of styles
- **Portal Management**: Handles overlays, modals, and other components that render on top of the app hierarchy

## Basic Setup

Wrap your application root with the provider:

```tsx
import { PappleNativeProvider } from 'papple-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PappleNativeProvider>{/* Your app content */}</PappleNativeProvider>
    </GestureHandlerRootView>
  );
}
```

## Configuration Options

The provider accepts a `config` prop with the following options:

### Text Component Configuration

Global settings for all Text components within Papple Native. These props are carefully selected to include only those that make sense to configure globally across all Text components in the application:

```tsx
import { PappleNativeProvider } from 'papple-native';
import type { PappleNativeConfig } from 'papple-native';

const config: PappleNativeConfig = {
  textProps: {
    // Disable font scaling for accessibility
    allowFontScaling: false,

    // Auto-adjust font size to fit container
    adjustsFontSizeToFit: false,

    // Maximum font size multiplier when scaling
    maxFontSizeMultiplier: 1.5,

    // Minimum font scale (iOS only, 0.01-1.0)
    minimumFontScale: 0.5,
  },
};

export default function App() {
  return (
    <PappleNativeProvider config={config}>
      {/* Your app content */}
    </PappleNativeProvider>
  );
}
```

### Text Input Component Configuration

Global settings for all TextInput-based components within Papple Native (e.g. Input, TextArea, SearchField, InputGroup, InputOTP). These props are carefully selected to include only those that make sense to configure globally across all inputs in the application:

```tsx
import { PappleNativeProvider } from 'papple-native';
import type { PappleNativeConfig } from 'papple-native';

const config: PappleNativeConfig = {
  textInputProps: {
    // Respect Text Size accessibility settings
    allowFontScaling: false,

    // Maximum font size multiplier when allowFontScaling is enabled
    maxFontSizeMultiplier: 1.5,
  },
};

export default function App() {
  return (
    <PappleNativeProvider config={config}>
      {/* Your app content */}
    </PappleNativeProvider>
  );
}
```

<Callout type="info">
  **Note**: These props are applied as defaults. Any prop passed directly to an individual input component overrides the corresponding global value.
</Callout>

### Animation Configuration

Global animation configuration for the entire application:

```tsx
const config: PappleNativeConfig = {
  // Disable all animations across the application (cascades to all children)
  animation: 'disable-all',
};
```

<Callout type="warning">
  **Note**: When set to `'disable-all'`, all animations across the application will be disabled. This is useful for accessibility or performance optimization.
</Callout>

### Developer Information Configuration

Control developer-facing informational messages displayed in the console:

```tsx
const config: PappleNativeConfig = {
  devInfo: {
    // Disable styling principles information message
    stylingPrinciples: false,
  },
};
```

<Callout type="info">
  **Note**: By default, informational messages are enabled. Set `stylingPrinciples: false` to disable the styling principles message that appears in the console during development.
</Callout>

### Toast Configuration

Configure the global toast system including insets, default props, and wrapper components. You can also disable the toast provider entirely:

**Option 1: Disable Toast Provider**

```tsx
const config: PappleNativeConfig = {
  // Disable toast provider entirely
  toast: false,
  // or
  toast: 'disabled',
};
```

<Callout type="info">
  **Note**: When toast is disabled (`false` or `'disabled'`), the `ToastProvider` will not be rendered, and toast functionality will not be available in your application.
</Callout>

**Option 2: Configure Toast Provider**

```tsx
import { KeyboardAvoidingView } from 'react-native';

const config: PappleNativeConfig = {
  toast: {
    // Global toast configuration (used as defaults for all toasts)
    defaultProps: {
      variant: 'default',
      placement: 'top',
      isSwipeable: true,
      animation: true,
    },
    // Insets for spacing from screen edges (added to safe area insets)
    insets: {
      top: 0, // Default: iOS = 0, Android = 12
      bottom: 6, // Default: iOS = 6, Android = 12
      left: 12, // Default: 12
      right: 12, // Default: 12
    },
    // Maximum number of visible toasts before opacity starts fading
    maxVisibleToasts: 3,
    // Optional: maximum number of toasts kept at once; older ones are dismissed
    // maxToasts: 1,
    // Custom wrapper function to wrap the toast content
    contentWrapper: (children) => (
      <KeyboardAvoidingView
        behavior="padding"
        keyboardVerticalOffset={24}
        className="flex-1"
      >
        {children}
      </KeyboardAvoidingView>
    ),
  },
};
```

### Layout Direction Configuration

Tell Papple Native components which layout direction they render in:

```tsx
import { I18nManager } from 'react-native';

const config: PappleNativeConfig = {
  isRTL: I18nManager.isRTL,
};
```

Components mirror themselves with Yoga logical properties (`start`/`end`), so most of the UI flips on its own. This flag only covers logic that runs in JavaScript, such as `Slider` gesture deltas and popover `start`/`end` alignment.

<Callout type="info">
  **Note**: `isRTL` defaults to `I18nManager.isRTL`. Set it only when your app renders in a direction that differs from the global RTL state.
</Callout>

To override the direction for a subtree, wrap it with `LayoutDirectionScope`, together with Uniwind's `LayoutDirection` for the `rtl:` variants and a `direction` style for Yoga layout:

```tsx
<LayoutDirection rtl={false}>
  <View className="flex-1" style={{ direction: 'ltr' }}>
    <LayoutDirectionScope isRTL={false}>
      {children}
      <PortalHost name="preview" />
    </LayoutDirectionScope>
  </View>
</LayoutDirection>
```

<Callout type="warning">
  **Note**: Portalled content renders at the app root and escapes the scope, so render a `PortalHost` with a custom `name` inside it and pass the matching `hostName` to the overlay. In your own components, read the effective direction with the `useIsRTL` hook.
</Callout>

## Complete Example

Here's a comprehensive example showing all configuration options:

```tsx
import { PappleNativeProvider } from 'papple-native';
import type { PappleNativeConfig } from 'papple-native';
import { I18nManager } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

const config: PappleNativeConfig = {
  // Global text configuration
  textProps: {
    minimumFontScale: 0.5,
    maxFontSizeMultiplier: 1.5,
    allowFontScaling: true,
    adjustsFontSizeToFit: false,
  },
  // Global text input configuration
  textInputProps: {
    allowFontScaling: true,
    maxFontSizeMultiplier: 1.5,
  },
  // Global animation configuration
  animation: 'disable-all', // Optional: disable all animations
  // Developer information messages configuration
  devInfo: {
    stylingPrinciples: true, // Optional: disable styling principles message
  },
  // Global layout direction (defaults to I18nManager.isRTL)
  isRTL: I18nManager.isRTL,
  // Global toast configuration
  // Option 1: Configure toast with custom settings
  toast: {
    defaultProps: {
      variant: 'default',
      placement: 'top',
    },
    insets: {
      top: 0,
      bottom: 6,
      left: 12,
      right: 12,
    },
    maxVisibleToasts: 3,
    // maxToasts: 1, // Optional: keep at most one toast; a new toast replaces the previous one
  },
  // Option 2: Disable toast entirely
  // toast: false,
  // or
  // toast: 'disabled',
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PappleNativeProvider config={config}>
        <YourApp />
      </PappleNativeProvider>
    </GestureHandlerRootView>
  );
}
```

## Integration with Expo Router

When using Expo Router, wrap your root layout:

```tsx
// app/_layout.tsx
import { PappleNativeProvider } from 'papple-native';
import type { PappleNativeConfig } from 'papple-native';
import { Stack } from 'expo-router';

const config: PappleNativeConfig = {
  textProps: {
    minimumFontScale: 0.5,
    maxFontSizeMultiplier: 1.5,
  },
};

export default function RootLayout() {
  return (
    <PappleNativeProvider config={config}>
      <Stack />
    </PappleNativeProvider>
  );
}
```

## Architecture

### Provider Hierarchy

The `PappleNativeProvider` internally composes multiple providers:

```
PappleNativeProvider
├── SafeAreaListener (handles safe area insets updates)
│   └── LayoutDirectionProvider (layout direction configuration)
│       └── GlobalAnimationSettingsProvider (animation configuration)
│           └── TextComponentProvider (text configuration)
│               └── TextInputComponentProvider (text input configuration)
│                   └── ToastProvider (toast configuration, conditionally rendered)
│                       └── Your App
│                       └── PortalHost (for overlays)
```

<Callout type="info">
  **Note**: The `ToastProvider` is conditionally rendered based on the `toast` configuration. If `toast` is set to `false` or `'disabled'`, the `ToastProvider` will not be rendered, and the app content and `PortalHost` will be rendered directly under `TextInputComponentProvider`.
</Callout>

### Safe Area Insets Handling

The provider automatically wraps your application with [`SafeAreaListener`](https://appandflow.github.io/react-native-safe-area-context/api/safe-area-listener) from `react-native-safe-area-context`. This component listens to safe area insets and frame changes without triggering re-renders, and automatically updates Uniwind with the latest insets via the `onChange` callback.

## Raw Provider

`PappleNativeProviderRaw` is a lightweight variant of `PappleNativeProvider` designed for bundle optimization. It excludes `ToastProvider` and `PortalHost`, giving you a bare minimum starting point where you only install and add what you actually need. Its `PappleNativeConfigRaw` config accepts the same options as `PappleNativeConfig` except `toast`, so `textProps`, `textInputProps`, `animation`, `devInfo`, and `isRTL` all behave identically.

### When to Use

Use `PappleNativeProviderRaw` when you want full control over which dependencies are included in your bundle. With the raw provider imported from `papple-native/provider-raw`, the following dependencies are optional and only required if you use the corresponding components:

- **react-native-screens** -- required for overlay components (Popover, Dialog)
- **@lodev09/react-native-true-sheet** -- required for BottomSheet and the `presentation="bottom-sheet"` mode of Popover, Select, and Menu
- **react-native-svg** -- required for components that use icons (Accordion, Alert, Checkbox, etc.)

### Setup

```tsx
import {
  PappleNativeProviderRaw,
  type PappleNativeConfigRaw,
} from 'papple-native/provider-raw';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

const config: PappleNativeConfigRaw = {
  textProps: {
    maxFontSizeMultiplier: 1.5,
  },
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PappleNativeProviderRaw config={config}>
        {/* Your app content */}
      </PappleNativeProviderRaw>
    </GestureHandlerRootView>
  );
}
```

### Adding Toast and Portal Manually

If you need toast or portal functionality with the raw provider, add them yourself:

```tsx
import { PappleNativeProviderRaw } from 'papple-native/provider-raw';
import { PortalHost } from 'papple-native/portal';
import { ToastProvider } from 'papple-native/toast';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PappleNativeProviderRaw>
        <ToastProvider>
          {/* Your app content */}
          <PortalHost />
        </ToastProvider>
      </PappleNativeProviderRaw>
    </GestureHandlerRootView>
  );
}
```

### Provider Hierarchy

```
PappleNativeProviderRaw
├── SafeAreaListener (handles safe area insets updates)
│   └── LayoutDirectionProvider (layout direction configuration)
│       └── GlobalAnimationSettingsProvider (animation configuration)
│           └── TextComponentProvider (text configuration)
│               └── TextInputComponentProvider (text input configuration)
│                   └── Your App
```

## Best Practices

### 1. Single Provider Instance

Always use a single `PappleNativeProvider` at the root of your app. Don't nest multiple providers:

```tsx
// ❌ Bad
<PappleNativeProvider>
  <SomeComponent>
    <PappleNativeProvider> {/* Don't do this */}
      <AnotherComponent />
    </PappleNativeProvider>
  </SomeComponent>
</PappleNativeProvider>

// ✅ Good
<PappleNativeProvider>
  <SomeComponent>
    <AnotherComponent />
  </SomeComponent>
</PappleNativeProvider>
```

### 2. Configuration Object

Define your configuration outside the component to prevent recreating on each render:

```tsx
// ❌ Bad
function App() {
  return (
    <PappleNativeProvider
      config={{
        textProps: {
          /* inline config */
        },
      }}
    >
      {/* ... */}
    </PappleNativeProvider>
  );
}

// ✅ Good
const config: PappleNativeConfig = {
  textProps: {
    maxFontSizeMultiplier: 1.5,
  },
};

function App() {
  return (
    <PappleNativeProvider config={config}>{/* ... */}</PappleNativeProvider>
  );
}
```

### 3. Text Configuration

Consider accessibility when configuring text props:

```tsx
const config: PappleNativeConfig = {
  textProps: {
    // Allow font scaling for accessibility
    allowFontScaling: true,
    // But limit maximum scale
    maxFontSizeMultiplier: 1.5,
  },
};
```

## TypeScript Support

The provider is fully typed. Import types for better IDE support:

```tsx
import { PappleNativeProvider, type PappleNativeConfig } from 'papple-native';

const config: PappleNativeConfig = {
  // Full type safety and autocomplete
  textProps: {
    allowFontScaling: true,
    maxFontSizeMultiplier: 1.5,
  },
  textInputProps: {
    allowFontScaling: true,
    maxFontSizeMultiplier: 1.5,
  },
  animation: 'disable-all', // Optional: disable all animations
  devInfo: {
    stylingPrinciples: true, // Optional: disable styling principles message
  },
  isRTL: false, // Optional: layout direction, defaults to I18nManager.isRTL
  // Toast configuration options:
  // - false or 'disabled': Disable toast provider
  // - ToastProviderProps object: Configure toast settings
  toast: {
    defaultProps: {
      variant: 'default',
      placement: 'top',
    },
    insets: {
      top: 0,
      bottom: 6,
      left: 12,
      right: 12,
    },
  },
};
```
