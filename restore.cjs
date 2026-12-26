'use strict';
const {fs,path,sharp,input,detect}=require('./detect.cjs');
const {restore}=require('./restore-core.cjs');
const {loadModels}=require('./align.cjs');
const here=__dirname,dir=path.join(here,'input'),output=path.join(here,'output');
const pattern=/\.(jpg|jpeg|png)$/i;
async function main(){
 fs.mkdirSync(dir,{recursive:true});fs.mkdirSync(output,{recursive:true});
 const files=process.argv.length>2?process.argv.slice(2).map(p=>path.resolve(p)):fs.readdirSync(dir,{withFileTypes:true}).filter(e=>e.isFile()&&pattern.test(e.name)&&!e.name.startsWith('.')).map(e=>path.join(dir,e.name));
 if(!files.length){console.log('input フォルダに1人で写った JPEG・PNG を置いてください。');return}
 const models=await loadModels();
 try{
  for(let i=0;i<files.length;i++){
   const file=files[i],t0=Date.now();
   try{
    if(!pattern.test(file))throw Error('JPEG・PNG のみ対応しています。');
    const meta=await sharp(file,{limitInputPixels:60e6}).metadata();
    if(!['jpeg','png'].includes(meta.format)||meta.hasAlpha||(meta.pages||1)>1)throw Error('透明チャンネルなしの静止画 JPEG または PNG を使用してください。');
    const im=await input(file),f=await detect(im);
    if(f.fh>1450)throw Error('顔の高さが1,450pxを超えています。元写真のコピーを縮小してお試しください。');
    console.log('['+(i+1)+'/'+files.length+'] 顔を検出。補正中…');
    const {out,sigma,loss,large}=await restore(im,f,models);
    let touched=0,maxY=-1;
    for(let p=0;p<out.length;p+=3){
     if(out[p]!==im.data[p]||out[p+1]!==im.data[p+1]||out[p+2]!==im.data[p+2]){
      touched++;maxY=Math.floor(p/(3*im.w))
     }
    }
    if(!touched)throw Error('補正対象を確認できませんでした。');
    const enc=await sharp(out,{raw:{width:im.w,height:im.h,channels:3}}).png({compressionLevel:5}).toBuffer();
    let name=path.parse(file).name+'_顔補正',target,number=1;
    for(;;){target=path.join(output,name+(number>1?'_'+number:'')+'.png');
     try{fs.writeFileSync(target,enc,{flag:'wx'});break}catch(e){if(e.code!=='EEXIST')throw e;number++}
    }
    if(large){
     const big=await sharp(large.data,{raw:{width:large.w,height:large.h,channels:3}}).png({compressionLevel:5}).toBuffer()
     const stem=path.parse(target).name+'_2x'
     for(let k=1;;k++){
      try{fs.writeFileSync(path.join(output,stem+(k>1?'_'+k:'')+'.png'),big,{flag:'wx'});break}
      catch(e){if(e.code!=='EEXIST')throw e}
     }
    }
    console.log(JSON.stringify({extra:!!large,file:path.basename(target),width:im.w,height:im.h,sigma,loss:loss.map(a=>+a.toFixed(3)),changed:touched,lowest:maxY,seconds:+((Date.now()-t0)/1000).toFixed(2)}))
   }catch(e){console.error('['+(i+1)+'/'+files.length+'] '+e.message);process.exitCode=1}
  }
 }finally{await models.close()}
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
