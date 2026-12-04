import { test, expect } from '@playwright/test';
import { existsSync, writeFileSync } from 'node:fs';
const widths=[320,375,390,768,1024,1440,1920];
const routes=['/mec-admin','/mec-admin/enquiries','/mec-admin/previews','/mec-admin/reviews','/mec-admin/subscribers','/mec-admin/banners','/mec-admin/blogs','/mec-admin/work','/mec-admin/project','/mec-admin/project-media','/mec-admin/meca-board','/mec-admin/tech','/mec-admin/clients','/mec-admin/team','/mec-admin/contact','/mec-admin/invoice','/mec-admin/quotation','/mec-admin/voucher','/mec-admin/admin','/mec-admin/account'];
const authFile='audit/admin-auth.local';
const evidence={admin:[],public:[],failures:[],diagnostics:[]};
function diagnostics(page){
  const safeUrl=url=>{try{const value=new URL(url);return value.origin+value.pathname;}catch{return url.split('?')[0];}};
  page.on('console',message=>{if(message.type()==='error')evidence.diagnostics.push({type:'console-error',page:safeUrl(page.url()),message:message.text().slice(0,500)});});
  page.on('requestfailed',request=>evidence.diagnostics.push({type:'request-failed',page:safeUrl(page.url()),url:safeUrl(request.url()),method:request.method(),error:request.failure()?.errorText}));
  page.on('response',response=>{if(response.status()>=400)evidence.diagnostics.push({type:'http-error',page:safeUrl(page.url()),url:safeUrl(response.url()),status:response.status()});});
}
const protectWrites=async page=>page.route('**/*',route=>['GET','HEAD','OPTIONS'].includes(route.request().method())?route.continue():route.abort('blockedbyclient'));
async function layout(page,path){
  const result=[];
  for(const width of widths){
    await page.setViewportSize({width,height:1000});
    await page.waitForTimeout(100);
    const measure=await page.evaluate(()=>({viewport:innerWidth,scroll:document.documentElement.scrollWidth,overflow:Array.from(document.querySelectorAll('body *')).filter(el=>{const rect=el.getBoundingClientRect();return rect.width>0&&rect.right>innerWidth+2&&getComputedStyle(el).position!=='fixed'&&!el.closest('[aria-hidden=true]');}).slice(0,5).map(el=>({tag:el.tagName,className:typeof el.className==='string'?el.className.slice(0,150):''}))}));
    result.push({width,...measure});
  }
  const overflowing=result.filter(item=>item.scroll>item.viewport+2);
  if(overflowing.length)evidence.failures.push({path,type:'horizontal-overflow',viewports:overflowing});
  return result;
}

test.beforeEach(()=>{evidence.admin=[];evidence.public=[];evidence.failures=[];evidence.diagnostics=[];});
test.afterEach(({},info)=>{
  const kind=info.title.startsWith('anonymous')?'anonymous':info.title.startsWith('authenticated')?'admin':'public';
  writeFileSync(`audit/browser-coverage-${kind}.json`,JSON.stringify({test:info.title,status:info.status,...evidence},null,2)+'\n');
});

test('anonymous users cannot open admin modules',async({page})=>{
  await protectWrites(page);diagnostics(page);
  for(const route of routes){
    await page.goto(route);
    await expect(page.getByRole('heading',{name:'Welcome back'})).toBeVisible();
    expect(new URL(page.url()).pathname).toBe('/');
    evidence.admin.push({path:route,access:'denied-anonymous',redirect:'/'});
  }
  await page.goto('/');
  const checks=await layout(page,'/');evidence.admin.push({path:'/',access:'anonymous',viewports:checks});
  await page.goto('/forgot-password');await expect(page.getByRole('heading',{name:'Forgot your password?'})).toBeVisible();
  evidence.admin.push({path:'/forgot-password',viewports:await layout(page,'/forgot-password')});
  await page.goto('/this-route-does-not-exist');await expect(page.getByRole('heading',{name:'Page not found'})).toBeVisible();
});

