import {key,url} from './config.js'
export function backend(){
 let session,refreshing
 const attachments='storage/v1/object/'
 const bucket='raldot-attachments/'
 async function request(path,body,authenticated=false,options={}){
  if(authenticated && Date.now()>session.until){
   refreshing??=auth('token?grant_type=refresh_token',{refresh_token:session.refresh_token}).finally(()=>refreshing=null)
   await refreshing
  }
  const headers={apikey:key,'Content-Type':'application/json'}
  if(authenticated)headers.Authorization='Bearer '+session.access_token
  if(path.startsWith('rest/')&&body)headers.Prefer='return=representation'
  const r=await fetch(url+'/'+path,{
   headers:{...headers,...options.headers},
   method:options.method || (body?'POST':'GET'),
   body:options.raw ? body : JSON.stringify(body)
  })
  const text=await r.text()
  let data
  try{data=text?JSON.parse(text):null}catch{throw Error('Server unavailable. Try again.')}
  if(!r.ok)throw Error(data?.code==='23505'?'Username already taken.':data?.msg||data?.message||data?.error_description||'Please sign in again.')
  return data
 }
 async function auth(path,body){
  const data=await request('auth/v1/'+path,body)
  if(!data.access_token)return null
  session={...data,until:Date.now()+(data.expires_in-90)*1000}
  return data.user.id
 }
 const db=(path,body)=>request('rest/v1/'+path,body,true)
 return {
  signal:(kind,args={})=>db('rpc/rd_signal',{kind,...args}),
  inbox:prefix=>db('rpc/rd_inbox',{prefix}),
  photos:ids=>db('rd_photos?select=member,photo,stamp&member=in.('+ids.join(',')+')'),
  login:(email,password,register)=>auth(register?'signup':'token?grant_type=password',{email:email.trim(),password}),
  logout:()=>request('auth/v1/logout?scope=local',{},true),
  profile:async id=>(await db('profiles?id=eq.'+id))[0],
  claim:async(id,handle)=>(await db('profiles',{id,handle}))[0],
  members:(id,q)=>db('profiles?id=neq.'+id+'&order=handle&limit=80&handle=ilike.'+encodeURIComponent(q.replace(/_/g,'\\_'))+'*'),
  messages:id=>db('messages?or=(sender.eq.'+id+',recipient.eq.'+id+')&order=id.desc&limit=150'),
  reactions:ids=>ids.length ? db('rd_reactions?select=message_id,reactor,emoji&message_id=in.('+ids.join(',')+')') : Promise.resolve([]),
  react:(target,reaction)=>db('rpc/rd_set_reaction',{target,reaction}),
  send:async(recipient,body,replyTo)=>(await db('messages',{recipient,body,...(replyTo!=null?{reply_to:replyTo}:{})}))[0],
  async editMessage(message,body){
   const revision=message.edited_at?'eq.'+encodeURIComponent(message.edited_at):'is.null'
   const rows=await request('rest/v1/messages?id=eq.'+encodeURIComponent(message.id)+'&edited_at='+revision,
    {body},true,{method:'PATCH'})
   if(!rows.length)throw Error('This message changed. Close the editor and try again.')
   return rows[0]
  },
  async sendAttachment(sender,recipient,file,contentType,body,replyTo){
   const name=file.name.slice(0,180)
   const path=sender+'/'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2).padEnd(12,'0')
   await request(attachments+bucket+path,await file.read(),true,{
    raw:true,headers:{'Content-Type':contentType}
   })
   try{
    const rows=await db('messages',{recipient,body:body || '📎 '+name,attachment_path:path,attachment_name:name,...(replyTo!=null?{reply_to:replyTo}:{})})
    return rows[0]
   }catch(error){
    await request(attachments+bucket+path,undefined,true,{method:'DELETE'}).catch(()=>{})
    throw error
   }
  },
  async attachmentUrl(path,name){
   const encodedPath=path.split('/').map(encodeURIComponent).join('/')
   const data=await request(attachments+'sign/'+bucket+encodedPath,{expiresIn:120},true)
   const signed=new URL('/storage/v1'+data.signedURL,url)
   if (name) signed.searchParams.set('download',name)
   return signed.toString()
  },
  subscribe(notify){
   let socket,ref=0
   const push=(event,payload,topic='realtime:raldot')=>socket.send(JSON.stringify({topic,event,payload,ref:String(++ref)}))
   function connect(){
    socket=new WebSocket(url.replace('https','wss')+'/realtime/v1/websocket?apikey='+key+'&vsn=1.0.0')
    socket.onopen=()=>push('phx_join',{config:{broadcast:{self:false},presence:{key:''},postgres_changes:[{event:'*',schema:'public',table:'messages'}]},access_token:session.access_token})
    socket.onmessage=e=>{if(JSON.parse(e.data).event==='postgres_changes')notify()}
   }
   connect()
   const pulse=setInterval(()=>{if(socket.readyState===3)connect();else if(socket.readyState===1){push('heartbeat',{},'phoenix');push('access_token',{access_token:session.access_token})}},25000)
   return ()=>{clearInterval(pulse);socket.close()}
  }
 }
}
export function merge(previous,items){
 const all=new Map(previous.map(m=>[m.id,m]))
 for(const m of items){
  const current=all.get(m.id)
  const newest=(current?.edited_at||'')>(m.edited_at||'')?current:m
  all.set(m.id,{...newest,...(current?.read_at?{read_at:current.read_at}:{})})
 }
 return [...all.values()].sort((a,b)=>a.id-b.id).slice(-150)
}
