import {defineConfig} from '@playwright/test'
export default defineConfig({testDir:'./tests',testMatch:'*.spec.js',use:{baseURL:'http://localhost:5178',channel:'msedge'},webServer:{command:'npm run dev -- --port 5178 --strictPort',url:'http://localhost:5178',reuseExistingServer:true}})
