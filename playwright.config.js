import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'./scripts',use:{channel:'chrome',headless:true},workers:1});
