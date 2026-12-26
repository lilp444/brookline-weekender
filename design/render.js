// Turns the drawings into PNGs for email, link previews and icons. Run: node design/render.js (needs playwright)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const R=path.resolve(__dirname,'..');
(async()=>{const b=await chromium.launch();
const font='<link href="https://fonts.googleapis.com/css2?family=Londrina+Solid:wght@400;900&display=swap" rel="stylesheet">';
async function shot(out,w,h,html,k=1,clear){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:k});await p.setContent(font+'<style>*{margin:0}body{overflow:hidden}svg,img{display:block}</style>'+html);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.screenshot({path:path.join(R,out),omitBackground:!!clear});await p.close()}
const svg=f=>fs.readFileSync(path.join(R,f),'utf8');
for(const f of fs.readdirSync(R+'/art')){const n=f.replace('.svg','');if(n==='tram'||n==='flock')continue;await shot(`email/img/${n}.png`,480,360,svg('art/'+f).replace('<svg ','<svg width="480" height="360" '),2)}
const scene=svg('design/scene.svg').replace(/>THE COOLIDGE</,'>COOLIDGE CORNER<');
const sc=(w,h,vb)=>scene.replace(/viewBox="[^"]*"/,`viewBox="${vb}" width="${w}" height="${h}"`);
await shot('email/img/street.png',600,386,`<div style="background:linear-gradient(#ffa598,#ffdcc6)">${sc(600,386,'330 140 1180 760')}</div>`,2);
await shot('email/img/tram.png',480,360,`<div style="background:linear-gradient(#1b2f5e,#5b5f93)">${sc(480,360,'640 180 960 720')}</div>`,2);
await shot('email/img/flock.png',600,170,`<div style="background:#ffd2c0;height:170px;padding:30px 40px 0;box-sizing:border-box;position:relative">${svg('art/flock.svg').replace('<svg ','<svg width="520" height="139" ')}<div style="position:absolute;left:0;right:0;bottom:0;height:7px;background:#fff"></div></div>`,2);
await shot('og.png',1200,630,`<div style="position:relative;height:630px;background:linear-gradient(#ffa598,#ffdcc6)"><div style="position:absolute;inset:auto 0 0">${sc(1200,585,'0 120 1600 780')}</div><div style="position:absolute;left:48px;top:40px;font:900 78px/.95 'Londrina Solid';color:#1d2420;width:480px">Brookline Weekender</div><div style="position:absolute;left:50px;top:206px;font:400 35px/1.1 'Londrina Solid';color:#1d2420;width:440px">Your Brookline weekend, planned by Thursday. Free.</div></div>`);
await shot('favicon-32.png',32,32,svg('favicon.svg').replace('<svg ','<svg width="32" height="32" '),1,true);
await shot('apple-touch-icon.png',180,180,svg('favicon.svg').replace('<svg ','<svg width="180" height="180" ').replace(/rx="14"/g,''));
await b.close()})();
