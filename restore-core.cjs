'use strict'
const {clamp,ramp,sharp,raw}=require('./detect.cjs')
const {transform,sample,align,infer}=require('./align.cjs')
const W=512,N=W*W,plane=()=>new Float32Array(N)
function map(fn){let a=plane();for(let i=0;i<N;i++)a[i]=fn(i);return a}
const lum=(d,i)=>.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]
const mono=data=>map(i=>lum(data,3*i))
// 3回の移動平均で、顔の大きさに依存しない幅の平滑化をする。
function blur(inp,s){
 let a=inp,b=plane(),out=plane(),lo=Math.floor((Math.sqrt(4*s*s+1)-1)*.5),n=Math.round((3*s*s-lo*(lo+1))*1.5/(lo+1))
 for(let z=0;z<3;z++){
  const r=z<n?lo+1:lo
  if(!r)continue
  const t=1/(2*r+1)
  for(let y=0;y<W;y++){
   const j=y*W;let v=(r+1)*a[j]
   for(let k=1;k<=r;k++)v+=a[j+k]
   for(let x=0;x<W;x++){
    b[j+x]=v*t
    v+=a[j+Math.min(W-1,x+r+1)]-a[j+Math.max(0,x-r)]
   }
  }
  for(let x=0;x<W;x++){
   let v=(r+1)*b[x]
   for(let k=1;k<=r;k++)v+=b[x+W*k]
   for(let y=0;y<W;y++){
    out[x+y*W]=v*t
    v+=b[x+W*Math.min(W-1,y+r+1)]-b[x+W*Math.max(0,y-r)]
   }
  }
  a=out
 }
 return a
}
// 検出した両目・鼻・口角の座標を使う。どの部分も境界を連続的に減衰させる。
function regions(f,tf){
 const [l,r,n,a,b]=f.pts.map(p=>tf.map(...p))
 const x=(l[0]+r[0]+a[0]+b[0])/4,y=(l[1]+r[1])*.5
 const gap=clamp((r[0]-l[0])/126,.78,1.15)
 const oval=([u,v],w,h)=>map(i=>ramp((1-((i%W-u)/w)**2-(((i>>9)-v)/h)**2)*1.32))
 const head=oval([x,y+3],254,269)
 const skin=oval([x,y+36],182*gap,198)
 const L=oval([l[0],l[1]-11],67*gap,51),R=oval([r[0],r[1]-11],67*gap,51)
 const nose=oval([n[0],n[1]-6],56,40)
 const eyes=map(i=>Math.max(L[i],R[i],nose[i]*.32))
 const mouth=oval([(a[0]+b[0])/2,(a[1]+b[1])/2],Math.max(74,(b[0]-a[0])*.87),49)
 const hair=map(i=>(1-skin[i])*ramp((y+62-(i>>9))/128))
 return {head,skin,eyes,mouth,hair,nose}
}
function remap(layer,u,v){return map(i=>sample(layer,W,W,(i%W)+u[i],(i>>9)+v[i]))}
function registration(ref,pred,scale){
 // 元画像と予測像の輝度を揃え、各部のずれを小さく戻す。
 const u=plane(),v=plane()
 for(let [s,k] of [[3.1,10],[1.68,6],[1.06,4]]){
  const src=blur(ref,s),dst=remap(blur(pred,Math.hypot(s,scale)),u,v)
  const diff=map(i=>src[i]-dst[i]),low=blur(diff,k*1.5)
  const xx=plane(),xy=plane(),yy=plane(),xt=plane(),yt=plane()
  for(let i=W+1;i<N-W-1;i++){
   const x=(dst[i+1]-dst[i-1])*.5,y=(dst[i+W]-dst[i-W])*.5,t=clamp(diff[i]-.74*low[i],-24,24)
   xx[i]=x*x;xy[i]=x*y;yy[i]=y*y;xt[i]=x*t;yt[i]=y*t
  }
  let A=blur(xx,k),B=blur(xy,k),C=blur(yy,k),D=blur(xt,k),E=blur(yt,k),U=plane(),V=plane()
  for(let i=0;i<N;i++){
   let a=A[i]+1.7,b=B[i],c=C[i]+1.7,det=a*c-b*b
   U[i]=clamp((c*D[i]-b*E[i])/det,-2.3,2.3);V[i]=clamp((a*E[i]-b*D[i])/det,-2.3,2.3)
  }
  U=blur(U,k*.54);V=blur(V,k*.54)
  for(let i=0;i<N;i++){u[i]+=U[i]*.61;v[i]+=V[i]*.61}
 }
 return {u,v}
}
function fit(src,target,mask){
 let min=Infinity,sigma=0
 const low=blur(src,9),high=blur(target,9)
 for(let r of [0,.85,1.25,1.65,2.1,2.6,3.15,3.85,4.75,5.8]){
  let p=blur(target,r),cost=0,count=0
  for(let i=0;i<N;i+=3){
   if(mask[i]<.74)continue
   let d=p[i]-src[i]+.82*(low[i]-high[i]);cost+=Math.min(d*d,260);count++
  }
  if(count<2000)throw Error('顔の領域が不明瞭です。元写真を確認してください。')
  if(cost/count<min){min=cost/count;sigma=r}
 }
 return {sigma,error:Math.sqrt(min)}
}
function candidate(source,face,mask){
 const y=mono(face),s=blur(source,.85),p=blur(y,.85)
 const {sigma}=fit(s,p,mask),{u,v}=registration(source,y,sigma)
 let out=remap(y,u,v),test=fit(s,blur(out,.85),mask)
 const blurred=blur(out,Math.hypot(test.sigma,.85)),diff=map(i=>s[i]-blurred[i]),bias=blur(diff,8)
 const errors=blur(map(i=>Math.min(625,(diff[i]-.74*bias[i])**2)),5)
 return {out,u,v,test,face,errors}
}

