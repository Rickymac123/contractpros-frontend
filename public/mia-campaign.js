/* Optional campaign attribution, governed by the existing analytics consent choice. */
(()=>{'use strict';
 const name='mia_cp_campaign_v1',choiceKey='mia-analytics-v1:contract-pros:choice';
 const codes={linkedin:['linkedin','organic_social','cp_launch_01','video_01'],facebook:['facebook','organic_social','cp_launch_01','video_01'],instagram:['instagram','organic_social','cp_launch_01','video_01'],'cp-contractor-introduction-v1':['mia','email','cp-contractor-introduction-v1','introduction'],'cp-business-introduction-v1':['mia','email','cp-business-introduction-v1','introduction']};
 function sync(){
  const clear=()=>{document.cookie=name+'=; Path=/; Max-Age=0; SameSite=Lax; Secure';};
  let choice;try{choice=JSON.parse(localStorage.getItem(choiceKey));}catch{}
  const remaining=choice?Math.floor((choice.at+2592000000-Date.now())/1000):0;
  if(!choice||choice.yes!==true||!Number.isFinite(choice.at)||choice.at>Date.now()||remaining<=0||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'){clear();return;}
  if(document.cookie.split(';').map(x=>x.trim()).some(x=>x.startsWith(name+'=')&&Object.hasOwn(codes,x.slice(name.length+1))))return;
  const p=new URL(location.href).searchParams;
  const match=Object.entries(codes).find(([,v])=>['utm_source','utm_medium','utm_campaign','utm_content'].every((k,i)=>p.getAll(k).length===1&&p.get(k)===v[i]));
  if(match)document.cookie=name+'='+match[0]+'; Path=/; Max-Age='+Math.min(2592000,remaining)+'; SameSite=Lax; Secure';
 }
 function notice(){const p=document.querySelector('#mia-analytics-choice p');if(p&&!p.textContent.includes('campaign codes'))p.textContent+=' Approved campaign codes are also remembered for up to 30 days to measure completed account registrations.';}
 function ready(){sync();notice();if(document.body)new MutationObserver(notice).observe(document.body,{childList:true});queueMicrotask(()=>{const a=window.MiaAnalytics;if(a){const original=a.consent;a.consent=function(...args){const r=original.apply(this,args);sync();return r;};}});}
 document.addEventListener('click',e=>{if(e.target.closest?.('#mia-analytics-choice button'))setTimeout(sync,0);},true);
 addEventListener('storage',e=>{if(e.key===choiceKey)sync();});addEventListener('mia:analytics-consent',()=>queueMicrotask(sync));
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();
