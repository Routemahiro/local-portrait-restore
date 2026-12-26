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
async function loadModels(){
 const open=n=>ort.InferenceSession.create(path.join(__dirname,n+'.onnx'),{...opts,enableMemPattern:false})
 const gf=await open('gf14'),parts=await open('parts')
 return {gf,parts,close:async()=>{await gf.release();await parts.release()}}
}
async function infer(models,aligned,flip=false){
 const t=new Float32Array(3*N)
 for(let i=0;i<N;i++)for(let z=0;z<3;z++)t[z*N+i]=aligned[3*(flip?(i^511):i)+z]/255
 const rgb=new ort.Tensor('float32',t,[1,3,W,W])
 const r=(await models.gf.run({rgb})).rgb_out
 let face=Buffer.alloc(3*N)
 for(let i=0;i<N;i++)for(let z=0;z<3;z++){
  let n=r.data[z*N+i];if(!Number.isFinite(n))throw Error('復元結果が不正です。')
  face[3*(flip?(i^511):i)+z]=Math.round(255*clamp(n))
 }
 r.dispose()
 let mask
 if(!flip){
  const p=(await models.parts.run({rgb})).argmax
  mask=Buffer.alloc(N);for(let i=0;i<N;i++)mask[i]=Number(p.data[i])
  p.dispose()
 }
 rgb.dispose()
 return {face,mask}
}
module.exports={transform,loadModels,align,infer,sample}