// 元解像度で輪郭の裏付けを測る。小さい顔では縮小時のコントラスト低下も補う。
async function finish(im,f,out,box,alpha,detail,uncertain,sourceKeep){
 const {left,top,width:w,height:h}=box,rawBox={width:w,height:h,channels:3}
 const src=await raw(im).extract(box).raw().toBuffer()
 const roi=await raw({...im,data:out}).extract(box).raw().toBuffer()
 const blurImage=(a,s)=>sharp(a,{raw:rawBox}).blur(s).raw().toBuffer()
 const radius=Math.max(.85,f.fh*.003)
 const a=await blurImage(roi,radius),b=await blurImage(roi,radius*2.05)
 const native=await blurImage(src,.86),broad=await blurImage(src,1.52)
 const small=ramp((258-f.fh)/155),tall=ramp((f.fh-320)/280)
 let g1=0,g2=0
 for(let i=3*w;i<roi.length-w*3;i+=3){
  let dx=lum(native,i+3)-lum(native,i-3),dy=lum(native,i+w*3)-lum(native,i-w*3)
  let u=lum(broad,i+3)-lum(broad,i-3),v=lum(broad,i+w*3)-lum(broad,i-w*3)
  if(alpha[i/3]>.8 && u*u+v*v>144){
   g1+=dx*dx+dy*dy;g2+=u*u+v*v
  }
 }
 const fidelity=sourceKeep??ramp((Math.sqrt(g1/(g2+.01))-1.108)/.085)*(1-sourceQuality(im,f))
 for(let i=w+1;i<w*(h-1)-1;i++){
  const m=alpha[i]
  if(m<=0)continue
  const j=i*3,p=3*((top+Math.floor(i/w))*im.w+left+i%w)
  const y=lum(roi,j),fine=lum(a,j),coarse=lum(b,j)
  const gx=(z)=>lum(z,j+3)-lum(z,j-3),gy=(z)=>lum(z,j+3*w)-lum(z,j-3*w)
  const g=Math.max(0,gx(a)*gx(native)+gy(a)*gy(native))
  const q=g/(g+58)
  const k=detail[i]
  let d=((.58*small+.20*tall+.085)*(.19+.81*k)+.14*q)*((y-fine)*1.18+.5*(fine-coarse))
  let high=lum(src,j)-lum(native,j)
  let limit=3+q*9
  let gain=m*limit*Math.tanh((d+.07*q*high)/limit)
  const keep=fidelity*.968
  const weight=1-.29*uncertain*(1-.22*k)
  const residual=.18*(lum(src,j)-lum(broad,j))
  gain*=weight*(1-keep)*(1-.90*uncertain)
  for(let z=0;z<3;z++){
   const restore=roi[j+z]-src[j+z]-.52*uncertain*(1-.43*k)*(roi[j+z]-a[j+z])
   const denoise=(native[j+z]-src[j+z]+residual)*m
   out[p+z]=clamp(Math.round(src[j+z]+(1-keep)*(weight*restore+(1-weight)*denoise)+gain),0,255)
  }
 }
 return {out,fidelity}
}

