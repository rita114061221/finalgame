import {defineConfig,devices} from '@playwright/test';
export default defineConfig({
 testDir:'./browser-tests',timeout:180000,expect:{timeout:10000},fullyParallel:false,workers:1,
 use:{baseURL:'http://127.0.0.1:4173',trace:'retain-on-failure',screenshot:'only-on-failure',launchOptions:process.env.TEST_CHROME?{executablePath:process.env.TEST_CHROME}:{}},
 webServer:{command:'node server.js',url:'http://127.0.0.1:4173',reuseExistingServer:!process.env.CI},
 projects:[{name:'desktop',use:{...devices['Desktop Chrome'],viewport:{width:1440,height:1000}}},{name:'tablet',use:{...devices['iPad (gen 7)'],defaultBrowserType:'chromium'}},{name:'mobile',use:{...devices['Pixel 7']}}],
 reporter:[['list'],['html',{open:'never'}]]
});
