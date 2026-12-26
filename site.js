if(/claude/.test(location.hostname))document.documentElement.classList.add('inviewer');
{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const now=new Date();const today=key(now);
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const wk=key(addDays(now,6));
const dow=now.getDay();
const satOff=dow===0?-1:6-dow;
const wkndA=key(addDays(now,dow===0?0:Math.max(0,satOff-1))),wkndB=key(addDays(now,dow===0?0:satOff+1));
const fmtDay=s=>pd(s).toLocaleDateString('en-US',{weekday:'long'});
const fmtDy=s=>pd(s).toLocaleDateString('en-US',{weekday:'short'});
const fmtMD=s=>pd(s).toLocaleDateString('en-US',{month:'short',day:'numeric'});
const isFree=e=>/free|pay what/i.test(e.cost||'');
const hr=t=>{const m=/(\d{1,2})(?::(\d\d))?\s*(am|pm)/i.exec(t||'');if(!m)return -1;let h=+m[1]%12;if(/pm/i.test(m[3]))h+=12;return h};
const isEve=e=>e.cat!=='Kids'&&hr(e.t)>=17;
const ages=e=>{if(e.ages){const a=e.ages;return /^\d+-\d+$/.test(a)?'Ages '+a.replace('-','\u2013'):/^\d+\+$/.test(a)?'Ages '+a:a}const m=/Ages? (\d+) to (\d+)/i.exec(e.desc||'');return m?'Ages '+m[1]+'\u2013'+m[2]:(/all ages/i.test(e.desc||'')?'All ages':'')};
const STOP={'Brookline Village':'T: Brookline Village (D)','Coolidge Corner':'T: Coolidge Corner (C)','Washington Square':'T: Washington Square (C)','South Brookline':'Best by car or bike','Online':'Online'};
let data={events:[],town:[],screen:[]},mode='all',day='',showAll=false;
const cut=key(addDays(now,13));
const st={};try{Object.assign(st,JSON.parse(localStorage.getItem('btw')||'{}'))}catch(e){}

const upcoming=()=>data.events.filter(e=>e.d>=today);
function fold(ev){const seen=new Map(),out=[];for(const e of ev){const k=e.title+'|'+e.venue;if(seen.has(k)){seen.get(k).also.push(e.d)}else{const x={...e,also:[]};seen.set(k,x);out.push(x)}}return out}
const dl=d=>d===today?'Today':fmtDy(d);

/* signup: every form.su posts to one Kit form. KIT_FORM is a public form id, never an API key.
   While it is empty nothing is sent and the page says so. */
const KIT_FORM='';
const src=(new URLSearchParams(location.search).get('src')||'').replace(/[^\w-]/g,'').slice(0,40);
['1','2','3'].forEach(n=>{const f=$('f'+n),i=$('e'+n),m=$('m'+n),b=f.querySelector('button');
  f.addEventListener('submit',async ev=>{ev.preventDefault();
    if(b.disabled)return;
    const v=i.value.trim();
    if(!/^\S+@\S+\.\S+$/.test(v)){m.textContent='Please enter an email address.';i.focus();return}
    if(!KIT_FORM){m.textContent='Signups open with the first issue. Your address was not saved, so please check back here soon.';return}
    b.disabled=true;m.textContent='Signing you up\u2026';
    try{
      const d=new FormData();d.append('email_address',v);if(src)d.append('fields[source]',src);
      const r=await fetch('https://app.kit.com/forms/'+KIT_FORM+'/subscriptions',{method:'POST',headers:{Accept:'application/json'},body:d});
      const j=await r.json();
      if(j.status==='quarantined'&&/^https:\/\/([\w-]+\.)*(kit|convertkit)\.com\//.test(j.url||'')){location.href=j.url;return}
      if(j.status!=='success'){const e=j.errors&&j.errors.messages;m.textContent=e&&e.length?e.join(' '):'That didn\u2019t go through. Please check the address and try again.';return}
      f.hidden=true;m.textContent='You\u2019re in. '+(today<'2027-01-07'?'The first issue comes on Thursday, January 7.':'Look for the next issue on Thursday.');
    }catch(e){m.textContent='That didn\u2019t go through, so you\u2019re not signed up yet. Please try again in a minute.'}
    finally{b.disabled=false}
  })});

function filtered(){
  const q=$('q').value.trim().toLowerCase(),c=$('cat').value,h=$('hood').value;
  return upcoming().filter(e=>{
    if(day&&e.d!==day)return false;
    if(mode==='kids'&&e.cat!=='Kids')return false;
    if(mode==='eve'&&!isEve(e))return false;
    if(mode==='weekend'&&(e.d<wkndA||e.d>wkndB))return false;
    if(mode==='free'&&!isFree(e))return false;
    if(c&&e.cat!==c)return false;
    if(h&&e.hood!==h)return false;
    if(q&&!(e.title+' '+e.venue+' '+e.addr+' '+e.desc+' '+e.hood+' '+e.cat).toLowerCase().includes(q))return false;
    return true});
}
const PARK={'Coolidge Corner':'Parking: Centre St meters, free Sundays and after 8 pm','Brookline Village':'Parking: Station St meters or One Brookline Place garage','South Brookline':'Parking: on site, limited'};
const stop=e=>STOP[e.hood]||e.hood;
const price=e=>/^see (web)?site$/i.test(e.cost||'')?'Price on their site':e.cost;
const entry=e=>/^see site$/i.test(e.entry||'')?'':e.entry;
const row=e=>`<article class="ev"><div class="tm">${esc(e.t)}${e.pick?'<i>Our pick</i>':''}</div><div class="wt"><h4><a href="${esc(e.url)}">${esc(e.title)}</a></h4><p>${esc(e.desc)}</p>${e.also.length?`<p class="also">Also ${e.also.map(fmtMD).join(', ')}</p>`:''}</div><div class="side"><b>${esc(e.venue)}</b>${[...new Set([e.addr,ages(e)||e.cat,price(e),entry(e),stop(e),PARK[e.hood]])].filter(Boolean).map(x=>'<span>'+esc(x)+'</span>').join('')}<button class="lk ics" type="button" data-ics="${esc(e.d+'|'+e.title+'|'+e.venue)}">Add to my calendar</button></div></article>`;
function render(){
  const all=fold(filtered());const lim=!showAll&&!day&&mode==='all'&&!$('q').value.trim()&&!$('cat').value&&!$('hood').value;
  const ev=lim?all.filter(e=>e.d<=cut):all;const later=all.length-ev.length;
  $('moreBtn').hidden=!later;if(later)$('moreBtn').textContent='Show '+later+' later '+(later===1?'listing':'listings');
  const days=[...new Set(ev.map(e=>e.d))];
  $('count').textContent=all.length?all.length+(ev.length===1?' listing':' listings')+(day?' on '+fmtDay(day)+', '+fmtMD(day):''):'';
  $('list').innerHTML=days.length?days.map(d=>`<div class="day${d===today?' today':''}"><div class="dayh"><h3>${d===today?'Today':esc(fmtDay(d))}</h3><span>${esc(pd(d).toLocaleDateString('en-US',{month:'long',day:'numeric'}))}</span></div>${ev.filter(e=>e.d===d).map(row).join('')}</div>`).join(''):'<p class="empty">Nothing matches. Try another day or filter.</p>';
  document.querySelectorAll('#strip button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===day));
  try{localStorage.setItem('btw',JSON.stringify({mode,cat:$('cat').value,hood:$('hood').value}))}catch(e){}
}
function setMode(m,quiet){mode=m;day='';document.querySelectorAll('[data-w]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===m));if(!quiet)render()}

const picks=up=>{const f=fold(up);return [...f.filter(e=>e.pick),...f.filter(e=>!e.pick).sort((a,b)=>(b.score||0)-(a.score||0))].slice(0,5).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0)};
const whenS=e=>(e.d===today?'Today':fmtDy(e.d)+', '+fmtMD(e.d));
const first=t=>t.split(/[,;]/)[0].replace(/^\w{3} (?=\d)/,'');
function five(up){
  const p=picks(up);if(!p.length){$('fv').innerHTML='<p class="empty">New picks land Thursday.</p>';return}
  $('fiveNote').textContent='Chosen from '+fold(up).length+' upcoming listings. Nobody can pay to be here.';
  const one=(e,i)=>{const c=TOWN.pick(e);return `<a class="pick p${i}" href="${esc(e.url)}" style="--g:${c.ground};--x:${c.text}"><div class="im">${TOWN.draw(c.word,c)}</div><div class="tx"><p class="when">${esc(whenS(e))}, ${esc(first(e.t))}</p><h3>${esc(e.title)}</h3><p>${esc(e.desc)}</p><p class="facts">${esc([e.venue,ages(e),price(e),stop(e)].filter(Boolean).join(' · '))}${e.also.length?' · Also '+esc(e.also.map(fmtMD).join(', ')):''}</p><span class="go">${/ticket/i.test(e.entry||'')?'Get tickets':'Details'}</span></div></a>`};
  $('fv').innerHTML=p.map(one).join('');
}
function mail(up){
  const p=picks(up).slice(0,3);if(!p.length)return;const c=TOWN.pick(p[0]);
  $('envDate').textContent=fmtMD(today)+' to '+fmtMD(wk);
  $('envCover').style.background=c.ground;$('envCover').innerHTML=TOWN.draw(c.word,c);
  $('envBody').innerHTML=p.map((e,i)=>`<a class="li" href="${esc(e.url)}"><b>${esc(e.title)}</b><span>${esc(whenS(e))}, ${esc(first(e.t))}. ${esc(e.venue)}.</span></a>`).join('');
}
function strip(up){
  const ds=[];for(let i=0;i<14;i++)ds.push(key(addDays(now,i)));
  $('strip').innerHTML=ds.map(d=>{const n=fold(up.filter(e=>e.d===d)).length;return `<button data-d="${d}" class="${n?'':'none'}" aria-pressed="false"><small>${d===today?'Today':esc(fmtDy(d))}</small><b>${pd(d).getDate()}</b><span>${n?n+(n===1?' thing':' things'):'Quiet'}</span></button>`}).join('');
  $('strip').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{day=day===b.dataset.d?'':b.dataset.d;mode='all';document.querySelectorAll('[data-w]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.w==='all'));render()}));
}
function boot(j){
  j.events=j.events.flatMap(e=>e.dates&&e.dates.length?e.dates.map(d=>({...e,d})):[e]).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
  data=j;const up=upcoming();
  $('fDate').textContent=pd(j.updated).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
  five(up);mail(up);strip(up);
  try{const ld={'@context':'https://schema.org','@graph':fold(up).slice(0,40).map(e=>{const m=/(\d{1,2})(?::(\d\d))?\s*(am|pm)/i.exec(e.t||'');let st=e.d;if(m){let h=+m[1]%12;if(/pm/i.test(m[3]))h+=12;st+='T'+String(h).padStart(2,'0')+':'+(m[2]||'00')}
    return {'@type':'Event',name:e.title,startDate:st,eventStatus:'https://schema.org/EventScheduled',eventAttendanceMode:e.hood==='Online'?'https://schema.org/OnlineEventAttendanceMode':'https://schema.org/OfflineEventAttendanceMode',
      location:e.hood==='Online'?{'@type':'VirtualLocation',url:e.url}:{'@type':'Place',name:e.venue,address:{'@type':'PostalAddress',streetAddress:e.addr||'',addressLocality:'Brookline',addressRegion:'MA',addressCountry:'US'}},
      description:e.desc,url:e.url,...(isFree(e)?{isAccessibleForFree:true}:{})}})};
    const sc=document.createElement('script');sc.type='application/ld+json';sc.textContent=JSON.stringify(ld);document.head.appendChild(sc)}catch(e){}
  const opts=k=>[...new Set(j.events.map(e=>e[k]))].sort().map(v=>`<option>${esc(v)}</option>`).join('');
  $('cat').insertAdjacentHTML('beforeend',opts('cat'));$('hood').insertAdjacentHTML('beforeend',opts('hood'));
  if(st.cat)$('cat').value=st.cat;if(st.hood)$('hood').value=st.hood;if(st.mode)setMode(st.mode,true);
  $('notices').innerHTML=j.town.map(n=>{const past=n.due&&n.due<today;const dt=n.due?pd(n.due):null;return `<div class="nt"><div class="dt${n.due?'':' any'}">${dt?`${dt.getDate()}<small>${esc(dt.toLocaleDateString('en-US',{month:'long'}))}</small>`:'Any time'}</div><div><h4><a href="${esc(n.url)}">${esc(n.title)}</a></h4><p>${esc(n.desc)}${past?' This deadline has passed.':''}</p></div></div>`}).join('');
  if(j.theme&&today<=j.theme.to&&key(addDays(now,10))>=j.theme.from){$('theme').hidden=false;$('thL').textContent=j.theme.label;$('thN').textContent=j.theme.note}
  $('evNote').textContent=j.everyNote||'';
  $('evList').innerHTML=(j.every||[]).map(x=>`<a class="row" href="${esc(x.url)}"><b>${esc(x.title)}</b><em>${esc(/^\d/.test(x.ages)?'Ages '+x.ages.replace('-','\u2013'):x.ages)}</em><span>${esc(x.when)} · ${esc(x.entry)}</span></a>`).join('');
  $('ahList').innerHTML=(j.ahead||[]).map(x=>`<a class="row" href="${esc(x.url)}"><b>${esc(x.title)}</b><span>${esc(x.desc)}</span></a>`).join('');
  $('films').innerHTML=j.screen.map(f=>`<a href="${esc(f.url)}">${esc(f.title)}<small>${esc(f.note)}</small></a>`).join('');
  render();
}
document.querySelectorAll('[data-w]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.w)));
$('moreBtn').addEventListener('click',()=>{showAll=true;render()});
$('list').addEventListener('click',ev=>{const b=ev.target.closest('[data-ics]');if(!b)return;const [d,ti,vn]=b.dataset.ics.split('|');
  const e=data.events.find(x=>x.d===d&&x.title===ti&&x.venue===vn);if(!e)return;
  const m=/(\d{1,2})(?::(\d\d))?\s*(am|pm)/i.exec(e.t||'');const ymd=d.replace(/-/g,'');const p2=n=>String(n).padStart(2,'0');
  let when;if(m){let h=+m[1]%12;if(/pm/i.test(m[3]))h+=12;const mi=+(m[2]||0);when='DTSTART;TZID=America/New_York:'+ymd+'T'+p2(h)+p2(mi)+'00\r\nDTEND;TZID=America/New_York:'+ymd+'T'+p2(Math.min(h+1,23))+p2(mi)+'00'}
  else{const n=key(addDays(pd(d),1)).replace(/-/g,'');when='DTSTART;VALUE=DATE:'+ymd+'\r\nDTEND;VALUE=DATE:'+n}
  const x=t=>String(t||'').replace(/[\\;,]/g,c=>'\\'+c).replace(/\n/g,' ');
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Brookline Weekender//EN','BEGIN:VEVENT','UID:'+ymd+'-'+Math.random().toString(36).slice(2)+'@brookline-weekender',
    'DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',when,'SUMMARY:'+x(e.title),'LOCATION:'+x(e.venue+(e.addr?', '+e.addr:'')),
    'DESCRIPTION:'+x(e.t+'. '+(e.cost||'')+' '+e.url),'URL:'+e.url,'END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a=document.createElement('a');a.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(ics);a.download=ti.replace(/[^\w]+/g,'-').slice(0,40)+'.ics';document.body.appendChild(a);a.click();a.remove()});
const SITE='https://lilp444.github.io/brookline-weekender/';
async function share(btn){
  const url=/^https?:$/.test(location.protocol)&&!/claude/.test(location.hostname)?location.href.split('#')[0]:SITE;
  const d={title:'Brookline Weekender',text:'What\u2019s on in Brookline this week, with ages, times and the nearest T stop:',url};
  const old=btn.textContent;
  try{if(navigator.share){await navigator.share(d);return}await navigator.clipboard.writeText(url);btn.textContent='Link copied'}
  catch(e){if(e&&e.name==='AbortError')return;btn.textContent=url}
  setTimeout(()=>btn.textContent=old,2500);
}
/* Fill the town yourself: nothing typed here leaves the page. */
const own=['stage','ice','sauce','baize','loud','gold','paper','curtain'];let ownN=0;
const ownDraw=()=>{const c=TOWN.looks[own[ownN%own.length]],w=TOWN.clean($('ownW').value)||'BAGELS';$('ownPic').style.background=c.ground;$('ownPic').innerHTML=TOWN.draw(w,c,{attr:` role="img" aria-label="${esc(w)}, stretched to fill the shape of Brookline"`});return{w,c}};
$('ownW').addEventListener('input',ownDraw);$('ownC').addEventListener('click',()=>{ownN++;ownDraw()});
$('ownS').addEventListener('click',()=>{const {w,c}=ownDraw(),im=new Image();im.onload=()=>{const k=document.createElement('canvas');k.width=1080;k.height=1350;const x=k.getContext('2d');x.fillStyle=c.ground;x.fillRect(0,0,1080,1350);x.drawImage(im,60,70,960,1012);x.fillStyle=c.text;x.font='900 58px Archivo, Arial, sans-serif';x.fillText('Stay in town.',62,1196);x.font='500 32px Archivo, Arial, sans-serif';x.fillText('Five things to do in Brookline, free every Thursday',62,1250);x.fillText(SITE.replace(/^https:\/\/|\/$/g,''),62,1294);
  k.toBlob(async b=>{const f=new File([b],'brookline-'+w.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.png',{type:'image/png'});
    try{if(/Mobi|Android|iPhone|iPad/.test(navigator.userAgent)&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e&&e.name==='AbortError')return}
    const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},'image/png')};
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(TOWN.draw(w,c,{attr:' width="960" height="1012"'}))});
ownDraw();$('noPic').innerHTML=TOWN.draw('NO',{town:'#ff4f9a',ink:'#33040f'});
['shareMid'].forEach(id=>$(id).addEventListener('click',e=>share(e.currentTarget)));
['q','cat','hood'].forEach(id=>$(id).addEventListener('input',render));
addEventListener('claude:export',e=>e.detail.setRows('#list',upcoming().map(x=>({Date:x.d,Time:x.t,Event:x.title,Venue:x.venue+(x.addr?', '+x.addr:''),Neighborhood:x.hood,Category:x.cat,Cost:x.cost,Details:x.desc,Link:x.url}))));
fetch('events.json').then(r=>r.json()).then(boot).catch(()=>{$('list').innerHTML='<p class="empty">The listings could not load. Refresh the page to try again.</p>'});
}
