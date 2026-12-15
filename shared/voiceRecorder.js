import {toByteArray} from 'base64-js'
import {attachmentLimit} from './attachments.js'

const types={'audio/mp4':'m4a','audio/webm':'weba','audio/ogg':'oga'}

export function voiceFile(event){
 const extension=types[event.type]
 if(!Object.values(types).includes(extension)||!Number.isInteger(event.size)||
  event.size<1||event.size>attachmentLimit||typeof event.data!=='string'||
  event.data.length!==Math.ceil(event.size/3)*4)throw Error('Invalid voice recording.')
 return {name:'Voice message.'+extension,size:event.size,read:async()=>{
  const decoded=toByteArray(event.data)
  if(decoded.length!==event.size)throw Error('Invalid voice recording.')
  return decoded.buffer
 }}
}

const recordingScript = `(function(){
 const byId=id=>document.getElementById(id)
 const start=byId('start'), stop=byId('stop'), send=byId('send')
 const discard=byId('discard'), audio=byId('audio'), status=byId('status')
 const clock=byId('clock')
 let recorder,stream,timer,ticker,blob,objectUrl,gesture,starting=false,discarded=false,released=false,closed=false
 const emptyStatus=''
 function post(message){
  const value=JSON.stringify(message)
  if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(value)
  else parent.postMessage(value,parent.origin)
 }
 function updateClock(started){
  const seconds=Math.min(60,Math.floor((Date.now()-started)/1000))
  clock.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
 }
 function finish(cancel=false){
  discarded=cancel
  released=true
  if(recorder?.state==='recording')recorder.stop()
 }
 function release(){
  clearTimeout(timer)
  clearInterval(ticker)
  stream?.getTracks().forEach(track=>track.stop())
  stream=null
 }
 function reset(){
  if(objectUrl)URL.revokeObjectURL(objectUrl)
  audio.removeAttribute('src')
  status.textContent=''
  audio.hidden=clock.hidden=true
  blob=null
  objectUrl=null
  send.hidden=discard.hidden=true
  send.disabled=start.hidden=start.disabled=false
  post({kind:'idle'})
 }
 async function record(){
  if(starting||recorder?.state==='recording'||blob)return
  starting=true
  discarded=released=false
  post({kind:'active'})
  status.textContent='Opening microphone…'
  try{
   if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('Microphone recording is unavailable here.')
   stream=await navigator.mediaDevices.getUserMedia({audio:true})
   if(closed||released){
    release();reset()
    status.textContent=emptyStatus
    return
   }
   const mime=['audio/mp4','audio/webm;codecs=opus','audio/ogg;codecs=opus'].find(type=>MediaRecorder.isTypeSupported(type))
   recorder=new MediaRecorder(stream,mime?{mimeType:mime}:{})
   const chunks=[]
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   recorder.onstop=()=>{
    release()
    stop.hidden=true
    start.hidden=true
    if(closed)return
    if(discarded){reset();status.textContent='';return}
    const type=(recorder.mimeType||chunks[0]?.type||'').split(';')[0]
    blob=new Blob(chunks,{type})
    if(!blob.size||blob.size>6291456||!['audio/mp4','audio/webm','audio/ogg'].includes(type)){
     reset();status.textContent='Recording is unavailable or too large. Try again.';return
    }
    objectUrl=URL.createObjectURL(blob)
    audio.src=objectUrl
    audio.hidden=send.hidden=discard.hidden=false
    clock.hidden=true
   status.textContent=''
   }
   recorder.onerror=()=>{release();stop.hidden=true;reset();status.textContent='Recording failed. Try again.'}
   recorder.start()
   timer=setTimeout(()=>{if(recorder.state==='recording')recorder.stop()},60000)
   const started=Date.now()
   updateClock(started)
   ticker=setInterval(()=>updateClock(started),250)
   clock.hidden=false
   start.hidden=!gesture
   stop.hidden=!!gesture
   status.textContent=gesture?'Release to finish · Slide left to cancel':'Recording · Tap Stop when done'
  }catch(error){
   release();reset()
   post({kind:'error',message:error.name==='NotAllowedError'?'Allow microphone access to record.':error.message})
  }finally{starting=false}
 }
 start.onpointerdown=event=>{
  if(!event.isPrimary||event.button!==0||starting||recorder?.state==='recording')return
  gesture={id:event.pointerId,x:event.screenX??event.clientX,started:Date.now()}
  start.setPointerCapture(event.pointerId)
  record()
 }
 start.onpointermove=event=>{
  if(gesture?.id===event.pointerId&&gesture.x-(event.screenX??event.clientX)>72){
   gesture=null
   finish(true)
  }
 }
 start.onpointerup=event=>{
  if(gesture?.id!==event.pointerId)return
  const held=Date.now()-gesture.started>=250
  gesture=null
  if(held){finish();return}
  if(recorder?.state==='recording'){
   start.hidden=true
   stop.hidden=false
   status.textContent='Recording · Tap Stop when done'
  }
 }
 start.onpointercancel=()=>{
  if(!gesture)return
  gesture=null
  if(!starting)finish(true)
 }
 start.onclick=event=>{if(event.detail===0)record()}
 stop.onclick=()=>{if(recorder?.state==='recording')recorder.stop()}
 discard.onclick=()=>{reset();status.textContent=emptyStatus}
 send.onclick=()=>{
  if(!blob)return
  send.disabled=true
  const reader=new FileReader()
  reader.onerror=()=>{send.disabled=false;status.textContent='Could not read this recording.'}
  reader.onload=()=>{
   try{
    post({kind:'send',type:blob.type,size:blob.size,data:reader.result.split(',')[1]})
   }catch{
    send.disabled=false
    status.textContent='Could not send recording. Try again.'
   }
  }
  reader.readAsDataURL(blob)
 }
 window.addEventListener('pagehide',()=>{closed=true;release();if(objectUrl)URL.revokeObjectURL(objectUrl)})
})();`

export const recorderHtml = '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">'+
 '<meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; script-src &#39;unsafe-inline&#39;; style-src &#39;unsafe-inline&#39;; media-src blob:">'+
 '<style>body{color:#7184a8;font:13px system-ui;margin:0;padding:0}main{box-sizing:border-box;width:100%;height:50px;padding:2px 4px;display:flex;align-items:center;gap:4px}button{background:#2458bd;color:white;border:0;border-radius:50%;width:46px;height:46px;flex:none;display:grid;place-content:center;font:18px system-ui}button:disabled{opacity:.45}#start,#stop{margin-inline-start:auto}#start{background:#1849ad;color:#fff;box-shadow:inset 0 0 0 2px #ffffff26}#start{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}#clock{font-variant-numeric:tabular-nums;color:#d45154}#status:empty{display:none}#status{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}audio{width:0;min-width:0;flex:1;height:36px}[hidden]{display:none!important}</style>'+
 '<main><button id="discard" aria-label="Discard recording" hidden>×</button><span id="clock" hidden>0:00</span><span id="status" role="status"></span>'+
 '<audio id="audio" controls hidden></audio><button id="start" aria-label="Record voice note"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3"/></svg></button>'+
 '<button id="stop" aria-label="Stop recording" hidden>■</button><button id="send" aria-label="Send voice note" hidden>➤</button></main>'+
 '<script>'+recordingScript+'</script>'
