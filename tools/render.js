// Renders every room and view of room-3d.html into renders/. Run: node tools/render.js   (needs Playwright + Chromium)
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
(async()=>{
  const root=path.join(__dirname,'..'),out=path.join(root,'renders');fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch(),p=await b.newPage({viewport:{width:1100,height:820}});let bad=0;
  p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});
  await p.goto('file://'+path.join(root,'room-3d.html'),{waitUntil:'domcontentloaded'});await p.waitForTimeout(1200);
  const rooms=await p.locator('#rooms button').count();
  for(let r=0;r<rooms;r++){
    await p.locator('#rooms button').nth(r).click();
    const shot=async v=>{await p.waitForTimeout(300);await p.locator('main').screenshot({path:path.join(out,`${r+1}-${v}.png`)})};
    await shot('0-overview');
    const walls=await p.locator('#ws button').count();
    for(let w=0;w<walls;w++){await p.locator('#ws button').nth(w).click();await shot(`wall${w+1}`)}
    if(await p.locator('#vC').isVisible()){await p.click('#vC');await shot('ceiling')}
    await p.click('#vT');await shot('top');
  }
  await b.close();console.log(fs.readdirSync(out).length+' images, '+bad+' page errors');
})();
