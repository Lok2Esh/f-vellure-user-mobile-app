const {chromium,expect}=require('../../../f-vellure-vendor-admin-web-app/node_modules/@playwright/test');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
for(const width of [390,1440]){
 const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce',hasTouch:width<500});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(30000);
 const button=name=>page.getByRole('button',{name,exact:typeof name==='string'}).or(page.getByRole('radio',{name,exact:typeof name==='string'}));
 const text=name=>page.getByText(name,{exact:true}).and(page.locator(':visible')).first();
 const open=title=>button('View service: '+title);
 const tab=label=>page.getByRole('tab',{name:label,exact:true});
 const base='http://127.0.0.1:8081/marketplace-pilot';
 await page.goto(base,{waitUntil:'domcontentloaded',timeout:120000});
 await expect(button('Wedding')).toBeVisible({timeout:60000});
 await tab('Vendors').click();await expect(text('Discover vendors')).toBeVisible();
 await page.screenshot({path:path.resolve('.vellure-local/verification/vendor-directory-after-'+width+'.png')});
 const bounds=await Promise.all(['Category: All categories','City: All cities','Service: All services'].map(x=>button(x).boundingBox()));
 assert.ok(bounds.every(b=>b&&Math.abs(b.y-bounds[0].y)<=2),'Filter triggers appear in one horizontal row');
 await button('Category: All categories').click();
 const cats=await Promise.all(['All categories','Wedding'].map(x=>button(x).boundingBox()));
 assert.ok(cats[1].y > cats[0].y,'Category choices appear in a vertical, readable list');
 await button('Wedding').click();
 await button('City: All cities').click();await button('Patiala').click();
 await button('Service: All services').click();await button('Catering').click();
 assert.equal(await button(/^View service:/).count(),1);
 const cta=button(/^View service: Saffron Table/);
 const title=(await cta.getAttribute('aria-label')).slice('View service: '.length);
 assert.ok(title.startsWith('Saffron Table'));
 const next=button('Next photo: '+title),previous=button('Previous photo: '+title);
 const carousel=page.getByLabel(title+' photo carousel',{exact:true});
 const expectIndex=async i => {
  await expect(text(i+' / 5')).toBeVisible();
  const current=carousel.getByRole('img',{name:title+(i===1?'':' photo '+i),exact:true});
  await expect(current).toBeAttached();
  await current.evaluate(img=>img.decode());
  await expect.poll(async()=>{
   const [c,m]=await Promise.all([current.boundingBox(),carousel.boundingBox()]);
   return Boolean(c&&m&&Math.abs(c.x-m.x)<3);
  },{message:'Selected photo '+i+' aligns in viewport',timeout:5000}).toBe(true);
 };
 await expect(previous).toBeDisabled();await expectIndex(1);
 await next.focus();await page.keyboard.press('Enter');await expectIndex(2);
 for(let i=3;i<=5;i++){await next.click();await expectIndex(i);}
 await expect(next).toBeDisabled();
 for(let i=4;i>=1;i--){await previous.click();await expectIndex(i);}
 await expect(previous).toBeDisabled();
 await carousel.scrollIntoViewIfNeeded();
 const frame=await carousel.boundingBox();
 if(width<500){
  const client=await page.context().newCDPSession(page);
  const touch=(type,touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints});
  const y=frame.y+frame.height*.35, x=frame.x+frame.width*.84;
  await touch('touchStart',[{x,y}]);
  for(let j=1;j<=8;j++){ await touch('touchMove',[{x:x-j*frame.width*.09,y}]); await new Promise(resolve=>setTimeout(resolve,38)); }
  await new Promise(resolve=>setTimeout(resolve,110)); await touch('touchEnd',[]);
 } else {
  await page.mouse.move(frame.x+frame.width/2,frame.y+frame.height*.3);
  await page.mouse.wheel(frame.width,0);
 }
 await expectIndex(2);
 await page.screenshot({path:path.resolve('.vellure-local/verification/vendor-card-photo-'+width+'.png')});
 const search=page.getByRole('textbox',{name:'Search vendors',exact:true});
 await search.fill('no results should match');
 await expect(text('No vendors match these filters')).toBeVisible();
 await button('Clear vendor search').click();await expect(search).toHaveValue('');
 await button('Clear vendor filters').click();
 await expect(button('Category: All categories')).toBeVisible();await expect(button('City: All cities')).toBeVisible();
 const refresh=page.waitForResponse(x=>x.url().includes('/api/listings')&&x.ok());await button('Refresh vendors').click();await refresh;
 await search.fill('saffron patiala');await expect(open(title)).toBeVisible();await open(title).click();
 await expect(text('Service gallery')).toBeVisible();await expect(text('Related services')).toBeVisible();
 await button('View all 5 photos').click();
 await button('Next gallery photo').click();await button('Previous gallery photo').click();
 await button('Close image gallery').click();
 await button(/Back to results|Back to vendors|Back to listings/i).first().click();
 await expect(search).toHaveValue('saffron patiala');
 assert.equal(await button(/^View service:/).count(),1);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No page-level horizontal overflow');
 assert.deepEqual(errors,[]);await page.close();
 console.log('PASS '+width+': inline category, city and service controls, reset/search/refresh, all five photos, arrow boundaries, keyboard and '+(width<500?'touch swipe':'wheel')+', detail gallery and filter-preserving back');
}
}finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
