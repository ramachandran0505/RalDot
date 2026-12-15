import React,{useMemo} from 'react'
import {voicePlayerHtml} from './voicePlayer.js'
import {WebView} from 'react-native-webview'
import {Box} from './ui'
import {recorderHtml,voiceFile} from './voiceRecorder.js'

const origin='https://raldot.local'
const recorderSource={html:recorderHtml,baseUrl:origin+'/'}
const safeNavigation=request=>request.url==='about:blank'||request.url===origin||request.url===origin+'/'

export function VoiceRecorder({onEvent,onError}) {
 return <Box style={{width:'100%',height:50,flexShrink:0}}>
  <WebView source={recorderSource}
   originWhitelist={['*']} onShouldStartLoadWithRequest={safeNavigation}
   style={{backgroundColor:'transparent'}} allowFileAccess={false} allowsInlineMediaPlayback mediaCapturePermissionGrantType="prompt"
   onMessage={event=>{try{const message=JSON.parse(event.nativeEvent.data);onEvent(message.kind,message.kind==='send'?voiceFile(message):message.message)}catch{onError('Could not read this recording. Try again.')}}}/>
 </Box>
}

export function VoicePlayback({url,onError,light}) {
 const source=useMemo(()=>({html:voicePlayerHtml(url,light),baseUrl:origin+'/'}),[url,light])
 return <Box style={{height:48,overflow:'hidden'}}>
  <WebView source={source} originWhitelist={['*']} onShouldStartLoadWithRequest={safeNavigation}
   mediaPlaybackRequiresUserAction={false} allowFileAccess={false}
   style={{backgroundColor:'transparent'}} onError={onError}
   onMessage={event=>{if(event.nativeEvent.data==='playback-error')onError()}}/>
 </Box>
}
