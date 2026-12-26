'use strict';
const path=require('node:path'),fs=require('node:fs'),sharp=require('sharp'),ort=require('onnxruntime-node');
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ramp=v=>{v=clamp(v);return v*v*(3-2*v)};
const opts={executionProviders:['cpu'],graphOptimizationLevel:'all',intraOpNumThreads:4,interOpNumThreads:1,enableCpuMemArena:false};
const input=async file=>{const {data,info}=await sharp(file,{limitInputPixels:60e6}).rotate().toColourspace('srgb').removeAlpha().raw().toBuffer({resolveWithObject:true});if(info.channels!==3)throw Error('RGB画像が必要です');return {data,w:info.width,h:info.height}};
const raw=(img)=>sharp(img.data,{raw:{width:img.w,height:img.h,channels:3}});
async function detect(img){
 const N=640,Q=N*N,s=N/Math.max(img.w,img.h),w=Math.round(img.w*s),h=Math.round(img.h*s);
 const v=new Float32Array(Q*3),b=await raw(img).resize(w,h,{fit:'fill'}).raw().toBuffer();
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let z=0;z<3;z++)v[y*N+x+Q*z]=b[(y*w+x)*3+2-z]
 const sess=await ort.InferenceSession.create(path.join(__dirname,'yunet.onnx'),opts);
 let o=await sess.run({input:new ort.Tensor('float32',v,[1,3,N,N])}),all=[];
 for(let d of [8,16,32]){
  let a=o['cls_'+d].data,t=o['obj_'+d].data,k=o['kps_'+d].data,b=o['bbox_'+d].data,n=N/d;
  for(let i=0;i<a.length;i++){
   let score=Math.sqrt(clamp(a[i])*clamp(t[i]));if(score<.62)continue;
   let x=i%n,y=Math.floor(i/n),sc=d/s,cx=(x+b[i*4])*sc,cy=(y+b[i*4+1])*sc,fw=Math.exp(b[i*4+2])*sc,fh=Math.exp(b[i*4+3])*sc;
   let pts=Array.from({length:5},(_,l)=>[(x+k[i*10+2*l])*sc,(y+k[i*10+2*l+1])*sc]);
   if(cx<0||cx>=img.w||cy<0||cy>=img.h||fw<42||fh<50)continue
   all.push({cx,cy,fw,fh,pts,score})
  }
 }
 for(let a of Object.values(o))a.dispose();await sess.release()
 let picks=[];
 for(let f of all.sort((a,b)=>b.score-a.score)){if(!picks.some(p=>Math.hypot((f.cx-p.cx)/p.fw,(f.cy-p.cy)/p.fh)<.5))picks.push(f)}
 if(!picks.length)throw Error('顔を検出できません。顔が見える元写真を指定してください。')
 if(picks.length>1)throw Error('複数の顔を検出しました。人物ごとの写真を指定してください。')
 return picks[0]
}
module.exports={path,fs,sharp,ort,clamp,ramp,opts,input,raw,detect}
if(require.main===module)(async()=>{for(let f of process.argv.slice(2)){const img=await input(f);console.log(f,JSON.stringify(await detect(img),(_,x)=>typeof x==='number'?Math.round(x*100)/100:x))}})()