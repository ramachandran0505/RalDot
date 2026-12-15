import {test} from 'node:test'
import assert from 'node:assert/strict'
import {merge,backend} from '../shared/api.js'
test('realtime echo and late history are merged once in id order',()=>assert.deepEqual(merge([{id:3}],[{id:3},{id:1}]),[{id:1},{id:3}]))
test('only latest 150 messages stay visible',()=>assert.equal(merge([],Array.from({length:180},(_,id)=>({id})))[0].id,30))
test('send uses signed-in token and server-assigned sender',async()=>{
 let calls=[]
 global.fetch=async (url,opts)=>{calls.push(opts);return {ok:true,text:async()=>JSON.stringify(calls.length===1?{access_token:'example',expires_in:3600,user:{id:'me'}}:[{id:1}])}}
 let api=backend();await api.login('test@example.com','example1',false);await api.send('you','hello')
 assert.equal(calls[1].headers.Authorization,'Bearer example')
 assert.deepEqual(JSON.parse(calls[1].body),{recipient:'you',body:'hello'})
})

test('attachment uploads binary bytes before sending the message and signs a download', async () => {
 const calls = []
 const originalFetch = global.fetch
 const bytes = new Uint8Array([1, 2, 3]).buffer
 global.fetch = async (url, options) => {
  calls.push({url, ...options})
  const payloads = [
   {access_token:'example', expires_in:3600, user:{id:'me'}},
   {Key:'uploaded'},
   [{id:1}],
   {signedURL:'/object/sign/raldot-attachments/me/test?token=example'},
   {signedURL:'/object/sign/raldot-attachments/me/test?token=example'},
  ]
  return {ok:true, text:async()=>JSON.stringify(payloads[calls.length-1])}
 }
 try {
  const api=backend()
  await api.login('test@example.com','example1',false)
  await api.sendAttachment('me','you',{name:'photo.jpg',read:async()=>bytes},'image/jpeg','')
  assert.equal(calls[1].body,bytes)
  assert.equal(calls[1].headers['Content-Type'],'image/jpeg')
  const saved=JSON.parse(calls[2].body)
  assert.equal(saved.body,'📎 photo.jpg')
  assert.equal(saved.recipient,'you')
  assert.ok(calls[1].url.endsWith(saved.attachment_path))
  const download=new URL(await api.attachmentUrl(saved.attachment_path,'photo.jpg'))
  assert.match(download.pathname,/^\/storage\/v1\/object\/sign\//)
  assert.equal(download.searchParams.get('download'),'photo.jpg')
  const preview=new URL(await api.attachmentUrl(saved.attachment_path))
  assert.equal(preview.searchParams.has('download'),false)
 } finally {
  global.fetch=originalFetch
 }
})
