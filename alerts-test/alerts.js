(()=>{
const API='https://tyvcqcfqxxynawrnbhqg.supabase.co/functions/v1/alerts/',CHANNEL='test';
const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const home=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const can='serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
const bell='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/></svg>';
const css=document.createElement('style');css.textContent=`
#al-pill{position:fixed;right:14px;bottom:calc(92px + env(safe-area-inset-bottom));z-index:15;display:flex;gap:8px;align-items:center;min-height:44px;padding:10px 16px;border:0;border-radius:22px;background:#e8772e;color:#180a02;font:700 14px/1 inherit;font-family:inherit;box-shadow:0 6px 20px #0008}@media(min-width:701px){#al-pill{bottom:20px}}
#al-pill.on{background:#1d3347;color:#bde3ff;border:1px solid #3d5a73;padding:10px 12px}
#al-box{width:min(420px,calc(100vw - 32px));max-height:calc(100dvh - 40px);overflow:auto;border:1px solid #2b4055;border-radius:22px;background:#0f1a28;color:#e7eff7;padding:24px;font-family:inherit}
#al-box::backdrop{background:#040a11cc}
#al-box h2{margin:0 0 10px;font-size:22px}#al-box p,#al-box li{color:#b8c9d8;font-size:15.5px;line-height:1.55;margin:0 0 12px}#al-box ol{margin:0 0 14px;padding-left:22px}#al-box li b{color:#fff}
#al-box .go{width:100%;min-height:50px;border:0;border-radius:14px;background:#e8772e;color:#180a02;font:inherit;font-weight:700;margin:4px 0 10px}
#al-box .alt{width:100%;min-height:46px;border:1px solid #3d5a73;border-radius:14px;background:none;color:#bde3ff;font:inherit;font-weight:600;margin:0 0 10px}
#al-box .tag{display:inline-block;margin:0 0 12px;padding:5px 10px;border-radius:9px;background:#1d3347;color:#bde3ff;font-size:13px;font-weight:600}
#al-box .say{min-height:24px;color:#ffb072;margin:4px 0 8px}#al-box .fine{font-size:14px;color:#9db3c6}
#al-box button:disabled{opacity:.5}#al-box button:focus-visible,#al-pill:focus-visible{outline:3px solid #87caff;outline-offset:3px}`;
document.head.append(css);
const pill=document.createElement('button');pill.id='al-pill';pill.type='button';
const box=document.createElement('dialog');box.id='al-box';box.setAttribute('aria-labelledby','al-h');
let sub=null,reg=null,key=null;
const post=(p,b)=>fetch(API+p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).then(async r=>{const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Something went wrong. Try again.');return j});
const raw=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const save=()=>{const j=sub.toJSON();return post('on',{endpoint:sub.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth,channel:CHANNEL})};
const say=t=>{const e=box.querySelector('.say');if(e)e.textContent=t};
function draw(){const on=!!sub&&Notification.permission==='granted';
  pill.className=on?'on':'';pill.innerHTML=bell+(on?'':'<span>Turn on alerts</span>');pill.setAttribute('aria-label',on?'Alerts are on. Open alert settings':'Turn on alerts');
  const top='<span class="tag">Test version</span>',end='<p class="say" role="status"></p><button class="alt" data-a="close">Close</button>';
  const fine='<p class="fine">We save one anonymous alert address for this phone. No name and no phone number.</p>';
  if(on)box.innerHTML=top+'<h2 id="al-h">Alerts are on</h2><p>This phone is ready. Send yourself one, then lock your phone and watch for it.</p><button class="go" data-a="test">Send me a test alert</button><button class="alt" data-a="off">Turn alerts off</button>'+end;
  else if(ios&&!home)box.innerHTML=top+'<h2 id="al-h">First, add MY DAWG to your Home Screen</h2><p>iPhones only allow alerts from there.</p><ol><li>In Safari, tap <b>Share</b> (the square with an arrow). If you don’t see it, tap the <b>•••</b> button first.</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Open MY DAWG from the <b>new icon</b>.</li><li>Tap <b>Turn on alerts</b> there.</li></ol><p><b>Already have records here?</b> The Home Screen app starts empty. Download a backup from Data and settings first, then restore it there.</p>'+end;
  else if(!can)box.innerHTML=top+'<h2 id="al-h">Alerts won’t work in this browser</h2><p>'+(ios?'Update your iPhone to iOS 16.4 or newer, then try again.':'Open this page in Chrome, then try again.')+'</p>'+end;
  else if(Notification.permission==='denied')box.innerHTML=top+'<h2 id="al-h">Alerts are blocked on this phone</h2><p>'+(ios?'Open your iPhone’s Settings, tap Notifications, choose MY DAWG and allow them.':'Tap the icon beside the web address, open Permissions, and allow Notifications.')+' Then come back here.</p>'+end;
  else box.innerHTML=top+'<h2 id="al-h">Get a boost from Coach Nick</h2><p>Three short alerts a week, around 4 PM. You can turn them off anytime.</p><p><b>Under 18?</b> Check with a parent or guardian first.</p><button class="go" data-a="on">Turn on alerts</button>'+fine+end;
}
box.addEventListener('click',async e=>{if(e.target===box)return box.close();const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(a==='close')return box.close();
  b.disabled=true;say(a==='test'?'Sending…':'One moment…');
  try{
    if(a==='on'){if(await Notification.requestPermission()!=='granted'){draw();if(Notification.permission!=='denied')say('Alerts are still off. Tap the button again and choose Allow.');return}
      reg=reg||await navigator.serviceWorker.ready;key=key||(await fetch(API+'key').then(r=>r.json())).key;
      sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:raw(key)});
      try{await save()}catch(x){await sub.unsubscribe().catch(()=>{});sub=null;throw x}draw()}
    if(a==='off'){const s=sub;await post('off',{endpoint:s.endpoint});await s.unsubscribe();sub=null;draw();say('Alerts are off.')}
    if(a==='test'){await post('test',{endpoint:sub.endpoint});say('Sent. Lock your phone now.')}
  }catch(x){say(x instanceof TypeError||x.name==='AbortError'?'Could not connect. Check your internet and try again.':x.message)}
  finally{b.disabled=false}});
pill.addEventListener('click',()=>{draw();box.showModal()});
addEventListener('load',async()=>{document.body.append(pill,box);draw();if(!can)return;
  try{await navigator.serviceWorker.register('sw.js',{scope:'./'});reg=await navigator.serviceWorker.ready;sub=await reg.pushManager.getSubscription();draw();if(sub&&Notification.permission==='granted')save().catch(()=>{})}catch{}});
})();
