import {defineConfig} from '@playwright/test';
const baseURL='http://127.0.0.1:5174';
export default defineConfig({testDir:'./scripts',use:{channel:'chrome',headless:true,baseURL},workers:1,webServer:{command:'npm run dev',url:baseURL,reuseExistingServer:true,timeout:60000}});