// JPEGブロックの周期性と強い輪郭の解像を別々に測り、鮮明な入力は元の画像を優先する。
function sourceQuality(im,f){
 const steps=new Float64Array(8),num=new Uint32Array(8)
 for(let y=Math.max(1,Math.floor(f.cy-.52*f.fh));y<Math.min(im.h,f.cy+.52*f.fh);y++){
  for(let x=Math.max(1,Math.floor(f.cx-.52*f.fw));x<Math.min(im.w,f.cx+.52*f.fw);x++){
   if(((x-f.cx)/f.fw)**2+((y-f.cy)/f.fh)**2>.25)continue
   const i=3*(y*im.w+x),d=im.data,e=lum(d,i)
   steps[x%8]+=Math.min(12,Math.abs(e-lum(d,i-3)));steps[y%8]+=Math.min(12,Math.abs(e-lum(d,i-im.w*3)))
   num[x%8]++;num[y%8]++
  }
 }
 const a=steps.map((v,i)=>v/(num[i]||1)).sort()
 return ramp((a[7]/(a[3]+.001)-1.06)/.32)
}

// 小さな顔は復元した細部を元の解像度に縮める前に、2倍の原画にも重ねる。
async function enlarge(im,f,m){
 const scale=2
 if(f.fh>=315||im.w*im.h>12e6)return null
 const w=im.w*scale,h=im.h*scale
 const data=await raw(await baseForLarge(im,f)).resize(w,h,{fit:'fill',kernel:sharp.kernel.lanczos3}).raw().toBuffer()
 const zoom=x=>(x+.5)*scale-.5
 const target={cx:zoom(f.cx),cy:zoom(f.cy),fw:f.fw*scale,fh:f.fh*scale,pts:f.pts.map(p=>p.map(zoom))}
 const up={data,w,h}
 const out=await render(up,target,{...m,channels:m.largeChannels,sourceKeep:m.fidelity})
 return {data:out,w,h}
}

