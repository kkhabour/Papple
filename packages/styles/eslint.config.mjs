import baseConfig from "@papple/standard/eslint/node.mjs";
import {defineConfig} from "eslint/config";

const config = defineConfig([...baseConfig]);

export default config;
