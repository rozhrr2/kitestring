// Run from any directory after npm ci. The default builds all five released media files.
const fs=require('node:fs');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const {createRequire}=require('node:module');
const {scene,W,H,STILL_H}=require('./design.cjs');
const deps=process.env.FILM_PACKAGES?createRequire(path.join(path.resolve(process.env.FILM_PACKAGES),'package.json')):require;
const work=path.join(__dirname,'.work'), output=path.resolve(__dirname,'../..');
const gsap=deps.resolve('gsap/dist/gsap.min.js');
const hyper=path.join(path.dirname(deps.resolve('hyperframes/package.json')),'bin','hyperframes.mjs');
const timeline=fs.readFileSync(path.join(__dirname,'timeline.js'),'utf8');
const ffmpeg=process.env.FFMPEG || 'ffmpeg';
function run(cmd,args,cwd=__dirname){
  const p=spawnSync(cmd,args,{stdio:'inherit',cwd,windowsHide:true});
  if(p.error) throw p.error;
  if(p.status!==0) throw Error(cmd+' exited '+p.status);
}
function prepare(theme,still){
  const dir=path.join(work,theme+(still?'-still':''));
  fs.mkdirSync(dir,{recursive:true});
  fs.copyFileSync(gsap,path.join(dir,'gsap.min.js'));
  fs.writeFileSync(path.join(dir,'index.html'),`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Kitestring</title><style>*{box-sizing:border-box}html,body{margin:0}svg{display:block}</style><script src="gsap.min.js"></script></head><body><main data-composition-id="film" data-width="${W}" data-height="${still?STILL_H:H}" data-start="0" data-duration="${still?1:14}">${scene(theme,still)}</main><script>${timeline}</script></body></html>`);
  return dir;
}
function render(theme,still){
  const dir=prepare(theme,still);
  const frames=path.join(work,theme+(still?'-still':'')+'-frames');
  run(process.execPath,[hyper,'render','--workers','1','--fps','24','--format','png-sequence','--output',frames],dir);
  if(still){fs.copyFileSync(path.join(frames,'frame_000001.png'),path.join(output,'receipt-still-'+theme+'.png'));return;}
  const base=['-hide_banner','-loglevel','error','-y','-threads','1','-filter_threads','1','-framerate','24','-start_number','1','-i',path.join(frames,'frame_%06d.png'),'-frames:v','336'];
  run(ffmpeg,[...base,'-c:v','libwebp_anim','-lossless','1','-pix_fmt','bgra','-compression_level','5','-loop','1','-threads','1',path.join(output,'receipt-'+theme+'.webp')]);
  if(theme==='light')run(ffmpeg,[...base,'-c:v','libx264','-preset','medium','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','-threads','2',path.join(output,'receipt.mp4')]);
}
const mode=process.argv[2]||'all';
for(const theme of ['light','dark'])for(const still of [false,true]){
  const label=theme+(still?'-still':'');
  if(mode==='prepare')prepare(theme,still); else if(mode==='all'||mode===label)render(theme,still);
}
