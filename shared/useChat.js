import {useState,useEffect,useRef,useCallback} from 'react'
import {validateAttachment} from './attachments.js'
import {backend,merge} from './api.js'
export function useChat(){
 const [api]=useState(backend),[id,setId]=useState(null),[me,setMe]=useState(null),[peer,setPeer]=useState(null)
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[members,setMembers]=useState([]),[messages,setMessages]=useState([]),[q,setQ]=useState('')
 const [fields,set]=useState({email:'',password:'',username:'',text:''}),[register,reg]=useState(false)
 const actionPending=useRef(false)
 const [reply,setReply]=useState(null)
 const [reactions,setReactions]=useState([])
 const change=(k,v)=>set(f=>({...f,[k]:v}))
 async function action(fn){
  if(actionPending.current)return
  actionPending.current=true
  setBusy(true);setError('')
  try{await fn()}catch(e){setError(e.message)}finally{actionPending.current=false;setBusy(false)}
 }
 const login=()=>action(async()=>{
  if(!fields.email.trim()||fields.password.length<8)throw Error('Enter an email and at least 8 password characters.')
  const uid=await api.login(fields.email,fields.password,register)
  change('password','')
  if(!uid){reg(false);setError('Check your email to confirm, then sign in here.');return}
  const profile=await api.profile(uid)
  setId(uid);setMe(profile||null)
 })
 const claim=()=>action(async()=>{
  const h=fields.username.trim().toLowerCase()
  if(!/^[a-z0-9_]{3,24}$/.test(h))throw Error('Use 3–24 letters, numbers or underscores.')
  setMe(await api.claim(id,h))
 })
 const [active,activate]=useState(false),[photos,setPhotos]=useState({}),[bottom,setBottom]=useState(true)
 const typing=useRef(0),reload=useRef(()=>{}),cache=useRef({})
 useEffect(()=>watch(activate),[])
 useEffect(()=>{
  if(!me||!active)return
  const pulse=()=>api.signal('pulse').catch(()=>{})
  pulse();const t=setInterval(pulse,22000)
  return ()=>{clearInterval(t);api.signal('away').catch(()=>{})}
 },[me,active])
 useEffect(()=>{
  if(!me)return
  let alive=true,seq=0
  const load=async()=>{
   const n=++seq
   try{
    const [rows,thread]=await Promise.all([api.inbox(q),peer?api.messages(peer.id):null])
    if(!alive||n!==seq)return
    setMembers(rows)
    if(thread){
     setMessages(old=>merge(old,thread))
     const currentReactions=await api.reactions(thread.map(message=>message.id))
     if(!alive||n!==seq)return
     setReactions(currentReactions)
    }
    const ids=rows.filter(p=>p.stamp&&cache.current[p.id]?.stamp!==p.stamp).map(p=>p.id)
    if(!cache.current[id])ids.push(id)
    for(const p of rows)if(!p.stamp)delete cache.current[p.id]
    if(ids.length){
     const pics=await api.photos(ids)
     if(!alive||n!==seq)return
     if(!cache.current[id])cache.current[id]={}
     pics.forEach(p=>cache.current[p.member]=p)
    }
    setPhotos({...cache.current})
   }catch(e){if(alive)setError(e.message)}
  }
  reload.current=load
  const timer=setTimeout(load,120)
  const repeat=setInterval(load,active?(peer?2200:4500):20000)
  return ()=>{alive=false;clearTimeout(timer);clearInterval(repeat)}
 },[me,peer,q,active])
 useEffect(()=>{if(me)return api.subscribe(()=>reload.current())},[me])
 const newest=messages.filter(m=>m.recipient===id&&!m.read_at).at(-1)?.id
 useEffect(()=>{
  if(!peer||!active||!bottom||!newest)return
  let alive=true
  const timer=setTimeout(()=>api.signal('read',{peer:peer.id,upto:newest}).then(()=>{if(alive)reload.current()}).catch(e=>{if(alive)setError(e.message)}),350)
  return ()=>{alive=false;clearTimeout(timer)}
 },[peer,newest,active,bottom])
 function stop(){
  if(peer&&typing.current)api.signal('stop',{peer:peer.id}).catch(()=>{})
  typing.current=0
 }
 function edit(k,v){
  change(k,v)
  if(k!=='text'||!peer)return
  if(!v.trim())stop()
  else if(Date.now()-typing.current>1800){
   typing.current=Date.now()
   api.signal('typing',{peer:peer.id}).catch(()=>{})
  }
 }
 function open(p){if(actionPending.current)return;stop();setError('');setBottom(true);setMessages([]);setReactions([]);setReply(null);change('text','');setPeer(p);setQ('')}
 const send=()=>action(async()=>{
  let s=fields.text.trim();if(!peer||!s)return
  stop()
  const m=await api.send(peer.id,s,reply?.id)
  setMessages(old=>merge(old,[m]));setReply(null);change('text','');setBottom(true);reload.current()
 })
 const react=(messageId,emoji)=>action(async()=>{
  if(!peer)return
  const own=reactions.find(row=>row.message_id===messageId&&row.reactor===id)
  const next=own?.emoji===emoji?null:emoji
  await api.react(messageId,next)
  setReactions(previous=>{
   const remaining=previous.filter(row=>row.message_id!==messageId||row.reactor!==id)
   return next?[...remaining,{message_id:messageId,reactor:id,emoji:next}]:remaining
  })
  reload.current()
 })
 const updateMessage=(message,body,onSaved)=>action(async()=>{
  if(!peer||message.sender!==id||message.attachment_path)return
  const clean=body.trim()
  if(!clean||clean.length>1500)throw Error('Enter 1–1500 characters.')
  if(clean!==message.body){
   const updated=await api.editMessage(message,clean)
   setMessages(old=>merge(old,[updated]))
   reload.current()
  }
  onSaved()
 })
 const sendFile=async(file,onSent)=>{
  if(!peer||!file)return
  const type=validateAttachment(file)
  stop()
  const m=await api.sendAttachment(id,peer.id,file,type,fields.text.trim(),reply?.id)
  setMessages(old=>merge(old,[m]));setReply(null);change('text','');setBottom(true);reload.current()
  onSent?.()
 }
 const attach=source=>action(async()=>{await sendFile(await pickAttachment(source))})
 const sendVoice=(file,onSent)=>action(()=>sendFile(file,onSent))
 const previewAttachment=useCallback(path=>api.attachmentUrl(path),[api])
 const download=m=>action(async()=>{
  const url=await api.attachmentUrl(m.attachment_path,m.attachment_name)
  await openAttachment(url)
 })
 const upload=remove=>action(async()=>{
  const pic=remove?null:await pick()
  if(!remove&&!pic)return
  if(pic&&(pic.length>480000||!pic.startsWith('/9j/')))throw Error('Choose a smaller square JPG under 350 KB.')
  await api.signal('photo',{pic})
  cache.current[id]={photo:pic}
  setPhotos({...cache.current})
 })
 const logout=()=>{if(actionPending.current)return;stop();api.signal('away').catch(()=>{}).finally(()=>api.logout().catch(()=>{}));cache.current={};setPhotos({});setId(null);setMe(null);setPeer(null);setReply(null);setMembers([]);setMessages([]);setReactions([]);setQ('');setError('');reg(false);set({email:'',password:'',username:'',text:''})}
 return {fields,change:edit,register,toggle:()=>{reg(!register);setError('')},login,id,claim,me,peer:members.find(p=>p.id===peer?.id)||peer,members,messages,reactions,react,open,q,search:v=>setQ(v.toLowerCase().replace(/[^a-z0-9_]/g,'').slice(0,24)),send,updateMessage,reply,setReply,attach,sendVoice,download,previewAttachment,error,busy,logout,photos,upload,bottom,setBottom}
}
import {watch,pick,pickAttachment,openAttachment} from './device'