// 顔の各部で、元の濃淡が再現できた候補を優先。候補間の差が大きいところは元の形に近づける。
function combine(aligned,first,second,f){
 const tf=transform(f),src=mono(aligned),parts=regions(f,tf),mask=parts.head
 let a=candidate(src,first,mask),b=candidate(src,second,mask)
 const sigma=(a.test.sigma+b.test.sigma)*.5
 const preference=blur(map(i=>.65+.29*Math.tanh(2*(b.errors[i]-a.errors[i])/(a.errors[i]+b.errors[i]+10))),2.6)
 const mix=(x,y)=>map(i=>preference[i]*x[i]+(1-preference[i])*y[i])
 const main=mix(a.out,b.out),small=blur(main,1.03),mid=blur(main,2.15)
 const back=blur(main,Math.hypot(sigma,.9)),base=blur(src,.9)
 const residual=map(i=>base[i]-back[i]),body=blur(residual,2.4),slow=blur(residual,8)
 const err=blur(map(i=>Math.abs(a.out[i]-b.out[i])),4)
 const srcFine=blur(src,1.38),srcMid=blur(src,2.7)
 const zStrong=ramp((sigma-.44)/1.5)
 const light=blur(main,3.6)
 const tone=plane(),alpha=plane(),texture=plane(),important=plane()
 const uncertain=ramp((sigma-.99)/.91)
 for(let i=0;i<N;i++){
  let x=i%W,y=i>>9
  const e=parts.eyes[i],m=parts.mouth[i],h=parts.hair[i],s=parts.skin[i]
  const confidence=1-.30*ramp((err[i]-6)/15)-.26*ramp((Math.min(a.errors[i],b.errors[i])-50)/170)
  const gain=(.29+.32*e+.41*m+.21*h+.02*s)*(1-.84*uncertain)
  const detail=(main[i]-small[i])*.9+.34*(small[i]-mid[i])
  const orig=base[i]+.18*(srcFine[i]-srcMid[i])
  const pred=main[i]+gain*detail+.09*(.35+e+.55*m+.8*h)*(small[i]-mid[i])+(.94*slow[i]+(.45+.29*s+.44*e+.23*m+.34*uncertain)*(body[i]-slow[i])+(.04+.24*e+.145*m+.18*uncertain)*(residual[i]-body[i]))
  const w=clamp((.971+.03*h+.009*e+.03*m)*(.95+.05*zStrong)*confidence)
  const sheen=(.45*h+e+.84*m)*Math.max(0,main[i]-light[i])
  const glint=(.13+.04*e+.16*m)*9*Math.tanh(sheen/13)
  tone[i]=orig+w*(pred-orig+glint*(1-.83*uncertain))+(.016+.024*h+.020*e)*(1-uncertain)*(src[i]-base[i])
  alpha[i]=parts.head[i]*ramp((Math.min(x,y,W-x-1,W-y-1)-3)/32)
  texture[i]=(.087+.08*h+.02*e)*(1-.92*uncertain)
  important[i]=clamp(1.2*e+.90*m+.88*h+.47*(1-s))
 }
 // 元写真で裏付けられる輪郭と平坦部を分ける。肌の粒状感を抑えながら、
 // 毛先やまぶたの線は残し、極端な白い点や二重の縁を抑制する。
 const fine=blur(tone,1.13),medium=blur(tone,2.22)
 const energy=p=>blur(map(i=>{
  if(i<W||i>=N-W||i%W===0||i%W===W-1)return 0
  return (p[i-1]-p[i+1])**2+(p[i-W]-p[i+W])**2
 }),1.9)
 const ev=energy(fine),ref=energy(srcFine)
 for(let i=0;i<N;i++){
  // 移動平均の丸めで白背景の勾配エネルギーが微小な負数になる場合がある。
  const support=Math.sqrt(Math.max(0,ev[i])*Math.max(0,ref[i]))
  const strength=Math.pow(support,1.55),q=strength/(strength+Math.pow(68,1.55))
  const d=tone[i]-fine[i]
  const local=3.4+36*q
  const hair=parts.hair[i],skin=parts.skin[i]
  const excess=clamp((ev[i]-1.95*ref[i])/(ev[i]+36))
  const damp=1-.52*skin*excess
  const localDetail=(.69+.52*q)*(fine[i]-medium[i])+(.141+.99*q)*local*Math.tanh(d/local)
  // 強く描き足された影だけを元の明暗に寄せ、髪と唇の細い線を残す。
  const backfill=(base[i]-medium[i])*(.42*skin*excess+.082)
  tone[i]=medium[i]+localDetail*damp+backfill+.10*hair*(main[i]-mid[i])
  // 暗い目の中の過度に明るい反射や、鼻の周りの濃い影を弱める。
  const reflection=parts.eyes[i]*ramp((126-srcMid[i])/62)*ramp((tone[i]-srcMid[i]-3)/23)
  const shadow=parts.nose[i]*ramp((base[i]-tone[i]-2)/21)
  tone[i]+=.48*reflection*(base[i]-tone[i])+.39*shadow*(base[i]-tone[i])
  texture[i]*=.46+.54*q
 }
 const channels=[],largeChannels=[]
 for(let z=0;z<3;z++){
  const c=map(i=>aligned[3*i+z]-src[i])
  const aUV=remap(map(i=>first[3*i+z]),a.u,a.v)
  const bUV=remap(map(i=>second[3*i+z]),b.u,b.v)
  const o=mix(aUV,bUV),shade=map(i=>o[i]-main[i])
  const col=blur(c,1.7),pred=blur(shade,.85)
  const diff=blur(map(i=>col[i]-pred[i]),6.5)
  let p=map(i=>tone[i]+col[i]+.81*clamp(pred[i]+.85*diff[i]-col[i],-16,16)+(.032*parts.skin[i]+.064*parts.mouth[i])*clamp(col[i],-40,40))

  if(!p.every(Number.isFinite))throw Error("復元値が不正なため、元画像を維持しました。")
  largeChannels.push(p)
  channels.push(tf.scale>1.25?blur(p,.24*tf.scale):p)
 }
 return {alpha,channels,largeChannels,texture,important,uncertain,sigma,loss:[a.test.error,b.test.error]}
}
// フル解像度で重ねる。元の画素を基準にして、顔の周囲から外れた場所は書き換えない。
async function render(im,f,m){
 const tf=transform(f),angle=Math.atan2(f.pts[1][1]-f.pts[0][1],f.pts[1][0]-f.pts[0][0])
 const co=Math.cos(angle),si=Math.sin(angle),out=Buffer.from(im.data)
 const s=1/tf.scale,limit=Math.ceil(370*s)
 const x0=Math.max(0,Math.floor(f.cx-limit)),x1=Math.min(im.w,Math.ceil(f.cx+limit))
 const y0=Math.max(0,Math.floor(f.cy-limit)),y1=Math.min(im.h,Math.ceil(f.cy+limit))
 const width=x1-x0,height=y1-y0,touch=new Float32Array(width*height),details=new Float32Array(width*height)
 const low=await raw(im).extract({left:x0,top:y0,width,height}).blur(Math.max(.8,s*.81)).raw().toBuffer()
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
  const u=((x-f.cx)*co+(y-f.cy)*si)/f.fw,v=((y-f.cy)*co-(x-f.cx)*si)/f.fh
  const radius=Math.hypot(u/(1.01+.12*ramp(-v*3)),(v+.18)/.93)
  const fade=ramp((1-radius)/.18)*ramp((.643-v)/.134)
  if(fade<=0)continue
  const [px,py]=tf.map(x,y)
  if(px<1||px>=510||py<1||py>=510)continue
  const idx=3*(y*im.w+x),j=3*((y-y0)*width+x-x0)
  let mix=fade*sample(m.alpha,W,W,px,py)
  touch[j/3]=mix;details[j/3]=sample(m.important,W,W,px,py)
  if(!mix)continue
  const high=lum(im.data,idx)-lum(low,j)
  const natural=sample(m.texture,W,W,px,py)*clamp(high,-19,19)
  for(let z=0;z<3;z++){
   let target=sample(m.channels[z],W,W,px,py)+natural
   out[idx+z]=clamp(Math.round(out[idx+z]+mix*(target-im.data[idx+z])),0,255)
  }
 }
 const extra=await finish(im,f,out,{left:x0,top:y0,width,height},touch,details,m.uncertain,m.sourceKeep)
 m.fidelity=extra.fidelity
 return extra.out
}
async function restore(im,f,models){
 const aligned=await align(im,f)
 const face=await infer(models,aligned),flip=await infer(models,aligned,true)
 const m=combine(aligned,face,flip,f)
 const out=await render(im,f,m)
 const large=await enlarge(im,f,m)
 return {out,large,sigma:m.sigma,loss:m.loss}
}
module.exports={restore,combine,render,enlarge}

