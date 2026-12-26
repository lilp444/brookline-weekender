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
let ink=TOWN.inks.blush;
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
const soon='Sign-ups open here before the first issue, on Thursday, January 7.';
['1','3'].forEach(n=>{const f=$('f'+n),i=$('e'+n),m=$('m'+n),b=f.querySelector('button');if(!KIT_FORM)m.textContent=soon;
  f.addEventListener('submit',async ev=>{ev.preventDefault();
    if(b.disabled)return;
    const v=i.value.trim();
    if(!/^\S+@\S+\.\S+$/.test(v)){m.textContent='Enter an address like you@example.com.';m.classList.add('bad');i.setAttribute('aria-invalid','true');i.focus();return}
    m.classList.remove('bad');i.removeAttribute('aria-invalid');
    if(!KIT_FORM){m.textContent='Not open yet, so your address was not saved. '+soon;return}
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
  const q=$('q').value.trim().toLowerCase(),h=$('hood').value;
  return upcoming().filter(e=>{
    if(day&&e.d!==day)return false;
    if(mode==='kids'&&e.cat!=='Kids')return false;
    if(mode==='eve'&&!isEve(e))return false;
    if(mode==='weekend'&&(e.d<wkndA||e.d>wkndB))return false;
    if(mode==='free'&&!isFree(e))return false;
    if(h&&e.hood!==h)return false;
    if(q&&!(e.title+' '+e.venue+' '+e.addr+' '+e.desc+' '+e.hood+' '+e.cat).toLowerCase().includes(q))return false;
    return true});
}
const PARK={'Coolidge Corner':'Parking: Centre St meters, free Sundays and after 8 pm','Brookline Village':'Parking: Station St meters or One Brookline Place garage','South Brookline':'Parking: on site, limited'};
const stop=e=>STOP[e.hood]||e.hood;
const price=e=>/^see (web)?site$/i.test(e.cost||'')?'Price on their site':e.cost;
const entry=e=>/^see site$/i.test(e.entry||'')?'':e.entry;
/* "Sun 10:30 am, 1, 3 pm; Mon to Wed 10:30 am, 1 pm" on a Monday is ["10:30 am","1 pm"] */
const DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function times(e){let t=e.t||'';
  if(t.includes(';')){const w=pd(e.d).getDay();for(const s of t.split(/;\s*/)){const m=/^(\w{3})(?: to (\w{3}))? (.*)/.exec(s),a=m?DAYS.indexOf(m[1]):-1;if(a<0)continue;const b=m[2]?DAYS.indexOf(m[2]):a;if(a<=b?w>=a&&w<=b:w>=a||w<=b){t=m[3];break}}}
  const L=t.split(/,\s*/);for(let i=L.length-2;i>=0;i--)if(/^\d[\d:]*$/.test(L[i]))L[i]+=' '+(/(am|pm)/.exec(L[i+1])||['pm'])[0];return L}
/* "Dec 28, 29 and 30" */
const also=d=>{let m='';const p=d.map(x=>{const s=fmtMD(x),[a,b]=s.split(' ');if(a===m)return b;m=a;return s});return p.length>1?p.slice(0,-1).join(', ')+' and '+p.at(-1):p[0]};
const facts=(e,full)=>`<dl class="facts"><dt class="sr">Where</dt><dd><b>${esc(e.venue)}</b>${full&&e.addr?', '+esc(e.addr):''}</dd><dt class="sr">Who and how much</dt><dd>${esc([ages(e)||e.cat,price(e)].filter(Boolean).join('. ').replace(/ (kids|adults|members|fee)\b/g,'\u00a0$1'))}</dd>${full&&entry(e)&&entry(e)!==price(e)&&!/^buy ticket/i.test(entry(e))?`<dd>${esc(entry(e))}</dd>`:''}<dt class="sr">Getting there</dt><dd>${esc(stop(e))}</dd>${full&&PARK[e.hood]?`<dd>${esc(PARK[e.hood])}</dd>`:''}</dl>`;
const ics=e=>`<button class="lk" type="button" data-ics="${esc(e.d+'|'+e.title+'|'+e.venue)}">Add to my calendar</button>`;
const row=e=>`<article class="ev"><p class="tm">${times(e).map(x=>`<span>${esc(x)}</span>`).join('')}${picked.has(e.title)?'<i>Our pick</i>':''}</p><div class="wt"><h4><a href="${esc(e.url)}">${esc(e.title)}</a></h4><p>${esc(e.desc)}</p>${e.also.length?`<p class="also">Also ${esc(also(e.also))}</p>`:''}${ics(e)}</div>${facts(e,1)}</article>`;
let picked=new Set();
function render(){
  const all=fold(filtered());const lim=!showAll&&!day&&mode==='all'&&!$('q').value.trim()&&!$('hood').value;
  const ev=lim?all.filter(e=>e.d<=cut):all;const later=all.length-ev.length;
  $('moreBtn').hidden=!later;if(later)$('moreBtn').textContent='Show '+later+' later '+(later===1?'listing':'listings');
  const days=[...new Set(ev.map(e=>e.d))];
  $('count').textContent=all.length?all.length+(ev.length===1?' listing':' listings')+(day?' on '+fmtDay(day)+', '+fmtMD(day):''):'';
  $('list').innerHTML=days.length?days.map(d=>`<div class="day g"><div class="dayh"><h3>${d===today?'Today':esc(fmtDay(d))}</h3><span>${esc(pd(d).toLocaleDateString('en-US',{month:'long',day:'numeric'}))}</span></div><div class="evs">${ev.filter(e=>e.d===d).map(row).join('')}</div></div>`).join(''):'<p class="empty">'+(day&&mode==='all'?'Nothing listed that day yet. ':$('q').value.trim()?'Nothing matches \u201c'+esc($('q').value.trim())+'\u201d. ':'Nothing matches. ')+'<button class="lk" type="button" data-clear>Show everything</button></p>';
  document.querySelectorAll('#strip button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===day));
  try{localStorage.setItem('btw',JSON.stringify({mode,hood:$('hood').value}))}catch(e){}
}
function setMode(m,quiet){mode=m;day='';document.querySelectorAll('[data-w]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===m));if(!quiet)render()}

/* five picks inside the next two weeks; if there are fewer, the best-scored listings fill in */
const picks=up=>{const f=fold(up.filter(e=>e.d<=cut));return [...f.filter(e=>e.pick),...f.filter(e=>!e.pick).sort((a,b)=>(b.score||0)-(a.score||0))].slice(0,5).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0)};
const whenS=e=>(e.d===today?'Today':fmtDay(e.d)+', '+fmtMD(e.d));
function five(up){
  const p=picks(up);if(!p.length){$('fv').innerHTML='<p class="empty">New picks land Thursday.</p>';return}
  picked=new Set(p.map(e=>e.title));
  $('fiveNote').textContent='Chosen from '+fold(up).length+' upcoming listings. Nobody can pay to be here.';
  $('fv').innerHTML=p.map((e,i)=>{const tk=/ticket/i.test(e.entry||'')?'Get tickets':'See details';return `<article class="pk" data-word="${esc(TOWN.pick(e))}"><p class="when"><span>${esc(whenS(e))}, ${esc(times(e)[0])}</span></p><h3><a href="${esc(e.url)}">${esc(e.title)}</a></h3><div class="bd"><p class="wd" aria-hidden="true">${esc(TOWN.pick(e).replace(/^(.)(.*?)([!?]?)$/,(m,a,b,c)=>a+b.toLowerCase()+(c||'.')))}</p><p class="ds">${esc(e.desc)}</p><a class="${i?'lk':'btn'}" href="${esc(e.url)}">${tk}<span class="sr"> for ${esc(e.title)}</span></a></div>${facts(e)}</article>`}).join('');
  /* one picture: it takes the word of whichever pick you are reading */
  const rows=[...document.querySelectorAll('.pk')];let cur=rows[0],now='';const fill=r=>{rows.forEach(x=>x.classList.toggle('now',x===r));const w=r.dataset.word;if(w!==now)$('fvPic').innerHTML=TOWN.draw(w,{town:TOWN.WINE,ink:ink});now=w};fill(cur);
  if(matchMedia('(min-width:901px)').matches){
    const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting)fill(cur=x.target)}),{rootMargin:'-30% 0px -69% 0px'});
    rows.forEach(r=>{io.observe(r);r.addEventListener('pointerenter',()=>fill(r));r.addEventListener('pointerleave',()=>fill(cur));r.addEventListener('focusin',()=>fill(r))})}
}
function strip(up){
  const ds=[];for(let i=0;i<14;i++)ds.push(key(addDays(now,i)));
  $('strip').innerHTML=ds.map(d=>{const n=fold(up.filter(e=>e.d===d)).length;return `<button data-d="${d}" class="${n?'':'none'}" aria-pressed="false"><small>${d===today?'Today':esc(fmtDy(d))}</small><b>${pd(d).getDate()}</b><span>${n?n+(n===1?' thing':' things'):'Quiet'}</span></button>`}).join('');
  $('strip').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{day=day===b.dataset.d?'':b.dataset.d;mode='all';document.querySelectorAll('[data-w]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.w==='all'));render()}));
}
const curl=o=>typeof o==='string'?(/^https?:/.test(o)?o:o.replace(/(^|[\s(])'/g,'$1\u2018').replace(/'/g,'\u2019').replace(/(^|[\s(])"/g,'$1\u201c').replace(/"/g,'\u201d').replace(/(\d) (am|pm)\b/g,'$1\u00a0$2')):Array.isArray(o)?o.map(curl):o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,curl(v)])):o;
function boot(j){
  j=curl(j);if(TOWN.inks[j.ink]){ink=TOWN.inks[j.ink];document.documentElement.style.setProperty('--ink',ink)}
  j.events=j.events.flatMap(e=>e.dates&&e.dates.length?e.dates.map(d=>({...e,d})):[e]).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
  data=j;const up=upcoming();
  $('fDate').textContent=pd(j.updated).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
  five(up);strip(up);ownDraw();
  try{const ld={'@context':'https://schema.org','@graph':fold(up).slice(0,40).map(e=>{const m=/(\d{1,2})(?::(\d\d))?\s*(am|pm)/i.exec(e.t||'');let st=e.d;if(m){let h=+m[1]%12;if(/pm/i.test(m[3]))h+=12;st+='T'+String(h).padStart(2,'0')+':'+(m[2]||'00')}
    return {'@type':'Event',name:e.title,startDate:st,eventStatus:'https://schema.org/EventScheduled',eventAttendanceMode:e.hood==='Online'?'https://schema.org/OnlineEventAttendanceMode':'https://schema.org/OfflineEventAttendanceMode',
      location:e.hood==='Online'?{'@type':'VirtualLocation',url:e.url}:{'@type':'Place',name:e.venue,address:{'@type':'PostalAddress',streetAddress:e.addr||'',addressLocality:'Brookline',addressRegion:'MA',addressCountry:'US'}},
      description:e.desc,url:e.url,...(isFree(e)?{isAccessibleForFree:true}:{})}})};
    const sc=document.createElement('script');sc.type='application/ld+json';sc.textContent=JSON.stringify(ld);document.head.appendChild(sc)}catch(e){}
  const opts=k=>[...new Set(j.events.map(e=>e[k]))].sort().map(v=>`<option>${esc(v)}</option>`).join('');
  $('hood').insertAdjacentHTML('beforeend',opts('hood'));
  if(st.hood)$('hood').value=st.hood;if(st.mode)setMode(st.mode,true);
  const dated=j.town.filter(n=>n.due&&n.due>=today).sort((a,b)=>a.due<b.due?-1:1),rest=j.town.filter(n=>!n.due);
  $('notices').innerHTML=dated.map(n=>`<div class="nt"><p class="d">${esc(fmtMD(n.due))}</p><div><h4><a href="${esc(n.url)}">${esc(n.title)}</a></h4><p>${esc(n.desc)}</p></div></div>`).join('')+(rest.length?`<ul class="more">${rest.map(n=>`<li><a href="${esc(n.url)}"><b>${esc(n.title)}.</b></a> ${esc(n.desc)}</li>`).join('')}</ul>`:'');
  if(j.theme&&today<=j.theme.to&&key(addDays(now,10))>=j.theme.from){$('theme').hidden=false;$('theme').textContent=j.theme.note}
  $('evNote').textContent=j.everyNote||'';
  $('evList').innerHTML=(j.every||[]).map(x=>`<div class="row"><b><a href="${esc(x.url)}">${esc(x.title)}</a></b><p>${esc(x.when)}</p><p>${esc(/^\d/.test(x.ages)?'Ages '+x.ages.replace('-','\u2013'):x.ages)}. ${esc(x.entry)}.</p></div>`).join('');
  $('ahList').innerHTML=(j.ahead||[]).map(x=>`<div class="row"><b><a href="${esc(x.url)}">${esc(x.title)}</a></b><p>${esc(x.desc)}</p></div>`).join('');
  /* "Kids' Shows: Home Alone, Frozen" and "Behemoth!, Elsinore, ..." become one film a line */
  $('films').innerHTML=j.screen.map(f=>{const m=/^([^:]*shows?): (.+)$/i.exec(f.title),L=(m?m[2]:f.title).split(/,\s+/);return `<div class="fl"><p>${esc(m?m[1]+', '+f.note.toLowerCase():f.note)}</p><ul>${L.map(t=>`<li><a href="${esc(f.url)}">${esc(t)}</a></li>`).join('')}</ul></div>`}).join('');
  render();
}
document.querySelectorAll('[data-w]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.w)));
$('moreBtn').addEventListener('click',()=>{showAll=true;render()});
$('list').addEventListener('click',ev=>{if(ev.target.closest('[data-clear]')){$('q').value='';$('hood').value='';setMode('all');return}
  const b=ev.target.closest('[data-ics]');if(!b)return;const [d,ti,vn]=b.dataset.ics.split('|');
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
let ownN=-1;
const ownDraw=()=>{const k=Object.values(TOWN.inks),i=ownN<0?ink:k[ownN%k.length],w=TOWN.clean($('ownW').value)||'NO';$('ownPic').innerHTML=TOWN.draw(w,{town:i,ink:TOWN.WINE},{attr:` role="img" aria-label="${esc(w)}, filling the shape of Brookline"`});return{w,i}};
$('ownW').addEventListener('input',ownDraw);$('ownC').addEventListener('click',()=>{const k=Object.values(TOWN.inks);ownN=ownN<0?k.indexOf(ink)+1:ownN+1;ownDraw()});
$('ownS').addEventListener('click',()=>{const {w,i}=ownDraw(),im=new Image();im.onload=()=>{const k=document.createElement('canvas');k.width=1080;k.height=1350;const x=k.getContext('2d');x.fillStyle=TOWN.WINE;x.fillRect(0,0,1080,1350);x.drawImage(im,96,72,888,937);x.fillStyle=TOWN.PAPER;x.fontStretch='condensed';x.font='800 60px Archivo, Arial, sans-serif';x.fillText('Stay in town.',72,1176);x.fontStretch='normal';x.font='400 30px Archivo, Arial, sans-serif';x.fillText('Five good things to do in Brookline, free every Thursday',72,1232);x.fillText(SITE.replace(/^https:\/\/|\/$/g,''),72,1278);
  k.toBlob(async b=>{const f=new File([b],'brookline-'+w.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.png',{type:'image/png'});
    try{if(/Mobi|Android|iPhone|iPad/.test(navigator.userAgent)&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e&&e.name==='AbortError')return}
    const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},'image/png')};
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(TOWN.draw(w,{town:i,ink:TOWN.WINE},{attr:' width="888" height="937"'}))});
ownDraw();
['shareMid'].forEach(id=>$(id).addEventListener('click',e=>share(e.currentTarget)));
['q','hood'].forEach(id=>$(id).addEventListener('input',render));
addEventListener('claude:export',e=>e.detail.setRows('#list',upcoming().map(x=>({Date:x.d,Time:x.t,Event:x.title,Venue:x.venue+(x.addr?', '+x.addr:''),Neighborhood:x.hood,Category:x.cat,Cost:x.cost,Details:x.desc,Link:x.url}))));
fetch('events.json').then(r=>r.json()).then(boot).catch(()=>{$('list').innerHTML='<p class="empty">The listings could not load. Refresh the page to try again.</p>'});
}
