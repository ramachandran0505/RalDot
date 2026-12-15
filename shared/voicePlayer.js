const playerScript = `(function(){
 const audio=document.getElementById('audio'), play=document.getElementById('play')
 const progress=document.getElementById('progress'), time=document.getElementById('time')
 function format(seconds){
  if(!Number.isFinite(seconds))return '–:––'
  return Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
 }
 function update(){
  const duration=Number.isFinite(audio.duration)?audio.duration:0
  progress.disabled=!duration
  progress.max=duration||1
  progress.value=audio.currentTime||0
  time.textContent=format(audio.currentTime)+' / '+format(audio.duration)
  play.textContent=audio.paused?'▶':'❚❚'
  play.setAttribute('aria-label',audio.paused?'Play voice message':'Pause voice message')
 }
 play.onclick=()=>{if(audio.paused)audio.play().catch(()=>{});else audio.pause()}
 progress.oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=Number(progress.value)}
 for(const event of ['loadedmetadata','durationchange','timeupdate','play','pause','ended'])audio.addEventListener(event,update)
 audio.addEventListener('error',()=>{
  if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage('playback-error')
  else parent.postMessage('playback-error',parent.origin)
 })
 update()
 audio.play().catch(()=>{})
})();`

export function voicePlayerHtml(url,light){
 const origin=new URL(url).origin
 const safeUrl=url.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')
 const foreground=light?'#fff':'#6f9ce4'
 const disk=light?'#ffffff26':'#6f9ce426'
 return '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">'+
 '<meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; media-src '+origin+'; script-src &#39;unsafe-inline&#39;; style-src &#39;unsafe-inline&#39;">'+
 '<style>body{margin:0;background:transparent;color:'+foreground+';font:12px system-ui}main{height:48px;display:flex;align-items:center;gap:8px}button{height:40px;width:40px;flex:none;border-radius:50%;border:0;background:'+disk+';color:inherit;font:16px system-ui}section{flex:1;min-width:0;display:grid;gap:2px}input{margin:0;width:100%;accent-color:'+foreground+'}span{font-variant-numeric:tabular-nums}svg{flex:none}</style>'+
 '<main><button id="play" aria-label="Play voice message">▶</button><section><input aria-label="Playback position" id="progress" type="range" min="0" max="1" value="0" step=".1" disabled><span id="time">0:00 / –:––</span></section>'+
 '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3"/></svg></main>'+
 '<audio id="audio" preload="metadata" src="'+safeUrl+'"></audio><script>'+playerScript+'</script>'
}
