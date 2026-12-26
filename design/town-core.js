/* TOWN.draw('CRUMBS', {ground, town, ink}) returns an SVG: one word stretched to fill Brookline's real boundary. */
const TOWN=(()=>{
const D=__DATA__;
const n=D.top.length,at=(a,x)=>{const t=Math.max(0,Math.min(n-1.001,(x-D.x[0])/(D.x[1]-D.x[0])*(n-1))),i=t|0;return a[i]+(a[i+1]-a[i])*(t-i)};
const r=-D.rise*Math.PI/180,co=Math.cos(r),si=Math.sin(r),[cx,cy]=D.c;
const clean=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u2018\u2019]/g,"'").toUpperCase().replace(/[^A-Z0-9!?&'.$\- ]/g,'').trim().replace(/\s+/g,' ');
/* one line up to 9 characters, otherwise two lines of about the same length */
function split(s){s=clean(s);if(s.length<=9&&!/ /.test(s)||s.length<=5)return[s];const w=s.split(' ');if(w.length===1){const m=Math.ceil(s.length/2);return[s.slice(0,m),s.slice(m)]}
  let best=null;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),d=Math.abs(a.length-b.length);if(!best||d<best[0])best=[d,a,b]}return best.slice(1)}
function rings(text,F){let x=0;const out=[];for(const ch of text){if(ch===' '){x+=230;continue}const g=F[ch];if(!g)continue;let ring=null,p;
  const line=(q)=>{const m=Math.max(2,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/28));for(let i=1;i<=m;i++)ring.push([p[0]+(q[0]-p[0])*i/m,p[1]+(q[1]-p[1])*i/m]);p=q};
  const close=()=>{if(ring){line(ring[0]);ring.pop();out.push(ring)}};
  for(const s of g[1]){if(s[0]===0){close();p=[s[1]+x,s[2]];ring=[p]}else if(s[0]===1)line([s[1]+x,s[2]]);
    else{const c=[s[1]+x,s[2]],e=[s[3]+x,s[4]];for(let i=1;i<=7;i++){const t=i/7,u=1-t;ring.push([u*u*p[0]+2*u*t*c[0]+t*t*e[0],u*u*p[1]+2*u*t*c[1]+t*t*e[1]])}p=e}}
  close();x+=g[0]}return out}
function word(text){const L=Array.isArray(text)?text.map(clean):split(text),k=L.length;let d='';
  L.forEach((t,i)=>{const R=rings(t,t.replace(/ /g,'').length>(k>1?6:5)?D.tall:D.wide);if(!R.length)return;
    let a=1e9,b=-1e9,lo=1e9,hi=-1e9;for(const q of R)for(const [x,y] of q){a=Math.min(a,x);b=Math.max(b,x);lo=Math.min(lo,y);hi=Math.max(hi,y)}
    for(const q of R)d+='M'+q.map(([px,py])=>{const u=(px-a)/(b-a),v=(hi-py)/(hi-lo),x=D.x[0]+u*(D.x[1]-D.x[0]),T=at(D.top,x),B=at(D.bot,x),bend=.05*Math.sin(u*Math.PI*2);
      const s=j=>T+(B-T)*(j/k+(j>0&&j<k?bend:0)),y0=s(i)+(i?7:0),y1=s(i+1)-(i<k-1?7:0),y=y0+v*(y1-y0);
      return(cx+(x-cx)*co-(y-cy)*si).toFixed(1)+' '+(cy+(x-cx)*si+(y-cy)*co).toFixed(1)}).join('L')+'Z'});return d}
