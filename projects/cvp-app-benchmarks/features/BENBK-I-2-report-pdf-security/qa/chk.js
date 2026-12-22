const { open, dash } = require('./lib');
(async()=>{const {browser,page}=await open();await dash(page);console.log('ok',page.url());await browser.close();})().catch(e=>console.log('FAIL',e.message.slice(0,80)));
