// Called by build.py. Only the lesson animation and bundled drawing library run here.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{once}=require('node:events');
const [src,out]=process.argv.slice(2),assets=path.join(__dirname,'../assets');
const pw=require.resolve('playwright',{paths:[src,process.cwd(),__dirname]});
const {chromium}=require(pw);
function localBrowser(){
 if(process.env.CHROMIUM_PATH)return process.env.CHROMIUM_PATH;
 if(process.platform!=='darwin')return undefined;
 const dir=path.join(os.homedir(),'Library/Caches/ms-playwright');
 if(!fs.existsSync(dir))return undefined;
 const shell=fs.readdirSync(dir).filter(x=>/^chromium_headless_shell-\d+$/.test(x)).sort((a,b)=>b.localeCompare(a,'en',{numeric:true}));
 for(const name of shell){
  const file=path.join(dir,name,'chrome-headless-shell-mac-'+(process.arch==='arm64'?'arm64':'x64'),'chrome-headless-shell');
  if(fs.existsSync(file))return file;
 }
}
async function run(){
 const score=JSON.parse(fs.readFileSync(path.join(out,'timing.json'),'utf8'));
 const browser=await chromium.launch({headless:true,executablePath:localBrowser(),
    args:['--disable-background-networking','--disable-sync','--no-first-run','--disable-gpu']});
 try {
  const page=await browser.newPage({viewport:{width:1600,height:900}});
  await page.route('**/*',r=>r.abort());
  await page.setContent('<meta charset="utf-8"><canvas width="1600" height="900"></canvas>');
  await page.evaluate(data=>window.timeline=data,score);
  for (const file of [path.join(assets,'pen.js'),path.join(assets,'nib.js'),path.join(src,'scene.js')]){
   await page.addScriptTag({content:fs.readFileSync(file,'utf8')});
  }
  await page.evaluate(()=>document.fonts.ready);
  for(const [index,b] of score.beats.entries()){
   for(let frame=0;frame<b.frames;frame++){
    const jpg=await page.evaluate(([i,j])=>{
      const b=timeline.beats[i],t=j/timeline.fps;
      g.save();g.lineJoin=g.lineCap='round';rect(0,0,1600,900,paper);
      window.draw({...b,index:i,t,total:(b.frame+j)/timeline.fps,progress:cl(t/b.voice)});
      g.restore();
      return g.canvas.toDataURL('image/jpeg',.94).split(',')[1]
    },[index,frame]);
    const buf=Buffer.from(jpg,'base64');
    if(frame===Math.max(0,b.frames-2))fs.writeFileSync(path.join(out,'proof',b.id+'.jpg'),buf);
    if(!process.stdout.write(buf))await once(process.stdout,'drain')
   }
   console.error(b.id,b.frames)
  }
 }finally{await browser.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1})
