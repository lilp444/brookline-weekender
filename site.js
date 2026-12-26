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
/* Each listing gets a picture from art/. An "art" field in events.json (e.g. "art":"skate") overrides the guess. */
const ART=[[/hansel/i,'gingerbread'],[/rapunzel/i,'tower'],[/skat|rink|\bice show/i,'skate'],[/snow ?(people|m[ae]n)/i,'snow'],[/craft|paint|collage/i,'craft'],[/smash|game|gaming|chess|lego|pok[eé]mon/i,'game'],[/magic|illusion|clown|circus/i,'magic'],
  [/puppet|marionette/i,'puppet'],[/jamtones|concert|singalong|sing-along|\bjam\b|band|orchestra|choir|recital|jazz/i,'music'],[/storytime|author|reading|library/i,'book'],[/motor|\bauto\b|\bcar\b/i,'car'],[/film|movie|kids. show|cinema|theatre/i,'movie']];
const art=e=>{if(/^[a-z]+$/.test(e.art||''))return e.art;for(const t of [e.title,e.venue+' '+e.cat+' '+e.desc])for(const [r,a] of ART)if(r.test(t))return a;return 'ticket'};
const pic=e=>`<img src="art/${art(e)}.svg" width="480" height="360" alt="" loading="lazy">`;
const row=e=>`<article class="ev"><a class="im" href="${esc(e.url)}" tabindex="-1" aria-hidden="true">${pic(e)}</a><div><div class="tm">${esc(e.t)}${e.pick?' · Our pick':''}</div><h4><a href="${esc(e.url)}">${esc(e.title)}</a></h4><div class="vn">${esc(e.venue)}${e.addr?', '+esc(e.addr):''}</div><p>${esc(e.desc)}</p>${e.also.length?`<div class="also">Also ${e.also.map(fmtMD).join(', ')}</div>`:''}</div><div class="side"><b>${esc(ages(e)||e.cat)}</b>${[...new Set([e.cost,e.entry,STOP[e.hood]||e.hood])].filter(Boolean).map(x=>'<span>'+esc(x)+'</span>').join('')}<button class="lk ics" type="button" data-ics="${esc(e.d+'|'+e.title+'|'+e.venue)}">Add to my calendar</button></div></article>`;
function render(){
  const all=fold(filtered());const lim=!showAll&&!day&&mode==='all'&&!$('q').value.trim()&&!$('cat').value&&!$('hood').value;
  const ev=lim?all.filter(e=>e.d<=cut):all;const later=all.length-ev.length;
  $('moreBtn').hidden=!later;if(later)$('moreBtn').textContent='Show '+later+' later '+(later===1?'listing':'listings');
  const days=[...new Set(ev.map(e=>e.d))];
  $('count').textContent=all.length?all.length+(ev.length===1?' listing':' listings')+(day?' on '+fmtDay(day)+', '+fmtMD(day):''):'';
  $('list').innerHTML=days.length?days.map(d=>`<div class="day${d===today?' today':''}"><div class="dayh"><h3>${d===today?'Today':esc(fmtDay(d))}</h3><span>${esc(pd(d).toLocaleDateString('en-US',{month:'long',day:'numeric'}))}</span></div>${ev.filter(e=>e.d===d).map(row).join('')}</div>`).join(''):'<p class="empty">Nothing matches. Try another day or filter.</p>';
  document.querySelectorAll('#strip button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===day));
  const on=$('strip').querySelector('[aria-pressed=true]')||$('strip').querySelector('button'),car=$('car');
  if(on&&car)car.style.transform=`translateX(${Math.max(0,on.offsetLeft+on.offsetWidth/2-24)}px)`;
  try{localStorage.setItem('btw',JSON.stringify({mode,cat:$('cat').value,hood:$('hood').value}))}catch(e){}
}
function setMode(m,quiet){mode=m;day='';document.querySelectorAll('[data-w]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===m));if(!quiet)render()}

/* The marquee in the street scene shows the next thing on at the real Coolidge. */
function marquee(up){
  const e=up.find(x=>/coolidge corner theatre/i.test(x.venue)),a=$('mq1'),b=$('mq2');if(!e||!a)return;
  a.textContent=e.title.replace(/\s*\(.*?\)|\s+(with|featuring)\s.*/gi,'').toUpperCase();
  b.textContent=(e.d===today?'TODAY':fmtDay(e.d).toUpperCase()+(e.d>wk?' '+fmtMD(e.d).toUpperCase():''))+' '+e.t.split(',')[0].toUpperCase();
  try{const n=a.getComputedTextLength();if(n>290)a.setAttribute('font-size',Math.floor(33*290/n))}catch(_){}
}
const picks=up=>{const f=fold(up);return [...f.filter(e=>e.pick),...f.filter(e=>!e.pick).sort((a,b)=>(b.score||0)-(a.score||0))].slice(0,5).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0)};
const whenS=e=>(e.d===today?'Today':fmtDy(e.d)+', '+fmtMD(e.d));
function five(up){
  const p=picks(up);if(!p.length){$('fv').innerHTML='<p class="empty">New picks land Thursday.</p>';return}
  $('fiveNote').textContent='Chosen from '+fold(up).length+' upcoming listings. Nobody can pay to be here.';
  const facts=e=>esc([ages(e),e.cost,(STOP[e.hood]||e.hood)].filter(Boolean).join(' · '));
  const [l,...r]=p;
  $('fv').innerHTML=`<a class="lead" href="${esc(l.url)}"><img src="art/${art(l)}.svg" width="960" height="720" alt=""><div><div class="when">${esc(whenS(l))} · ${esc(l.t.split(/[,;]/)[0].replace(/^\w{3} (?=\d)/,''))}</div><h3>${esc(l.title)}</h3><p>${esc(l.desc)}</p><p class="facts">${esc(l.venue)} · ${facts(l)}${l.also.length?' · Also '+esc(l.also.map(fmtMD).join(', ')):''}</p><span class="btn y">Times and tickets</span></div></a>
  <div class="four">${r.map(e=>`<a class="pick" href="${esc(e.url)}"><div class="im">${pic(e)}</div><div class="when">${esc(whenS(e))} · ${esc(e.t.split(/[,;]/)[0])}</div><h3>${esc(e.title)}</h3><p>${esc(e.desc)}</p><p class="facts">${facts(e)}</p></a>`).join('')}</div>`;
}
function mail(up){
  $('envDate').textContent=fmtMD(today)+' to '+fmtMD(wk);
  $('envBody').innerHTML='<h3>Good morning, Brookline.</h3>'+picks(up).slice(0,3).map(e=>`<a class="li" href="${esc(e.url)}">${pic(e)}<div><b>${esc(e.title)}</b><span>${esc(whenS(e))} · ${esc(e.venue)}</span></div></a>`).join('');
}
function strip(up){
  const ds=[];for(let i=0;i<14;i++)ds.push(key(addDays(now,i)));
  $('strip').innerHTML='<img class="car" id="car" src="art/tram.svg" alt="">'+ds.map(d=>{const n=fold(up.filter(e=>e.d===d)).length;return `<button data-d="${d}" class="${n?'':'none'}" aria-pressed="false"><small>${d===today?'Today':esc(fmtDy(d))}</small><b>${pd(d).getDate()}</b><span>${n?n+(n===1?' event':' events'):'Quiet'}</span></button>`}).join('');
  $('strip').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{day=day===b.dataset.d?'':b.dataset.d;mode='all';document.querySelectorAll('[data-w]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.w==='all'));render()}));
}
function boot(j){
  j.events=j.events.flatMap(e=>e.dates&&e.dates.length?e.dates.map(d=>({...e,d})):[e]).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
  data=j;const up=upcoming();
  $('fDate').textContent=pd(j.updated).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
  marquee(up);five(up);mail(up);strip(up);if(document.fonts)document.fonts.ready.then(()=>marquee(up));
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
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Brookline Weekender//EN','BEGIN:VEVENT','UID:'+ymd+'-'+Math.random().toString(36).slice(2)+'@brookline-this-week',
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
['shareMid'].forEach(id=>$(id).addEventListener('click',e=>share(e.currentTarget)));
['q','cat','hood'].forEach(id=>$(id).addEventListener('input',render));
addEventListener('claude:export',e=>e.detail.setRows('#list',upcoming().map(x=>({Date:x.d,Time:x.t,Event:x.title,Venue:x.venue+(x.addr?', '+x.addr:''),Neighborhood:x.hood,Category:x.cat,Cost:x.cost,Details:x.desc,Link:x.url}))));
fetch('events.json').then(r=>r.json()).then(boot).catch(()=>{$('list').innerHTML='<p class="empty">The listings could not load. Refresh the page to try again.</p>'});
}
