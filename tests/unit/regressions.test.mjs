import { describe, expect, test, afterEach } from 'bun:test';
import { toPayload, validate } from '../../src/components/ui/fields.ts';
import { safeNext } from '../../src/lib/auth.ts';
import { api, ApiError } from '../../src/api/api.ts';

const fetchBefore = globalThis.fetch;
afterEach(() => { globalThis.fetch = fetchBefore; });

describe('form validation and exact credentials', () => {
  test('password spaces survive payload conversion while ordinary text is trimmed', () => {
    expect(toPayload([{name:'password',label:'Password',type:'password'},{name:'name',label:'Name',type:'text'}], {password:'  Passw0rd!  ',name:' Name '})).toEqual({password:'  Passw0rd!  ',name:'Name'});
  });
  test('required whitespace-only text is rejected before sending', () => expect(validate([{name:'title',label:'Title',type:'text',required:true}],{title:'   '})).not.toBeNull());
  test('optional blank password remains valid on edit', () => expect(validate([{name:'password',label:'Password',type:'password',minLength:8}],{password:''})).toBeNull());
  test('short passwords are rejected on create', () => expect(validate([{name:'password',label:'Password',type:'password',required:true,minLength:8}],{password:'short'})).not.toBeNull());
  test.each(['javascript:alert(1)','data:text/html,test','ftp://example.com','not a URL'])('rejects unsafe or invalid URL %s',url => expect(validate([{name:'url',label:'URL',type:'url'}],{url})).not.toBeNull());
  test('accepts a valid HTTPS URL', () => expect(validate([{name:'url',label:'URL',type:'url'}],{url:'https://example.com/work'})).toBeNull());
  test.each(['NaN','Infinity','-1','101','2.5'])('rejects invalid integer/range %s', count => expect(validate([{name:'count',label:'Count',type:'number',min:0,max:100}],{count})).not.toBeNull());
  test('decimal precision does not reject valid coordinates', () => expect(validate([{name:'lat',label:'Latitude',type:'number',min:-90,max:90,step:0.0000001}],{lat:'11.0198784'})).toBeNull());
  test('nested required sections and image validation use the section label', () => {
    const fields=[{name:'info',label:'Sections',type:'group',itemLabel:'Section',addLabel:'Add section',min:1,fields:[{name:'heading',label:'Heading',type:'text',required:true}]}];
    expect(validate(fields,{info:[{heading:'   '}]})).toContain('Section 1');
  });
});

describe('API failure contracts', () => {
  test.each([{},[],null,{data:[]},{success:'true',data:[]}])('rejects malformed success envelope %j', async body => {
    globalThis.fetch=async()=>new Response(JSON.stringify(body),{headers:{'Content-Type':'application/json'}});
    try { await api('work/get'); throw new Error('Expected rejection'); } catch(error) { expect(error).toBeInstanceOf(ApiError); expect(error.status).toBe(502); }
  });
  test('does not treat a 200 response with success=false as success', async () => {
    globalThis.fetch=async()=>Response.json({success:false,message:'Rejected'});
    try {await api('work/get');throw new Error('Expected rejection');} catch(error) {expect(error.status).toBe(400);expect(error.message).toBe('Rejected');}
  });
  test('preserves a real successful response', async () => {
    globalThis.fetch=async()=>Response.json({success:true,data:[],message:'Works'});
    expect(await api('work/get')).toEqual({data:[],message:'Works'});
  });
  test('classifies a hosting startup failure as temporary unavailability', async () => {
    globalThis.fetch=async()=>new Response('FUNCTION_INVOCATION_FAILED',{status:500});
    await expect(api('auth/check_login')).rejects.toHaveProperty('status',503);
  });
  test('classifies a platform JSON error without the API envelope as unavailable', async () => {
    globalThis.fetch=async()=>Response.json({error:{code:'FUNCTION_INVOCATION_FAILED'}},{status:500});
    await expect(api('auth/check_login')).rejects.toHaveProperty('status',503);
  });
  test('keeps a structured application error and its status', async () => {
    globalThis.fetch=async()=>Response.json({success:false,message:'Run the database migrations'},{status:500});
    await expect(api('work/get')).rejects.toHaveProperty('status',500);
  });
  test('applies a timeout and preserves caller cancellation', async () => {
    globalThis.fetch=async(_url,options)=>{expect(options.signal).toBeInstanceOf(AbortSignal);throw new DOMException('Timed out','TimeoutError');};
    try {await api('work/get');throw new Error('Expected rejection');} catch(error) {expect(error.status).toBe(504);}
  });
  test('does not convert an abort into a network error', async () => {
    const controller=new AbortController();controller.abort();
    globalThis.fetch=async()=>{throw new DOMException('Aborted','AbortError');};
    await expect(api('work/get',{signal:controller.signal})).rejects.toHaveProperty('name','AbortError');
  });
});

describe('sign-in return path', () => {
  test.each(['https://evil.example','//evil.example','/mec-admin-evil','/mec-administrator'])('rejects %s',next => expect(safeNext(next)).toBe('/mec-admin'));
  test.each(['/mec-admin/work','/mec-admin?tab=1','/mec-admin'])('keeps valid return path %s',next => expect(safeNext(next)).toBe(next));
});
