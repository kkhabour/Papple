import {env} from "~env";

export const __IS_PRE_RELEASE__ = true;
export const __DEV__ = env.NEXT_PUBLIC_APP_ENV === "development";
export const __PREVIEW__ = env.NEXT_PUBLIC_APP_ENV === "preview";
export const __PROD__ = env.NEXT_PUBLIC_APP_ENV === "production";

const getBaseURL = (): URL => new URL(env.NEXT_PUBLIC_SITE_URL);

export const __BASE_URL__ = getBaseURL();
export const __CDN_URL__ = env.NEXT_PUBLIC_CDN_URL;