const art=(text,c)=>`<path d="${D.outline}" fill="${c.town}"/><path d="${word(text)}" fill="${c.ink}" fill-rule="evenodd"/>`;
const lines=(a,b)=>D.lines.map((p,i)=>`<path d="${p}" fill="${i%2?a:b}" style="--i:${i}"/>`).reverse().join('');
const draw=(text,c,o={})=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.box||'-12 -12 972 1024'}"${o.attr||' aria-hidden="true"'}>${o.lines?lines(...o.lines):''}${art(text,c)}</svg>`;
/* Three colours per picture: ground, town, ink. "text" is for words set on the ground. */
const looks={
ice:{ground:'#bfe3ff',town:'#1d3bb8',ink:'#ffffff',text:'#0f2270'},
ginger:{ground:'#f7b25c',town:'#5a2410',ink:'#fff0d2',text:'#3d1608'},
gold:{ground:'#5a2ba6',town:'#ffd23f',ink:'#260a4d',text:'#ffffff'},
curtain:{ground:'#b80f2c',town:'#33040f',ink:'#ff9cc4',text:'#ffffff'},
stage:{ground:'#17123f',town:'#ff4f9a',ink:'#ffe27a',text:'#ffffff'},
sauce:{ground:'#ffd23f',town:'#b8162a',ink:'#fff6d6',text:'#3a0a10'},
loud:{ground:'#ff6a42',town:'#2a0c5c',ink:'#ffe27a',text:'#1d0840'},
oil:{ground:'#c3c8ce',town:'#19191b',ink:'#ff6a42',text:'#19191b'},
baize:{ground:'#0d5c4d',town:'#ff9cc4',ink:'#0a3a31',text:'#ffffff'},
neon:{ground:'#6d1230',town:'#ff4f9a',ink:'#33040f',text:'#ffffff'},
paper:{ground:'#ffc3d8',town:'#1d3bb8',ink:'#ffe27a',text:'#1a1550'}};
/* The word for a listing. "word" and "look" in events.json win; otherwise the first match here. */
const rules=[[/hansel/i,'CRUMBS','ginger'],[/rapunzel/i,'HAIR','gold'],[/spaghetti/i,'SPAGHETTI','sauce'],[/home alone/i,'AAAAH!','paper'],[/frozen/i,'FROZEN','ice'],[/cool runnings/i,'SLED','baize'],[/wall-e/i,'ROBOT','oil'],[/good news gus/i,'NEWS','paper'],[/ice river/i,'MONKEY','ice'],[/reopening/i,"WE'RE BACK",'curtain'],
[/skat|rink/i,'SKATE','ice'],[/snow ?(people|m[ae]n)/i,'SNOW','ice'],[/magic|illusion/i,'TADA!','stage'],[/clown|circus/i,'HONK','sauce'],[/smash|gaming/i,'SMASH','loud'],[/chess/i,'CHECK','oil'],[/lego/i,'OUCH','sauce'],[/motor/i,'VROOM','oil'],[/sensory/i,'SQUISH','baize'],[/craft|paint|collage/i,'GLUE','sauce'],[/party animals/i,'ROAR','baize'],
[/sing-?along/i,'LA LA LA','curtain'],[/jamtones|concert|\bjam\b|\bband\b/i,'LOUD','loud'],[/orchestra|choir|recital|quartet|piano/i,'ENCORE','curtain'],[/jazz/i,'JAZZ','gold'],[/dance|ballet/i,'DANCE','loud'],[/puppet|marionette/i,'STRINGS','curtain'],[/storytime|author|reading|poet|novel/i,'READ','paper'],[/walk|hike|bird/i,'WALK','baize'],[/market|fair\b/i,'SNACKS','ginger'],[/\bauto\b|\bcars?\b/i,'CARS','oil'],[/kids. show|film|movie|cinema/i,'POPCORN','neon'],[/talk|lecture|histor/i,'LISTEN','paper']];
const names=Object.keys(looks);
function pick(e){let m=null;for(const t of [e.title,(e.venue||'')+' '+(e.cat||'')+' '+(e.desc||'')]){m=rules.find(q=>q[0].test(t||''));if(m)break}
  const w=clean(e.word)||(m?m[1]:'GO'),l=looks[e.look]||looks[m?m[2]:names[(e.title||'').length%names.length]];return{word:w,...l}}
return{draw,word,lines,clean,looks,pick,outline:D.outline}})();
if(typeof module!=='undefined')module.exports=TOWN;
