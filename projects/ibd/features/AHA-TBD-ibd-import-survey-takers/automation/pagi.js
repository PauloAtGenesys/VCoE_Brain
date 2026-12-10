// create survey takers by form in one session until the study has N
const {open,settle,shot,gotoST}=require('./lib.js');
(async()=>{
 const [vd,from,to]=process.argv.slice(2).map(Number);
 const {b,page}=await open();
 await gotoST(page,vd);
 for(let i=from;i<=to;i++){
  await page.getByRole('button',{name:'Add Survey Taker'}).click();
  await page.waitForSelector('#b8-b9-Input_Name',{timeout:15000});
  await page.fill('#b8-b9-Input_Name',`QA Page ${i}`);
  await page.fill('#b8-b9-Input_Email',`qa.page.${i}@example.invalid`);
  await page.fill('#b8-b9-Input_Title','Manager');
  await page.locator('#b8-b9-SaveButton').click();
  await page.waitForSelector('#b8-b9-SaveButton',{state:'detached',timeout:20000}).catch(()=>console.log('popup stayed at',i));
  await page.waitForTimeout(500);
  if(i%10===0)console.log('done',i);
 }
 await b.close();
})();
