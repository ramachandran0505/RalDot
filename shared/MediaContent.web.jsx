import React,{useEffect,useState} from 'react'

export function VideoContent({url,onError}) {
 return <video src={url} controls playsInline onError={onError}
  style={{width:'100%',height:'100%',minHeight:0,objectFit:'contain'}}/>
}

export function PdfContent({url,onError}) {
 const [source,setSource]=useState('')
 useEffect(()=>{
  const controller=new AbortController()
  let objectUrl
  fetch(url,{signal:controller.signal}).then(async response=>{
   if(!response.ok)throw Error('PDF unavailable')
   const file=await response.blob()
   const header=await file.slice(0,1024).text()
   if(!header.startsWith('%PDF-'))throw Error('Invalid PDF')
   if(controller.signal.aborted)return
   objectUrl=URL.createObjectURL(new Blob([file],{type:'application/pdf'}))
   setSource(objectUrl)
  }).catch(()=>{if(!controller.signal.aborted)onError()})
  return ()=>{controller.abort();if(objectUrl)URL.revokeObjectURL(objectUrl)}
 },[url,onError])
 return source?<iframe title="PDF preview" src={source} style={{width:'100%',height:'100%',border:0}}/>:null
}
