const p=require('puppeteer-core'),fs=require('fs');const BAR=2.368421,FPS=30;
// label, advances, warm seconds, bars, big caption, small caption, mode
const SH=[
['what_a_blue_sky',1,2,1.5,'White Nights','Dostoevsky’s love story, as a visual novel','title'],
['lonely_day',3,1,1,'A lonely dreamer'],
['the_girl',2,.6,1,'A girl by the canal'],
['arm_in_arm',2,1,1.5,'Four nights in Petersburg'],
['magic_phantasms',4,1,1,'He lives in daydreams'],
['divinely_eternal_city',3,1,1,''],
['on_the_stairs',2,.6,1,'She waits for someone else'],
['the_opera',0,2,1,''],
['second_night',0,2,1.5,'The complete book','Every line of the 1918 English translation','ui'],
['second_night',0,2,1.5,'In English and Arabic','','ar'],
['like_children',2,1,1,'With an original soundtrack'],
['bear_you_a_grudge',5,2,2.5,'“A whole moment of bliss! Is that not enough even for the whole of a man’s life?”','','quote'],
['how_it',0,2,2,'White Nights','Play it in your browser','title']];
let at=0;const J=SH.map((s,i)=>{const a=Math.round(at*BAR*FPS);at+=s[3];return{i,s,a,n:Math.round(at*BAR*FPS)-a}});
const test=process.argv[2]==='test';if(!test)console.log('frames',J.at(-1).a+J.at(-1).n);
fs.mkdirSync('reel/f',{recursive:true});fs.mkdirSync('reel/t',{recursive:true});
const Q=J.filter(j=>!process.env.ONLY||j.i==process.env.ONLY).sort((a,b)=>b.n-a.n);
const w=async()=>{const b=await p.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--mute-audio']});
 while(Q.length){const{i,s,a,n}=Q.shift(),[l,k,warm,,big,small,mode]=s;const g=await b.newPage();await g.setViewport({width:540,height:960,deviceScaleFactor:2});await g.goto('http://localhost:8123/');await g.waitForFunction('window.VN',{polling:100});
 const ui=mode==='ui'||mode==='ar';
 await g.addStyleTag({content:`${ui?'#title,#card,#toast{visibility:hidden!important}body{background:linear-gradient(#1b1d4d,#3b2f6b 60%,#14163c)!important}canvas,#game{transform:translateY(12px) scale(.62)!important;border-radius:34px}#game{box-shadow:0 0 0 7px #0c0d26,0 0 0 9px #5b57a0;overflow:hidden}':'#game>*:not(canvas),#title,#card,#say,#toast,#caption{opacity:0!important}'}
 #rc{position:fixed;left:26px;right:26px;top:${ui?'96px':'132px'};z-index:9999;color:#fdf6e8;text-align:center;text-shadow:0 2px 14px #10103a,0 0 30px #10103acc;text-wrap:balance}#rc b{display:block;font-weight:400;font-size:${mode==='title'?78:mode==='quote'?40:42}px;line-height:1.14;${mode==='quote'?'font-style:italic;':''}}#rc i{display:block;font-size:${ui?20:29}px;margin-top:12px;text-shadow:0 0 8px #10103a,0 2px 14px #10103a}#rk{position:fixed;inset:0;background:#10103a;z-index:10000}#rs{position:fixed;inset:0 0 50%;background:linear-gradient(#14163cb0,#14163c00);z-index:9998;display:${big&&!ui?'block':'none'}}`});
 await g.evaluate(async(l,k,warm,big,small,ar,ui)=>{Stage.paused=true;Stage.opt.quality='high';VN.pref.cps=1000;if(ui)VN.pref.size=1.4;if(ar)VN.pref.lang='ar';VN.apply&&VN.apply();
  const d=document.createElement('div');d.id='rc';d.dir='ltr';d.innerHTML='<b></b><i></i>';d.children[0].textContent=big;d.children[1].textContent=small||'';const f=getComputedStyle(document.querySelector('#title h1')||document.body).fontFamily;d.style.fontFamily=ar?'"Old Standard TT",Georgia,serif':f;const s=document.createElement('div');s.id='rs';const c=document.createElement('div');c.id='rk';document.body.append(s,d,c);
  Stage.size();VN.start(l);for(let i=0;i<k;i++){for(let j=0;j<25;j++)Stage.step(1/25);VN.vm.advance()}for(let j=0;j<warm*30;j++)Stage.step(1/30);await document.fonts.ready;await new Promise(r=>setTimeout(r,1200))},l,k,warm,big,small,mode==='ar',ui);
 const last=i===J.length-1;
 for(let f=0;f<n;f++){const t=f/FPS,T=n/FPS;const shot=!test||f===Math.round(n*.6);
  await g.evaluate((t,T,ui,first,last)=>{Stage.step(1/30);const e=x=>Math.max(0,Math.min(1,x));const c=document.getElementById('rc');const u=e((t-(first?0:.12))/.35);c.style.opacity=last?u:u*e((T-t)/.2);c.style.transform=`translateY(${(1-u)*10}px)`;document.getElementById('rk').style.opacity=last?Math.max(e((.2-t)/.2)*.6,e((t-T+.7)/.7)):first?0:e((.2-t)/.2)*.6;if(!ui)Stage.canvasScale=0},t,T,ui,i===0,last);
  if(shot){await g.evaluate(()=>Stage.render());await g.screenshot({path:test?`reel/t/${String(i).padStart(2,'0')}.jpg`:`reel/f/${String(a+f).padStart(4,'0')}.jpg`,type:'jpeg',quality:93})}}
 await g.close()}await b.close()};
Promise.all([w(),w(),w(),w()]).catch(e=>{console.error(e.message);process.exit(1)});
