/* TOWN.draw('CRUMBS', {town, ink}) returns an SVG: one word fitted to Brookline's real shape.
   Stems stay straight and keep their weight. Only the heights change, along one calm curve inside the town line. */
const TOWN=(()=>{
const D=__DATA__;
const n=D.top.length,at=(a,x)=>{const t=Math.max(0,Math.min(n-1.001,(x-D.x[0])/(D.x[1]-D.x[0])*(n-1))),i=t|0;return a[i]+(a[i+1]-a[i])*(t-i)};
const r=-D.rise*Math.PI/180,co=Math.cos(r),si=Math.sin(r),[cx,cy]=D.c,W=D.x[1]-D.x[0];
const clean=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u2018\u2019]/g,"'").toUpperCase().replace(/[^A-Z0-9!?&'.$\- ]/g,'').trim().replace(/\s+/g,' ');
/* one line up to 7 characters, otherwise two lines of about the same length */
function split(s){s=clean(s);if(s.length<=7&&!/ /.test(s))return[s];const w=s.split(' ');if(w.length===1){const m=Math.ceil(s.length/2);return[s.slice(0,m),s.slice(m)]}
  let best=null;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),d=Math.abs(a.length-b.length);if(!best||d<best[0])best=[d,a,b]}return best.slice(1)}
const box=g=>{let a=1e9,b=-1e9,lo=1e9,hi=-1e9;for(const s of g)for(let i=1;i<s.length;i+=2){a=Math.min(a,s[i]);b=Math.max(b,s[i]);lo=Math.min(lo,s[i+1]);hi=Math.max(hi,s[i+1])}return[a,b,lo,hi]};
const CAP=D.faces.map(F=>box(F.H)[3]);
/* pairs that leave a hole between them sit closer */
const open={L:[0,1],T:[1,1],Y:[1,1],V:[1,1],A:[1,1],W:[.5,.5],P:[0,.6],F:[0,.8],J:[.6,0]};
const tuck=(a,b)=>{const p=(open[a]||[0,0])[1],q=(open[b]||[0,0])[0];return p&&q&&a!==b&&!(/[TVYWPF]/.test(a)&&/[TVYW]/.test(b))?Math.min(p,q)*.62:0};
const DIAG=/[AKMNSVWXYZ1247&?]/;   // these scale whole
/* where a letter's own crossbars are, so they keep their thickness too */
function bars(g,H){const ys=[];let p;for(const s of g){const e=s.slice(-2);if(s[0]===1&&Math.abs(e[1]-p[1])<3&&Math.abs(e[0]-p[0])>60)ys.push(e[1]);p=e}
  const m=ys.filter(y=>y>H*.27&&y<H*.73);if(m.length<2)return null;const lo=Math.min(...m),hi=Math.max(...m);return hi-lo<H*.3?[lo,hi]:null}
function layout(t,F,H,h,gap){ /* natural widths at height h, letters then squeezed or widened together */
  const L=[];let x=0,prev='';for(const ch of t){if(ch===' '){x+=gap*3.2;prev='';continue}const g=F[ch];if(!g)continue;const b=box(g),w=(b[1]-b[0])/H;if(prev)x+=gap-tuck(prev,ch)*w*h*.3;L.push({ch,g,b,x,w});x+=w*h;prev=ch}
  return{L,x}}
