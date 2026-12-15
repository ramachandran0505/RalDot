import {createServer} from 'vite'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import assert from 'node:assert/strict'
global.innerWidth=1200
const v=await createServer({optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false,ws:false},plugins:[{name:'fixture',enforce:'pre',transform(s,id){
 if(id.endsWith('useChat.js'))return 'export function useChat(){return globalThis.fixture}'
 if(id.endsWith('App.jsx'))return s.replace("panel,choose]=useState('')","panel,choose]=useState(globalThis.panel||'')").replace("query,find]=useState('')","query,find]=useState('HEL')").replace('show]=useState(true)','show]=useState(false)').replace("tab,setTab]=useState('Chats')","tab,setTab]=useState(globalThis.tab)")
}}]})
try{
 const App=(await v.ssrLoadModule('../shared/App.jsx')).default
 let peer={id:'b',handle:'tom',online:true,typing:true,unread:2}
 global.fixture={q:"",fields:{},members:[peer],messages:[],photos:{},me:{id:'a',handle:'ram'},id:'a'}
 const render=()=>renderToStaticMarkup(React.createElement(App))
 global.tab='Chats';global.fixture.members=[{...peer,handle:'dhanya',preview:'Hello!',sent_at:new Date()}, {id:'j',unread:0,handle:'kishore',preview:'See you tomorrow!',sent_at:new Date()}]


 assert.match(render(),/Recent conversations/);assert.match(render(),/padding-inline:21px/)
 global.innerWidth=390;assert.doesNotMatch(render(),/Recent conversations/);assert.match(render(),/Search by username/)
 global.innerWidth=1200;assert.match(render(),/2 unread/);global.tab='Profile';assert.match(render(),/Upload photo/)
 global.tab='Chats';global.innerWidth=390;global.fixture.peer=peer;global.fixture.messages=[{id:1,sender:'a',created_at:new Date(),read_at:new Date(),body:'hello'}]
 global.fixture.reactions=[{message_id:1,reactor:'a',emoji:'👍'}]
 assert.match(render(),/React to message/)
 assert.match(render(),/Remove 👍 reaction/)
 assert.match(render(),/✓✓ Read/);assert.match(render(),/Typing/);
 for(const width of [320,360,390,412,760,1200]){
   global.innerWidth=width
   global.panel=''
   const html=render()
   assert.equal((html.match(/aria-label="Dark theme"/g)||[]).length,width>=760||width<405?1:0)
   for(const label of ['Voice calls unavailable','Video calls unavailable','Search messages','Conversation menu','Add attachment','Emoji']){
     assert.ok(html.includes('aria-label="'+label+'"'),width+' missing '+label)
   }
   assert.match(html,/Voice recording/)
   assert.match(html,/width:54px;height:50px/)
   assert.doesNotMatch(html,/aria-label="Send message"/)
   for(const [panel,match] of Object.entries({smile:/Add 😍/,clip:/Link address/,search:/1 match in loaded messages/,more:/Close chat/,phone:/Voice calls are unavailable/,})){
     global.panel=panel
     assert.match(render(),match)
   }
 }
 global.panel=''
 global.fixture.fields.text='Hello'
 assert.match(render(),/aria-label="Send message"/)
 assert.doesNotMatch(render(),/title="Voice recording"/)
 assert.match(render(),/width:54px;height:50px/)
 assert.doesNotMatch(render(),/aria-label="Send message"[^>]* disabled/)
 delete global.fixture.fields.text
 global.panel=''
 global.fixture.messages=[{id:2,sender:'b',created_at:new Date(),body:'📎 wave.gif',attachment_path:'b/wave',attachment_name:'wave.gif'}]
 assert.match(render(),/Loading image/)
 assert.doesNotMatch(render(),/Download wave.gif/)
 global.fixture.messages=[{id:3,sender:'b',created_at:new Date(),body:'📎 notes.pdf',attachment_path:'b/notes',attachment_name:'notes.pdf'}]
 assert.doesNotMatch(render(),/Loading image/)
 assert.match(render(),/Open notes.pdf/)
 console.log('UI fixtures passed')
}finally{await v.close()}
