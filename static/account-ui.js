'use strict';
(() => {
 const el=id=>document.getElementById(id),dialog=el('settingsDialog');
 let account=null,refreshing=false;
 const fa=value=>Number(value).toLocaleString('fa-IR');
 const planName=tier=>({free:'رایگان',plus:'پلاس',pro:'پرو',owner:'مالک سایت'}[tier]||'رایگان');
 async function api(path,body){const response=await fetch(path,{credentials:'same-origin',...(body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})});const result=await response.json();if(!response.ok)throw Error(result.error||'ارتباط برقرار نشد');return result;}
 const tabs=Array.from(document.querySelectorAll('[data-settings-tab]'));
 function tab(name){for(const button of tabs){const active=button.dataset.settingsTab===name;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;el(button.getAttribute('aria-controls')).hidden=!active;}}
 function open(name='usage'){tab(name);if(!dialog.open)dialog.showModal();}
 el('openSettings').addEventListener('click',()=>open());el('closeSettings').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',event=>{if(event.target===dialog){const b=dialog.getBoundingClientRect();if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)dialog.close();}});
 for(const button of tabs){button.addEventListener('click',()=>tab(button.dataset.settingsTab));button.addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const index=tabs.indexOf(button),next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowLeft'?1:-1)+tabs.length)%tabs.length;tab(tabs[next].dataset.settingsTab);tabs[next].focus();});}
 function render(){
  el('accountStatus').textContent=account.guest?'مهمان':account.email;
  el('accountLogin').hidden=!account.guest;el('accountSignup').hidden=!account.guest;el('accountLogout').hidden=account.guest;
  el('accountTier').textContent='رایگان';el('accountQuota').textContent='استفاده از سایت رایگان است؛ هر درخواست تا ۵۰۰ بازی.';
  el('usageMeter').hidden=true;el('usageCount').textContent='';el('usageWindow').textContent='';el('usageReset').textContent='';el('quotaNotice').hidden=true;
  el('upgradeBanner').hidden=true;el('topUpgrade').hidden=true;
  for(const id of ['offlineLogging','debugLogging'])el(id).disabled=false;
 }

 async function refresh(){if(refreshing)return;refreshing=true;try{account=await api('/api/account');render();if(account.owner){const setup=await api('/api/setup');el('ownerSetup').hidden=false;el('setupStatus').textContent=setup.google_ready&&setup.billing_ready?'ورود گوگل و پرداخت آماده‌اند.':'تنظیمات موردنیاز سرور: '+(setup.missing.join('، ')||'آدرس اصلی سایت یا شناسهٔ درگاه را بررسی کن.');}}catch(error){el('settingsMessage').textContent=error.message;}finally{refreshing=false;}}
 el('accountLogout').addEventListener('click',async()=>{try{await api('/api/auth/logout',{});location.reload();}catch(error){el('settingsMessage').textContent=error.message;open();}});
 el('form').addEventListener('submit',()=>setTimeout(refresh,2000),true);
 window.addEventListener('focus',refresh);window.addEventListener('storage',event=>{if(event.key==='arena-theme'&&typeof setTheme==='function')setTheme(event.newValue);});
 setInterval(refresh,30000);refresh();
})();