// 追加の拡大版だけは、元の圧縮跡が拡大で目立たないよう、平坦部の色と弱い段差を先に均す。
async function baseForLarge(im,f){
 const amount=sourceQuality(im,f)
 if(amount<=.02)return im
 const {data:d,w,h}=im
 const fine=await raw(im).blur(1.16).raw().toBuffer()
 const coarse=await raw(im).blur(2.34).raw().toBuffer()
 const pixels=Buffer.from(d)
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const i=3*(y*w+x)
  const a=lum(fine,i),b=lum(coarse,i),Y=lum(d,i)
  const dx=lum(fine,i+3)-lum(fine,i-3),dy=lum(fine,i+3*w)-lum(fine,i-3*w)
  const flat=1/(1+(dx*dx+dy*dy)/220+(Y-a)**2/105)
  const dy0=(a-Y)*(.83*flat)+(b-a)*(.59*flat)-.35*(a-b)*(1-flat)
  for(let k=0;k<3;k++){
   const old=d[i+k]-Y,n=fine[i+k]-a,g=coarse[i+k]-b
   const dc=.82*(n-old)+.45*flat*(g-n)
   pixels[i+k]=clamp(Math.round(d[i+k]+amount*(clamp(dy0,-10,10)+clamp(dc,-14,14))),0,255)
  }
 }
 return {w,h,data:pixels}
}
