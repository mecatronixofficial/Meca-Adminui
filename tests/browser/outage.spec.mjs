import {test,expect} from '@playwright/test';
import {writeFileSync} from 'node:fs';
test('real hosting outage offers a retryable service-unavailable screen',async({page,request,baseURL})=>{
 const observed=await request.get(baseURL+'/mec-api/auth/check_login');
 test.skip(observed.status()<500,'The external backend is available; the actual outage scenario is no longer present.');
 await page.route('**/*',route=>['GET','HEAD','OPTIONS'].includes(route.request().method())?route.continue():route.abort());
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/mec-admin/work');
 await expect(page.getByRole('heading',{name:'Server temporarily unavailable'})).toBeVisible();
 const retry=page.getByRole('button',{name:'Try again'});await expect(retry).toBeVisible();await retry.click();
 await expect(page.getByRole('heading',{name:'Server temporarily unavailable'})).toBeVisible();
 expect(errors).toEqual([]);
 writeFileSync('audit/outage-ui.json',JSON.stringify({backendStatus:observed.status(),heading:'Server temporarily unavailable',retryVisible:true,runtimeErrors:errors},null,2));
});
