const {test,expect}=require('@playwright/test');
for(const campaign of ['cp-contractor-introduction-v1','cp-business-introduction-v1']) for(const consent of [false,true]) for(const role of ['company','professional','agency']) for(const social of [false,true]) {
 test(campaign+' consent='+consent+' '+role+' social='+social,async({page,context})=>{
  test.setTimeout(40000);
  await context.route('https://**',r=>r.abort());
  let submitted;
  await page.route('**/api/social/pending',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({email:'synthetic@example.com'})}));
  await page.route(social?'**/api/social/complete':'**/api/register',async route=>{submitted=route.request().postDataJSON();await route.fulfill({status:201,contentType:'application/json',body:JSON.stringify({status:'verification_required'})});});
  await page.goto('/?utm_source=mia&utm_medium=email&utm_campaign='+campaign+'&utm_content=introduction');
  await page.getByRole('button',{name:consent?'Allow analytics':'No thanks',exact:true}).click();
  if(consent) await expect.poll(async()=>(await context.cookies()).find(c=>c.name==='mia_cp_campaign_v1')?.value).toBe(campaign);
  else expect((await context.cookies()).find(c=>c.name==='mia_cp_campaign_v1')).toBeUndefined();
  await page.goto('/register/'+role+(social?'?social=1':''));
  await page.getByLabel('First name',{exact:true}).fill('Test');await page.getByLabel('Last name',{exact:true}).fill('Person');
  if(!social){await page.getByLabel('Email address',{exact:true}).fill('synthetic@example.com');await page.getByLabel('Password',{exact:true}).fill('Test-passphrase-2026');}
  await page.getByRole('button',{name:/^Continue(?! with)/}).click();
  if(role==='professional')await page.getByLabel('Job title / profession',{exact:true}).fill('Engineer');else await page.getByLabel(role==='agency'?'Agency name':'Company name',{exact:true}).fill('Test Business');await page.getByLabel('Phone number',{exact:true}).fill('07000000000');
  await page.getByLabel('Address line 1',{exact:true}).fill('1 Test Street');await page.getByLabel('Town / city',{exact:true}).fill('Cardiff');await page.getByLabel('Postcode',{exact:true}).fill('CF10 1AA');
  await page.getByRole('button',{name:/^Create account/}).click();await expect(page.getByRole('heading',{name:'Check your inbox'})).toBeVisible();
  expect(submitted.marketing_consent).toBe(consent);if(consent)expect(submitted.marketing_campaign).toBe(campaign);else expect(submitted.marketing_campaign).toBeUndefined();
 });
}
