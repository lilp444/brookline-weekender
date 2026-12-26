// Puts the cover into the pages and makes the PNGs for email, link previews and icons. Run: node design/pictures.js (needs playwright)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),TOWN=require('../town.js');
const R=path.resolve(__dirname,'..'),at=f=>path.join(R,f);
const STAY=['STAY IN','TOWN'],NIGHT=['#1b1a5e','#2b3fd0'],SIGN={town:'#7d1536',ink:'#ff4f9a'};
const put=(file,name,svg)=>fs.writeFileSync(at(file),fs.readFileSync(at(file),'utf8').replace(new RegExp(`<!--${name}-->[^]*?<!--/${name}-->`),()=>`<!--${name}-->${svg}<!--/${name}-->`));
put('index.html','cover',TOWN.draw(STAY,SIGN,{lines:NIGHT}));
put('free.html','cover',TOWN.draw('FREE',{town:'#ffe27a',ink:'#b8162a'}));
put('february.html','cover',TOWN.draw('NO SCHOOL',{town:'#bfe3ff',ink:'#1d3bb8'}));
const icon=(bg,fg)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -40 1080 1080"><rect x="-60" y="-40" width="1080" height="1080" fill="${bg}"/><path d="${TOWN.outline}" fill="${fg}"/></svg>`;
fs.writeFileSync(at('favicon.svg'),icon('#6d1230','#ff4f9a'));
(async()=>{const b=await chromium.launch();
async function shot(out,w,h,html,k=1){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:k});
  await p.setContent('<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&display=swap" rel="stylesheet"><style>*{margin:0;box-sizing:border-box}body{overflow:hidden;font-family:Archivo}svg{display:block}</style>'+html);
  await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:at(out)});await p.close()}
const size=(svg,w,h,css='')=>svg.replace('<svg ',`<svg width="${w}" height="${h}" style="overflow:visible;${css}" `);
fs.mkdirSync(at('email/img'),{recursive:true});
/* issue pictures: a cover and one per pick, for every issue file */
for(const f of fs.readdirSync(at('email')).filter(f=>/^issue-\d+\.json$/.test(f))){const n=f.match(/\d+/)[0],I=JSON.parse(fs.readFileSync(at('email/'+f)));
  await shot(`email/img/${n}-cover.png`,600,560,`<div style="background:${NIGHT[0]};height:560px;position:relative;overflow:hidden">${size(TOWN.draw(I.cover.word.split('|'),SIGN,{lines:NIGHT}),494,520,'position:absolute;left:53px;top:20px')}</div>`,2);
  for(const [i,p] of I.picks.entries()){const c=TOWN.pick(p),big=i===0;const [w,h]=big?[600,500]:[232,232];
    await shot(`email/img/${n}-${i+1}.png`,w,h,`<div style="background:${c.ground};height:${h}px;display:flex;align-items:center;justify-content:center">${big?size(TOWN.draw(c.word,c),475,500):size(TOWN.draw(c.word,c),200,210)}</div>`,2)}}
await shot('og.png',1200,630,`<div style="background:${NIGHT[0]};height:630px;position:relative;overflow:hidden">${size(TOWN.draw(STAY,SIGN,{lines:NIGHT}),580,611,'position:absolute;right:30px;top:10px')}<div style="position:absolute;left:0;bottom:0;width:500px;background:#6d1230;color:#fff;padding:36px 34px 36px 44px"><div style="font:900 30px/1 Archivo;font-stretch:78%;text-transform:uppercase;color:#ffe27a;margin-bottom:18px">Brookline Weekender</div><div style="font:800 43px/1.05 Archivo;font-stretch:84%">Five good things to do in Brookline. Free, every Thursday.</div></div></div>`);
await shot('favicon-32.png',32,32,size(icon('#6d1230','#ff4f9a'),32,32));
await shot('apple-touch-icon.png',180,180,size(icon('#6d1230','#ff4f9a'),180,180));
await b.close()})();
