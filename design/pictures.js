// Puts the cover into the pages and makes the PNGs for email, link previews and icons. Run: node design/pictures.js (needs playwright)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),TOWN=require('../town.js');
const R=path.resolve(__dirname,'..'),at=f=>path.join(R,f);
const {WINE,PAPER,inks}=TOWN,STAY=['STAY IN','TOWN'],DEEP='#4b0c26';
const EV=JSON.parse(fs.readFileSync(at('events.json'))),INK=inks[EV.ink]||inks.blush;
const put=(file,name,svg)=>fs.writeFileSync(at(file),fs.readFileSync(at(file),'utf8').replace(new RegExp(`<!--${name}-->[^]*?<!--/${name}-->`),()=>`<!--${name}-->${svg}<!--/${name}-->`));
const onWine=i=>({town:i,ink:WINE}),VAR=s=>s.replaceAll(INK,'var(--ink)');
put('index.html','cover',VAR(TOWN.draw(STAY,onWine(INK),{lines:DEEP})));
put('free.html','cover',VAR(TOWN.draw('FREE',onWine(INK))));
put('february.html','cover',VAR(TOWN.draw(['NO','SCHOOL'],onWine(INK))));
const icon=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 -40 1080 1080"><rect x="-80" y="-40" width="1080" height="1080" fill="${WINE}"/><path d="${TOWN.outline}" fill="${inks.blush}"/></svg>`;
fs.writeFileSync(at('favicon.svg'),icon);
(async()=>{const b=await chromium.launch(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY,bypass:'localhost'}}:{});
async function shot(out,w,h,html,k=1){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:k});
  await p.setContent('<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&display=swap" rel="stylesheet"><style>*{margin:0;box-sizing:border-box}body{overflow:hidden;font-family:Archivo}svg{display:block}</style>'+html);
  await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:at(out)});await p.close()}
const size=(svg,w,h,css='')=>svg.replace('<svg ',`<svg width="${w}" height="${h}" style="overflow:visible;${css}" `);
fs.mkdirSync(at('email/img'),{recursive:true});
/* one picture per issue: "cover.word" in that issue's ink */
for(const f of fs.readdirSync(at('email')).filter(f=>/^issue-\d+\.json$/.test(f))){const n=f.match(/\d+/)[0],I=JSON.parse(fs.readFileSync(at('email/'+f)));
  await shot(`email/img/${n}-cover.png`,600,520,`<div style="background:${WINE};height:520px;display:grid;place-items:center">${size(TOWN.draw(I.cover.word.split('|'),onWine(inks[I.ink]||inks.blush)),463,489)}</div>`,2)}
await shot('og.png',1200,630,`<div style="background:${WINE};color:${PAPER};height:630px;position:relative;overflow:hidden">${size(TOWN.draw(STAY,onWine(INK),{lines:DEEP}),530,560,'position:absolute;right:64px;top:35px')}<div style="position:absolute;left:64px;top:64px;font:800 30px/1 Archivo;font-stretch:75%;text-transform:uppercase">Brookline Weekender</div><div style="position:absolute;left:64px;bottom:60px;width:470px;font:800 52px/1.05 Archivo;font-stretch:75%">Five good things to do in Brookline. Free, every Thursday.</div></div>`);
await shot('favicon-32.png',32,32,size(icon,32,32));
await shot('apple-touch-icon.png',180,180,size(icon,180,180));
await b.close()})();