function word(text){const T=Array.isArray(text)?text.map(clean):split(text),k=T.length,gap=k>1?15:17;let d='';
  const mid=j=>x=>{const a=at(D.top,x),b=at(D.bot,x);return a+(b-a)*j/k};
  T.forEach((t,i)=>{
    const hAvg=(()=>{let s=0;for(let q=0;q<=20;q++){const x=D.x[0]+W*q/20;s+=(at(D.bot,x)-at(D.top,x))/k}return s/21-(k>1?gap/2:0)})();
    /* the face whose natural width is nearest, so letters are pulled as little as possible */
    let best=null;D.faces.forEach((F,f)=>{const l=layout(t,F,CAP[f],hAvg,gap),q=Math.abs(Math.log(W/l.x))*(W<l.x?1.15:1);if(l.L.length&&(!best||q<best.q))best={q,f}});
    if(!best)return;const F=D.faces[best.f],H=CAP[best.f];
    /* solve the letter scale so the line is exactly as long as the town allows */
    let lo=.05,hi=8;for(let q=0;q<40;q++){const m=(lo+hi)/2;layout(t,F,H,hAvg*m,gap).x>W?hi=m:lo=m}
    let sx=lo*hAvg/H;const widest=(t==='I'?.6:2)*hAvg/H;let off=0;if(sx>widest){sx=widest;off=(W-layout(t,F,H,sx*H,gap).x)/2}
    const top=mid(i),bot=mid(i+1),l=layout(t,F,H,sx*H,gap);
    for(const c of l.L){const x0=D.x[0]+off+c.x,diag=DIAG.test(c.ch),B=diag?null:bars(c.g,H);
      const small=c.b[3]-c.b[2]<H*.6;
      /* fixed zones top and bottom (and round crossbars); the rest of the height is taken by the stems */
      const Z=H*(/[COGQ0]/.test(c.ch)?.3:.24),fix=B?[[0,Z],[B[0]-6,B[1]+6],[H-Z,H]]:[[0,Z],[H-Z,H]];
      /* each letter gets a straight top and a straight foot between its own two edges, so its strokes stay straight */
      const x1=x0+(c.b[1]-c.b[0])*sx,tA=top(x0),tB=top(x1),bA=bot(x0),bB=bot(x1);
      const map=(px,py)=>{if(!small)py=(py-c.b[2])/(c.b[3]-c.b[2])*H;const x=x0+(px-c.b[0])*sx,z=(x-x0)/(x1-x0),t0=tA+(tB-tA)*z+(i?gap/2:0),b0=bA+(bB-bA)*z-(i<k-1?gap/2:0),h=b0-t0;let y;
        const nat=Math.min(sx,h/H*1.25),rest=fix.reduce((s,z)=>s+z[1]-z[0],0);
        if(diag||small||h<sx*H*1.25||nat*rest>=h*.92)y=py/H*h;
        else{const flex=(h-nat*rest)/(H-rest);y=0;let q=0;if(py<0)y=py*nat;else{for(const z of fix){if(py<=z[0]){y+=(py-q)*flex;q=null;break}y+=(z[0]-q)*flex;if(py<=z[1]){y+=(py-z[0])*nat;q=null;break}y+=(z[1]-z[0])*nat;q=z[1]}if(q!==null)y+=(py-q)*nat}}
        const Y=b0-Math.max(0,Math.min(h,y));return[cx+(x-cx)*co-(Y-cy)*si,cy+(x-cx)*si+(Y-cy)*co]};
      const f=v=>v[0].toFixed(1)+' '+v[1].toFixed(1);let p,s0;
      const arc=(fn,m)=>{for(let j=0;j<m;j++){const a=map(...fn(j/m)),b=map(...fn((j+1)/m)),q=map(...fn((j+.5)/m));d+='Q'+f([2*q[0]-(a[0]+b[0])/2,2*q[1]-(a[1]+b[1])/2])+' '+f(b)}};
      const line=e=>{d+='L'+f(map(...e));p=e};
      for(const s of c.g){if(s[0]===0){if(p&&(p[0]!==s0[0]||p[1]!==s0[1]))line(s0);if(p)d+='Z';p=s0=[s[1],s[2]];d+='M'+f(map(...p))}
        else if(s[0]===1)line([s[1],s[2]]);
        else{const a=p,c1=[s[1],s[2]],e=[s[3],s[4]];arc(t=>[(1-t)*(1-t)*a[0]+2*t*(1-t)*c1[0]+t*t*e[0],(1-t)*(1-t)*a[1]+2*t*(1-t)*c1[1]+t*t*e[1]],2);p=e}}
      if(p[0]!==s0[0]||p[1]!==s0[1])line(s0);d+='Z';p=null}
  });return d}
const art=(text,c)=>`<path d="${D.outline}" fill="${c.town}"/><path d="${word(text)}" fill="${c.ink}"/>`;
/* the lines around the town: Boston */
const lines=(color,w=8)=>D.lines.map((p,i)=>`<path d="${p}" fill="none" stroke="${color}" stroke-width="${w}" opacity="${(1-i/D.lines.length).toFixed(2)}"/>`).join('');
/* Two printing inks and paper. Wine never changes; the second ink changes with the issue ("ink" in events.json and issue-NN.json). */
const WINE='#5c1130',PAPER='#f7f6f3',inks={blush:'#f2a9bd',ice:'#a9c7e8',butter:'#efcb62',moss:'#a8c39b'};
const draw=(text,c,o={})=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.box||'-2 -2 951 1004'}"${o.attr||' aria-hidden="true"'}>${o.lines?lines(o.lines):''}${art(text,c)}</svg>`;
/* The word for a listing: "word" in events.json wins, otherwise the first match here. Six letters read best. */
const rules=[[/hansel/i,'CRUMBS'],[/rapunzel/i,'HAIR'],[/spaghetti/i,'PASTA'],[/home alone/i,'AAAH!'],[/frozen/i,'FROZEN'],[/cool runnings/i,'SLED'],[/wall-e/i,'ROBOT'],[/good news gus/i,'NEWS'],[/ice river/i,'MONKEY'],[/reopening/i,'BACK'],
[/skat|rink/i,'SKATE'],[/snow ?(people|m[ae]n)/i,'SNOW'],[/magic|illusion/i,'TADA!'],[/clown|circus/i,'HONK'],[/smash|gaming/i,'SMASH'],[/chess/i,'CHECK'],[/lego/i,'OUCH'],[/motor/i,'VROOM'],[/sensory/i,'SQUISH'],[/craft|paint|collage/i,'GLUE'],[/party animals/i,'ROAR'],
[/sing-?along/i,'LA LA'],[/jamtones|concert|\bjam\b|\bband\b/i,'LOUD'],[/orchestra|choir|recital|quartet|piano/i,'BRAVO'],[/jazz/i,'JAZZ'],[/dance|ballet/i,'DANCE'],[/puppet|marionette/i,'STRING'],[/storytime|author|reading|poet|novel/i,'READ'],[/walk|hike|bird/i,'WALK'],[/market|fair\b/i,'SNACKS'],[/\bauto\b|\bcars?\b/i,'CARS'],[/kids. show|film|movie|cinema/i,'MOVIE'],[/talk|lecture|histor/i,'LISTEN']];
function pick(e){let m=null;for(const t of [e.title,(e.venue||'')+' '+(e.cat||'')+' '+(e.desc||'')]){m=rules.find(q=>q[0].test(t||''));if(m)break}return clean(e.word)||(m?m[1]:'GO')}
return{draw,word,lines,clean,pick,inks,WINE,PAPER,outline:D.outline}})();
if(typeof module!=='undefined')module.exports=TOWN;
