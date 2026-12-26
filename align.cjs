'use strict'
const {sharp,ort,path,opts,clamp,raw}=require('./detect.cjs')
const W=512,N=W*W
// facexlib の 5 点に最小二乗で位置合わせする。逆変換を使い元写真の座標で合成する。
const dst=[[192.98138,239.94708],[318.90277,240.19360],[256.63416,314.01935],[201.26117,371.41043],[313.08905,371.15118]]
function transform(f){
 const avg=(arr,k)=>arr.reduce((s,p)=>s+p[k],0)/arr.length
 let x=avg(f.pts,0),y=avg(f.pts,1),u=avg(dst,0),v=avg(dst,1)
 let a=0,b=0,d=0
 f.pts.forEach(([i,j],k)=>{let l=dst[k][0]-u,h=dst[k][1]-v;i-=x;j-=y;a+=i*l+j*h;b+=i*h-j*l;d+=i*i+j*j})
 a/=d;b/=d
 const e=a*a+b*b
 if(!Number.isFinite(e)||e<.001)throw Error('目と口の位置を確認できませんでした。')
 return {a,b,x,y,u,v,scale:Math.sqrt(e),map:(i,j)=>[u+(i-x)*a-(j-y)*b,v+(i-x)*b+(j-y)*a],inv:(l,h)=>[x+((l-u)*a+(h-v)*b)/e,y+((h-v)*a-(l-u)*b)/e]}
}
function sample(data,w,h,x,y,k=0,c=1){
 x=clamp(x,0,w-1.00001);y=clamp(y,0,h-1.00001)
 let i=x|0,j=y|0,idx=c*(j*w+i)+k,m=idx+w*c
 x-=i;y-=j
 return (1-y)*((1-x)*data[idx]+x*data[idx+c])+y*((1-x)*data[m]+x*data[m+c])
}
function reflect(x,w){let p=2*(w-1);x=Math.abs(x)%p;return x>=w-1?p-x:x}
async function align(im,f){
 let tf=transform(f),v=Buffer.alloc(3*N)
 let data=im.data
 if(tf.scale<.74)data=await raw(im).blur(.405/tf.scale).raw().toBuffer()
 for(let y=0;y<W;y++)for(let x=0;x<W;x++){
  let [i,j]=tf.inv(x,y);i=reflect(i,im.w);j=reflect(j,im.h)
  for(let z=0;z<3;z++)v[3*(x+W*y)+z]=Math.round(sample(data,im.w,im.h,i,j,z,3))
 }
 return v
}

// 位置合わせ後の顔を異なる解像度で観察する。192px では目や口、
// 小さい方では顔全体を手掛かりにして、細かな圧縮跡を拾いにくくする。
async function loadModels(){
 const open=n=>ort.InferenceSession.create(path.join(__dirname,n+'.onnx'),{...opts,enableMemPattern:false})
 const model=await open('4xFaceUpSharpLDAT')
 return {model,close:()=>model.release()}
}
async function predict(model,aligned,size,amount,flip=false){
 const n=size*size,w=size*4
 const small=await sharp(aligned,{raw:{width:W,height:W,channels:3}}).resize(size,size).raw().toBuffer()
 const image=()=>sharp(small,{raw:{width:size,height:size,channels:3}})
 const fine=await image().blur(.86).raw().toBuffer()
 const mid=await image().blur(1.92).raw().toBuffer()
 const y=(v,j)=>(v[j]+2*v[j+1]+v[j+2])*.25
 const t=new Float32Array(n*3)
 for(let i=0;i<n;i++){
  const j=i*3,a=y(small,j),b=y(fine,j),c=y(mid,j)
  const d=(a-b)*.85+(b-c)*.28
  const contrast=amount*13*Math.tanh(d/13)*clamp((Math.abs(d)-.2)/1.4)
  const p=flip?i+size-1-2*(i%size):i
  for(let z=0;z<3;z++)t[n*z+p]=clamp((small[j+z]+contrast)/255)
 }
 const rgb=new ort.Tensor('float32',t,[1,3,size,size])
 let r
 try{
  r=(await model.run({[model.inputNames[0]]:rgb}))[model.outputNames[0]]
  if(r.dims.join(',')!=='1,3,'+w+','+w)throw Error('復元モデルの出力サイズが一致しません。')
  const data=r.data,face=Buffer.alloc(3*w*w)
  for(let i=0;i<w*w;i++){
   const p=flip?i+w-1-2*(i%w):i
   for(let z=0;z<3;z++){
    const a=data[z*w*w+p]
    if(!Number.isFinite(a))throw Error('復元モデルの出力値が不正です。')
    face[3*i+z]=Math.round(255*clamp(a))
   }
  }
  return await sharp(face,{raw:{width:w,height:w,channels:3}}).resize(W,W).raw().toBuffer()
 }finally{r?.dispose();rgb.dispose()}
}
async function infer({model},aligned,flip=false){
 return predict(model,aligned,flip?144:192,flip?1.35:1.65,flip)
}
module.exports={transform,loadModels,align,infer,predict,sample}
