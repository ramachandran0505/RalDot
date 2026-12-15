export function watch(fn){
 const update=()=>fn(!document.hidden&&document.hasFocus())
 const events=['visibilitychange','focus','blur']
 events.forEach(k=>window.addEventListener(k,update,true));update()
 return ()=>events.forEach(k=>window.removeEventListener(k,update,true))
}
export function pick(){
 return new Promise((resolve,reject)=>{
 const input=document.createElement('input')
 input.type='file';input.accept='image/jpeg,image/png,image/webp'
 input.oncancel=()=>resolve(null)
 input.onchange=async()=>{
 try{
 const file=input.files[0];if(!file)return resolve(null)
 const img=await createImageBitmap(file)
 const size=Math.min(img.width,img.height),canvas=document.createElement('canvas')
 canvas.width=canvas.height=384
 canvas.getContext('2d').drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,384,384)
 img.close();resolve(canvas.toDataURL('image/jpeg',.85).split(',')[1])
 }catch{reject(Error('Choose a JPG, PNG or WebP image.'))}}
 input.click()
 })
}

export function pickAttachment() {
 return new Promise(resolve=>{
  const input=document.createElement('input')
  input.type='file'
  input.accept='.jpg,.jpeg,.png,.webp,.gif,.heic,.mp4,.mov,.webm,.pdf,.txt,.docx,.xlsx,.pptx'
  input.oncancel=()=>resolve(null)
  input.onchange=()=>{
   const file=input.files[0]
   resolve(file ? {name:file.name,size:file.size,read:()=>file.arrayBuffer()} : null)
  }
  input.click()
 })
}

export function openAttachment(url) {
 const link=document.createElement('a')
 link.href=url
 link.rel='noreferrer'
 link.click()
}
