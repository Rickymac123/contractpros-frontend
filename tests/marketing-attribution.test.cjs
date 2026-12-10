const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript');
const path=require('node:path');
const root=path.join(__dirname,'..');
const script=fs.readFileSync(path.join(root,'public/mia-campaign.js'),'utf8');
const code=ts.transpileModule(fs.readFileSync(path.join(root,'src/lib/marketing-attribution.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
async function check(){
 const storage=new Map(),jar=new Map(),writes=[],listeners={};
 const document={readyState:'complete',body:{},querySelector(){return null;},addEventListener(name,fn){listeners[name]=fn;}};
 Object.defineProperty(document,'cookie',{get(){return [...jar].map(([k,v])=>k+'='+v).join('; ');},set(s){writes.push(s);const [k,v]=s.split(';')[0].split('=');if(s.includes('Max-Age=0'))jar.delete(k);else jar.set(k,v);}});
 const choice='mia-analytics-v1:contract-pros:choice';
 const context={exports:{},navigator:{},document,location:{href:'https://www.contractpros.co.uk/register?role=professional&utm_source=linkedin&utm_medium=organic_social&utm_campaign=cp_launch_01&utm_content=video_01'},URL,Date,queueMicrotask,MutationObserver:class{observe(){}},localStorage:{getItem:k=>storage.get(k)},addEventListener(){},window:{MiaAnalytics:{consent(yes,remember=true){if(remember)storage.set(choice,JSON.stringify({yes,at:Date.now()}));}}}};
 vm.createContext(context);vm.runInContext(code,context);vm.runInContext(script,context);await Promise.resolve();
 const read=()=>JSON.parse(JSON.stringify(context.exports.signupAttribution()));
 assert.deepEqual(read(),{marketing_consent:false});assert.equal(jar.size,0,'no campaign storage before consent');
 context.window.MiaAnalytics.consent(true);assert.equal(jar.get('mia_cp_campaign_v1'),'linkedin');assert.deepEqual(read(),{marketing_consent:true,marketing_campaign:'linkedin'});
 context.location.href=context.location.href.replace('linkedin','facebook');context.window.MiaAnalytics.consent(true);assert.equal(jar.get('mia_cp_campaign_v1'),'linkedin','first touch retained');
 context.window.MiaAnalytics.consent(false);assert.equal(jar.size,0);assert.deepEqual(read(),{marketing_consent:false});
 context.location.href=context.location.href.replace('utm_content=video_01','utm_content=private@email.example');context.window.MiaAnalytics.consent(true);assert.equal(jar.size,0,'unknown content rejected');
 context.location.href='https://www.contractpros.co.uk/register?utm_source=linkedin&utm_source=facebook&utm_medium=organic_social&utm_campaign=cp_launch_01&utm_content=video_01';context.window.MiaAnalytics.consent(true);assert.equal(jar.size,0,'ambiguous UTM rejected');
 context.location.href='https://www.contractpros.co.uk/register?utm_source=linkedin&utm_medium=organic_social&utm_campaign=cp_launch_01&utm_content=video_01';
 storage.set(choice,JSON.stringify({yes:true,at:Date.now()-29*86400000}));context.window.MiaAnalytics.consent(true,false);assert.ok(Number(writes.at(-1).match(/Max-Age=(\d+)/)[1])<=86400,'cookie cannot outlive consent');
 context.navigator.globalPrivacyControl=true;assert.deepEqual(read(),{marketing_consent:false});context.window.MiaAnalytics.consent(true);assert.equal(jar.size,0);
 context.navigator.globalPrivacyControl=false;context.navigator.doNotTrack='1';context.window.MiaAnalytics.consent(true);assert.equal(jar.size,0);assert.deepEqual(read(),{marketing_consent:false});
 context.navigator.doNotTrack='0';context.window.MiaAnalytics.consent(true);storage.set(choice,JSON.stringify({yes:true,at:Date.now()-31*86400000}));assert.deepEqual(read(),{marketing_consent:false});
 for(const campaign of ['cp-contractor-introduction-v1','cp-business-introduction-v1']) {
 context.window.MiaAnalytics.consent(false);
 context.location.href='https://www.contractpros.co.uk/?utm_source=mia&utm_medium=email&utm_campaign='+campaign+'&utm_content=introduction';
 assert.deepEqual(read(),{marketing_consent:false});
 context.window.MiaAnalytics.consent(true);
 assert.deepEqual(read(),{marketing_consent:true,marketing_campaign:campaign});
 context.location.href='https://www.contractpros.co.uk/register';
 assert.equal(read().marketing_campaign,campaign,'retained on signup navigation');
 context.window.MiaAnalytics.consent(false); assert.deepEqual(read(),{marketing_consent:false});
}
console.log('PASS: initial opt-out, consent, withdrawal, first touch, approved campaign codes, ambiguous query rejection, consent lifetime, GPC/DNT and signup payload.');
}
check().catch(e=>{console.error(e);process.exitCode=1;});
