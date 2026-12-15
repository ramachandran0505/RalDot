import React,{useEffect,useState} from 'react'
import {Platform} from 'react-native'
import {WebView} from 'react-native-webview'
import {Directory,File,Paths} from 'expo-file-system'
import {Btn,T} from './ui'

export function VideoContent({url,onError}) {
 const safeUrl=url.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')
 const origin=new URL(url).origin
 const html=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; media-src ${origin}; style-src 'unsafe-inline'">
 <body style="margin:0;background:#0a101c"><video controls playsinline src="${safeUrl}" style="width:100vw;height:100vh"></video></body>`
 return <WebView source={{html}} style={{backgroundColor:'#0a101c'}}
  originWhitelist={['*']} onShouldStartLoadWithRequest={request=>request.url==='about:blank'}
  allowFileAccess={false} javaScriptEnabled={false} allowsInlineMediaPlayback onError={onError}/>
}

export function PdfContent({url,onError}) {
 const [file,setFile]=useState(null)
 useEffect(()=>{
  const directory=new Directory(Paths.cache,'raldot-pdf-'+Date.now()+'-'+Math.random().toString(36).slice(2))
  let closed=false
  const remove=()=>{try{if(directory.exists)directory.delete()}catch{}}
  async function prepare(){
   try {
    directory.create()
    const result=await File.downloadFileAsync(url,new File(directory,'document.pdf'))
    if(closed){remove();return}
    if(!await File.canPreview(result))throw Error('PDF viewer unavailable')
    if(!closed)setFile(result)
   }catch{if(!closed)onError()}
  }
  prepare()
  return ()=>{closed=true;remove()}
 },[url,onError])
 return <Btn disabled={!file} accessibilityLabel="Open PDF preview" onPress={()=>File.preview(file).catch(onError)}
  style={{padding:16,backgroundColor:'#1849ad',borderRadius:12}}>
  <T style={{color:'white',fontSize:16}}>{file?(Platform.OS==='ios'?'Preview PDF':'Open in PDF viewer'):'Preparing PDF…'}</T>
 </Btn>
}