test('authenticated admin modules: real read-only APIs, forms and responsive layouts',async({browser,baseURL})=>{
  test.skip(!existsSync(authFile),'No approved authenticated session is available.');
  const context=await browser.newContext({storageState:authFile,viewport:{width:1440,height:1000}});
  const page=await context.newPage();await protectWrites(page);diagnostics(page);
  const errors=[];page.on('pageerror',error=>errors.push({path:new URL(page.url()).pathname,message:error.message}));
  try{
    for(const route of routes){
      await page.goto(baseURL+route);
      await page.waitForFunction(()=>document.querySelector('main h1')&&![...document.querySelectorAll('[role=status]')].some(el=>/Checking your session/.test(el.textContent)));
      await expect(page.locator('main [role="status"][aria-label="Loading"]')).toHaveCount(0);
      await expect(page.locator('main [role="status"]').filter({hasText:/^Loading$/})).toHaveCount(0);
      await page.waitForTimeout(200);
      const title=await page.locator('main h1').first().textContent();
      const alert=await page.locator('main [role=alert]').allTextContents();
      evidence.admin.push({path:route,title,alerts:alert,access:'authenticated-read-only',viewports:await layout(page,route)});
      if (title === 'Something went wrong') evidence.failures.push({path:route,type:'route-error',title});
      expect(title).not.toBe('Something went wrong');
      expect(title).not.toBe('Welcome back');
      expect(alert).toEqual([]);
      await page.setViewportSize({width:1440,height:1000});
      const newButton=page.getByRole('button',{name:/^(New (work|project|blog|banner|client|invoice|voucher|admin|review)|Add person)$/}).first();
      if(await newButton.count()){
        await newButton.click();
        await expect(page.getByRole('dialog')).toBeVisible();
        const modalLayouts=await layout(page,route+'#new-form');
        evidence.admin.push({path:route+'#new-form',viewports:modalLayouts});
        await page.getByRole('button',{name:'Cancel',exact:true}).click();
      }
    }
    evidence.failures.push(...errors.map(message=>({type:'runtime',message})));
    expect(errors).toEqual([]);
    expect(evidence.failures.filter(failure=>failure.type==='horizontal-overflow')).toEqual([]);
  }finally{await context.close();}
});

test('public website: every discovered static route and portfolio details',async({browser})=>{
  const origin=process.env.AUDIT_PUBLIC_URL||'https://www.mecatronix.one';
  const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});const page=await context.newPage();await protectWrites(page);diagnostics(page);
  const errors=[];page.on('pageerror',error=>errors.push({path:new URL(page.url()).pathname,message:error.message}));
  try{
    const sitemap=await(await page.request.get(origin+'/sitemap.xml')).text();
    const paths=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match=>new URL(match[1]).pathname);
    for(const extra of ['/preview','/privacy'])if(!paths.includes(extra))paths.push(extra);
    const portfolio=await(await page.request.get(origin+'/api/portfolio')).json();
    for(const project of portfolio.data??[]){const path='/work/'+project.slug;if(!paths.includes(path))paths.push(path);}
    for(const path of [...new Set(paths)].filter(path=>!path.startsWith('/preview/')&&!path.startsWith('/api/')&&!path.startsWith('/mec-api/'))){
      const response=await page.goto(origin+path,{waitUntil:'domcontentloaded'});
      await page.waitForTimeout(900);
      const title=await page.title();const heading=await page.locator('main h1').first().textContent().catch(()=>null);
      const canonical=await page.locator('link[rel=canonical]').getAttribute('href').catch(()=>null);
      evidence.public.push({path,status:response.status(),title,heading,canonical,viewports:await layout(page,path)});
      expect(response.status()).toBeLessThan(400);expect(heading).toBeTruthy();expect(title).not.toBe('');
    }
    evidence.failures.push(...errors.map(message=>({type:'public-runtime',message})));
    expect(errors).toEqual([]);
    expect(evidence.failures.filter(failure=>failure.type==='horizontal-overflow')).toEqual([]);
  }finally{await context.close();}
});

