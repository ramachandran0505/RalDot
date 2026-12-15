import React, {useCallback, useEffect, useRef, useState} from 'react'
import {Box, Btn, Image, Scroll, T, MediaModal, web, useWindowDimensions} from './ui'
import {Icon} from './Symbols'
import {attachmentLimit,attachmentTypes} from './attachments'
import {officePreview} from './officePreview'
import {VoicePlayback} from './VoiceRecorder'
import {PdfContent,VideoContent} from './MediaContent'

export function Attachment({message, preview, download, busy, color, surface, width}) {
 const {attachment_path:path, attachment_name:name} = message
 const extension = name.split('.').pop()?.toLowerCase()
 const type = attachmentTypes[extension]
 const isVideo = typeof type === 'string' && type.startsWith('video/')
 const isVoice=typeof type==='string'&&type.startsWith('audio/')
 const isPdf = extension==='pdf'
 const isText = ['txt','docx','xlsx','pptx'].includes(extension)
 const isImage = typeof type === 'string' && type.startsWith('image/')
 const [source, setSource] = useState(null)
 const [failed, setFailed] = useState(false)
 const [attempt, retry] = useState(0)
 const [viewer,setViewer] = useState(false)
 const [viewerSource,setViewerSource] = useState(null)
 const [viewerFailed,setViewerFailed] = useState(false)
 const [documentText,setDocumentText] = useState(null)
 const viewerError=useCallback(()=>setViewerFailed(true),[])
 const {width:windowWidth,height:windowHeight}=useWindowDimensions()
 const previewNode = useRef(null)

 useEffect(()=>{
  if (!isImage) return
  let live = true
  let observer
  const load = async () => {
   try {
    const url = await preview(path)
    if (live) setSource(url)
   } catch {
    if (live) setFailed(true)
   }
  }
  if (web && typeof IntersectionObserver !== 'undefined' && previewNode.current) {
   observer = new IntersectionObserver(entries=>{
    if (!entries.some(entry=>entry.isIntersecting)) return
    observer.disconnect()
    load()
   }, {rootMargin:'160px'})
   observer.observe(previewNode.current)
  } else {
   load()
  }
  return ()=>{
   live = false
   observer?.disconnect()
  }
 }, [isImage, path, preview, attempt])

 useEffect(()=>{
  if (!viewer) return
  const controller = new AbortController()
  setViewerSource(null)
  setDocumentText(null)
  setViewerFailed(false)
  async function loadViewer(){
   try{
    const url=await preview(path)
    if(controller.signal.aborted)return
    if(!isText){setViewerSource(url);return}
    const response=await fetch(url,{signal:controller.signal})
    if(!response.ok)throw Error('Document unavailable')
    const bytes=await response.arrayBuffer()
    if(bytes.byteLength>attachmentLimit)throw Error('Document is too large to preview')
    const body=extension==='txt'?new TextDecoder().decode(bytes):officePreview(bytes,extension)
    if(!controller.signal.aborted)setDocumentText(body.slice(0,60000))
   }catch{if(!controller.signal.aborted)setViewerFailed(true)}
  }
  loadViewer()
  return ()=>controller.abort()
 },[viewer,path,preview,isText,extension])

 const previewStyle = {width,height:Math.round(width*.72),borderRadius:14,backgroundColor:surface}
 const textStyle = {color,fontSize:13,fontWeight:'600'}
 const openViewer=()=>setViewer(true)
 const closeViewer=()=>setViewer(false)
 const imageProps=url=>({
  source:web?url:{uri:url},
  accessibilityLabel:name,
  ...(!web?{resizeMode:'contain'}:{})
 })
 const downloadButton=(viewerMode=false)=><Btn accessibilityLabel={'Download '+name} disabled={busy} onPress={()=>download(message)}
  style={{flexDirection:'row',alignItems:'center',gap:8,minHeight:44,paddingHorizontal:viewerMode?12:0,maxWidth:viewerMode?140:width}}>
  <Icon name="clip" color={viewerMode?'white':color} size={17}/>
  <T numberOfLines={1} style={{...textStyle,color:viewerMode?'white':color,flexShrink:1}}>{viewerMode?'Download':name}</T>
 </Btn>


 if(isVoice)return <Box style={{width}}>
  {viewerSource&&!viewerFailed?<VoicePlayback url={viewerSource} onError={viewerError} light={color==='white'}/>
   :<Btn accessibilityLabel="Play voice note" onPress={()=>{
     if(viewer){setViewer(false);setTimeout(()=>setViewer(true),0)}
     else setViewer(true)
    }} style={{flexDirection:'row',alignItems:'center',gap:8,minHeight:44}}>
    <Box style={{width:40,height:40,borderRadius:20,backgroundColor:surface,alignItems:'center',justifyContent:'center'}}>
     <Icon name="play" color={color} size={18}/>
    </Box>
    <Box style={{flex:1,gap:6}}>
     <Box style={{height:4,borderRadius:4,backgroundColor:color,opacity:.3}}/>
     <T style={{...textStyle,fontSize:11}}>{viewerFailed?'Retry voice note':viewer?'Loading…':'Voice message'}</T>
    </Box>
    <Icon name="mic" color={color} size={16}/>
   </Btn>}
 </Box>

 return <Box>
  {isImage?<Box style={{...previewStyle,overflow:'hidden',justifyContent:'center',alignItems:'center'}}>
   {web&&<div ref={previewNode} style={{position:'absolute',inset:0,pointerEvents:'none'}}/>}
   {failed?<Btn accessibilityLabel="Retry image preview" onPress={()=>{
    setFailed(false)
    setSource(null)
    retry(current=>current+1)
   }} style={{padding:12}}><T style={textStyle}>Retry preview</T></Btn>
   :source?<Btn accessibilityLabel={'View '+name} onPress={openViewer}>
    <Image {...imageProps(source)} onError={()=>setFailed(true)}
     style={{...previewStyle,...(web?{objectFit:'cover'}:{})}}
     {...(!web?{resizeMode:'cover'}:{})}/>
   </Btn>:<T style={textStyle}>Loading image…</T>}
  </Box>:<Btn accessibilityLabel={'Open '+name} onPress={openViewer}
   style={{flexDirection:'row',alignItems:'center',gap:10,minHeight:48,maxWidth:width}}>
   <Icon name={isVideo?'video':'clip'} color={color} size={20}/>
   <Box style={{flexShrink:1,gap:3}}>
    <T numberOfLines={1} style={textStyle}>{name}</T>
    <T style={{color,fontSize:11}}>{isVideo?'Play video':'Open file'}</T>
   </Box>
  </Btn>}
  {viewer&&<MediaModal visible={viewer} onRequestClose={closeViewer} animationType="fade" presentationStyle="fullScreen">
   <Box style={{flex:1,height:web?'100%':undefined,backgroundColor:'#0a101c',paddingTop:web?8:42}}>
    <Box style={{flexDirection:'row',alignItems:'center',gap:10,paddingHorizontal:12}}>
     <Btn accessibilityLabel="Close image viewer" onPress={closeViewer} style={{width:46,height:46,justifyContent:'center',alignItems:'center'}}>
      <Icon name="back" color="white"/>
     </Btn>
     <Box style={{flex:1}}><T numberOfLines={1} style={{color:'white',fontSize:15,fontWeight:'600'}}>{name}</T></Box>
     {downloadButton(true)}
    </Box>
    <Box style={{flex:1,justifyContent:'center',alignItems:'center'}}>
     {viewerFailed?<T style={{color:'white'}}>Preview unavailable. You can still download the file.</T>
     :isText&&documentText!==null?<Scroll style={{flex:1,width:'100%'}} contentContainerStyle={{padding:16}}>
      {extension!=='txt'&&<T style={{color:'#b6c7e3',marginBottom:12}}>Text preview · Download to see the original formatting</T>}
      <T style={{color:'white',fontSize:15,lineHeight:24}}>{documentText||'No readable text found.'}</T>
     </Scroll>
     :isVideo&&viewerSource?<Box style={{flex:1,width:'100%'}}><VideoContent url={viewerSource} onError={viewerError}/></Box>
     :isPdf&&viewerSource?<Box style={{flex:1,width:'100%',justifyContent:'center',alignItems:'center'}}><PdfContent url={viewerSource} onError={viewerError}/></Box>
     :isImage&&viewerSource?<Image {...imageProps(viewerSource)} onError={()=>setViewerFailed(true)}
      style={web?{width:'100%',height:'100%',minHeight:0,flexShrink:1,objectFit:'contain'}:{width:windowWidth,height:windowHeight*.76}}/>
     :<T style={{color:'white'}}>Loading preview…</T>}
    </Box>
   </Box>
  </MediaModal>}
 </Box>
}
