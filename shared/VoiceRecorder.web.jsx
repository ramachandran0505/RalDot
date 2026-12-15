import {voicePlayerHtml} from './voicePlayer.js'
import React,{useEffect,useRef} from 'react'
import {recorderHtml,voiceFile} from './voiceRecorder.js'

export function VoiceRecorder({onEvent,onError}) {
 const frame=useRef(null)
 useEffect(()=>{
  const receive=event=>{
   if(event.origin!==location.origin||event.source!==frame.current?.contentWindow)return
   try{const message=JSON.parse(event.data);onEvent(message.kind,message.kind==='send'?voiceFile(message):message.message)}catch{onError('Could not read this recording. Try again.')}
  }
  addEventListener('message',receive)
  return ()=>removeEventListener('message',receive)
 },[onEvent,onError])
 return <iframe ref={frame} title="Voice recording" allow="microphone" srcDoc={recorderHtml}
  style={{display:'block',width:'100%',height:50,border:0,flexShrink:0}}/>
}

export function VoicePlayback({url,onError,light}) {
 const frame=useRef(null)
 useEffect(()=>{
  const receive=event=>{
   if(event.origin===location.origin&&event.source===frame.current?.contentWindow&&event.data==='playback-error')onError()
  }
  addEventListener('message',receive)
  return ()=>removeEventListener('message',receive)
 },[onError])
 return <iframe ref={frame} title="Voice message player" allow="autoplay" srcDoc={voicePlayerHtml(url,light)}
  style={{width:'100%',height:48,border:0}}/>
}
