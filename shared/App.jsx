import {VoiceRecorder} from './VoiceRecorder'
import {Attachment} from './Attachment'
import {Icon,ConversationArt} from './Symbols'
import React,{useEffect,useRef,useState} from 'react'
import {Entrance,Box,T,Field,Btn,Scroll,Image,logo,web,useWindowDimensions,dismissKeyboard} from './ui'
import {useChat} from './useChat'
const reactionOptions=['👍','❤️','😂','😮','😢','🙏']
const row={flexDirection:'row',alignItems:'center',gap:10},center={alignItems:'center',justifyContent:'center'},blue='#1849AD'
export default function App(){
 const c=useChat(),{width}=useWindowDimensions(),wide=width>=760,scroll=useRef(null)
 const [tab,setTab]=useState('Chats'),[filter,setFilter]=useState('All')
 const [dark,theme]=useState(false),[splash,show]=useState(true),[visible,toggle]=useState(false)
 useEffect(()=>{let t=setTimeout(()=>show(false),2500);return()=>clearTimeout(t)},[])
 useEffect(()=>{if(c.bottom)requestAnimationFrame(()=>scroll.current?.scrollToEnd({animated:false}))},[c.messages.length,c.messages.at(-1)?.id,c.bottom])
 const paper=dark?'#101c34':'#fff',bg=dark?'#0b1427':'#f5f8ff',ink=dark?'white':'#101B38',sub=dark?'#b6c7e3':'#596a84',link=dark?'#A7C6FF':blue
 const text=(s,size=16,heavy=false,color=ink)=><T style={{fontSize:size,color,letterSpacing:size>=22?-.8:0,fontWeight:heavy?'700':'400'}}>{s}</T>
 const mark=size=><Image source={logo} style={{width:size,height:size,borderRadius:size*.28}}/>
 const action=(s,fn,primary=false)=><Btn disabled={c.busy} onPress={fn} style={{...center,minHeight:44,paddingHorizontal:primary?18:7,borderRadius:15,backgroundColor:primary?blue:'transparent',opacity:c.busy?.6:1}}>{text(primary&&c.busy?'…':s,15,true,primary?'white':link)}</Btn>
 const field=(key,placeholder,submit,extra={})=><Field placeholderTextColor={sub} accessibilityLabel={placeholder} editable={!c.busy} value={c.fields[key]} autoCapitalize="none" autoCorrect={false} placeholder={placeholder} onChangeText={v=>c.change(key,v)} style={{padding:15,backgroundColor:bg,color:ink,borderRadius:15,fontSize:16}} onSubmitEditing={submit} {...extra}/>
 const brand=<Box style={{...row,gap:6}}>{mark(41)}{text('RalDot',23,true)}</Box>
 const round=(name,label,fn,filled=false)=><Btn accessibilityLabel={label} disabled={c.busy} onPress={fn} style={{...center,width:42,height:42,borderRadius:15,backgroundColor:filled?blue:bg}}><Icon name={name} color={filled?'white':ink}/></Btn>
 const night=round(dark?'sun':'moon',dark?'Light theme':'Dark theme',()=>theme(!dark))
 const divider=dark?'#263653':'#e4eaf5'
 const edge={borderColor:divider,borderWidth:1,...(web?{borderStyle:'solid'}:{})}
 const elevated=web?{boxShadow:dark?'0 10px 36px #0002':'0 10px 38px #1739700a'}:{}
 
 const alert=c.error?<Box style={{padding:10}}>{text(c.error,14,true,dark?'#ffaaa4':'#ab2934')}</Box>:null
 const title=c.id?'Choose a username':c.register?'Create account':'Welcome back'
 const submit=c.id?c.claim:c.login
 const auth=<Scroll style={{flex:1}} contentContainerStyle={{...center,flexGrow:1,...(web?{minHeight:'100%'}:{}),padding:20}}>
 <Box style={{width:'100%',...edge,...elevated,maxWidth:430,padding:width<420?20:32,gap:15,borderRadius:26,backgroundColor:paper}}>
 <Box style={{...row,justifyContent:'space-between'}}>{brand}{night}</Box>
 <Box style={{gap:6,paddingVertical:8}}>{text(title,29,true)}{!c.id&&text(c.register?'A little closer to your people.':'Sign in to continue your conversations.',15,false,sub)}</Box>
 {c.id?<>{text('Other members can find you by this name.',14,false,sub)}{field('username','Username',submit,{maxLength:24})}</>:<>
 {field('email','Email address',null,{keyboardType:'email-address'})}
 <Box style={row}><Box style={{flex:1}}>{field('password','Password · 8+ characters',submit,{secureTextEntry:!visible})}</Box>{action(visible?'Hide':'Show',()=>toggle(!visible))}</Box></>}
 {alert}{action(c.id?'Save username':c.register?'Sign up':'Sign in',submit,true)}
 {action(c.id?'Sign out':c.register?'Already registered? Sign in':'Create an account',c.id?c.logout:c.toggle)}
 {web&&<a href="./demo.html" style={{textAlign:'center',fontSize:14,color:link}}>Explore offline demo</a>}
 </Box></Scroll>
 const secondary=dark?'#213451':'#e9efff'
 const face=(p,size=48)=>{
  const photo=c.photos[p.id]?.photo
  return <Box style={{...center,width:size,height:size,borderRadius:size/2,backgroundColor:['#1849ad','#ab3f58','#216c69','#6344a4'][p.handle.charCodeAt(0)%4]}}>
   {photo?<Image source={web?'data:image/jpeg;base64,'+photo:{uri:'data:image/jpeg;base64,'+photo}} style={{width:size,height:size,borderRadius:size/2}}/>:text(p.handle[0].toUpperCase(),size*.39,true,'white')}
   {p.online&&<Box style={{width:14,height:14,borderRadius:8,borderWidth:2,borderColor:paper,...(web?{borderStyle:'solid'}:{}),backgroundColor:'#13af80',position:'absolute',right:0,bottom:0}}/>}
  </Box>
 }
 const clock=s=>new Date(s).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})
 const date=s=>new Date(s).toLocaleDateString([],{month:'short',day:'numeric'})
 const today=s=>new Date(s).toDateString()===new Date().toDateString()
 const unread=c.members.reduce((n,p)=>n+Number(p.unread),0)
 const chip=(s,selected,fn)=><Btn key={s} onPress={fn} style={{...center,flex:1,minHeight:37,borderRadius:20,backgroundColor:selected?blue:bg}}>{text(s,13,true,selected?'white':sub)}</Btn>
 const nav=t=>{if(c.busy)return;c.open(null);setTab(t);setFilter('All')}
 const line=(s,size,color,bold=false)=><T numberOfLines={1} style={{color,fontSize:size,fontWeight:bold?'700':'400'}}>{s}</T>
 const members=c.members.filter(p=>tab==='People'||(filter==='Unread'?p.unread>0:filter==='Online'?p.online:true))
 const status=p=>p.typing?'Typing…':p.online?'Online':'Offline'
 const member=p=><Btn key={p.id} onPress={()=>c.open(p)} style={{...row,gap:13,paddingHorizontal:10,paddingVertical:13,borderRadius:20,backgroundColor:c.peer?.id===p.id?secondary:'transparent'}}>
  {face(p,50)}
  <Box style={{flex:1,gap:6}}>
   <Box style={row}><Box style={{flex:1}}>{line('@'+p.handle,16,ink,true)}</Box>
    {p.sent_at&&tab==='Chats'&&text(today(p.sent_at)?clock(p.sent_at):date(p.sent_at),12,!!p.unread,p.unread?link:sub)}
   </Box>
   <Box style={row}><Box style={{flex:1}}>{line(tab==='People'||p.typing||!p.preview?status(p):(p.mine?(p.opened?'✓✓ ':'✓ '):'')+p.preview,14,p.typing?link:p.unread?ink:sub,!!p.unread)}</Box>
    {p.unread>0&&<Box style={{...center,backgroundColor:blue,minWidth:22,height:22,paddingHorizontal:5,borderRadius:12}}>{text(String(p.unread),12,true,'white')}</Box>}
   </Box>
  </Box></Btn>
 const profile=c.me&&<Scroll style={{flex:1}} contentContainerStyle={{alignItems:'center',gap:14,padding:20}}>
 <Box style={{...center,backgroundColor:secondary,borderRadius:64,padding:6}}>{face(c.me,100)}</Box>{text('@'+c.me.handle,22,true)}
 {text('Your picture and online status are visible to signed-in members.',14,false,sub)}
 {action(c.photos[c.id]?.photo?'Change photo':'Upload photo',()=>c.upload(false),true)}
 {c.photos[c.id]?.photo&&action('Remove photo',()=>c.upload(true))}
 <Box style={{backgroundColor:divider,height:1,width:'100%',marginTop:10}}/>
 {action('Sign out',()=>{if(!c.busy){nav('Chats');toggle(false);c.logout()}})}
 </Scroll>
 const side=<Box style={{width:wide?Math.min(390,Math.max(320,width*.32)):'100%',flex:wide?undefined:1,paddingTop:18,backgroundColor:paper}}>
 <Box style={{paddingHorizontal:21,gap:18}}>
 <Box style={{...row,justifyContent:'space-between'}}>{brand}<Box style={row}>{night}{c.me&&<Btn accessibilityLabel="My profile" onPress={()=>nav('Profile')}>{face(c.me,39)}</Btn>}</Box></Box>
 <Box style={row}><Box style={{flex:1}}>{text(tab,30,true)}</Box>{tab==='Chats'&&unread>0&&text(unread+' unread',13,true,link)}
 {tab==='Chats'&&round('compose','New chat',()=>nav('People'),true)}</Box>
 {!c.peer&&alert}
 {tab!=='Profile'&&<Box style={{...row,backgroundColor:bg,paddingHorizontal:13,borderRadius:16,minHeight:48}}>
 <Icon name="search" color={sub} size={19}/>
 {field('search','Search by username',null,{value:c.q,onChangeText:c.search,editable:true,style:{flex:1,paddingVertical:12,fontSize:15,backgroundColor:bg,color:ink}})}
 {!!c.q&&<Btn accessibilityLabel="Clear search" onPress={()=>c.search('')} style={{...center,width:32,height:38}}><Icon name="clear" color={sub} size={17}/></Btn>}
 </Box>}
 {tab==='Chats'&&<Box style={{...row,gap:8}}>{['All','Unread','Online'].map(f=>chip(f,f===filter,()=>setFilter(f)))}</Box>}
 </Box>
 {tab==='Profile'?profile:<Scroll style={{flex:1}} contentContainerStyle={{padding:12,gap:3}}>{members.map(member)}
 {!members.length&&<Box style={{...center,gap:10,padding:24}}><Icon name={filter==='Unread'?'Chats':'search'} color={sub} size={25}/>{text(filter==='Unread'?'All caught up.':filter==='Online'?'No one online right now.':'No matches right now.',14,false,sub)}</Box>}</Scroll>}
 <Box style={{height:1,backgroundColor:divider}}/>
 <Box style={{...row,paddingHorizontal:12,paddingVertical:10,gap:6}}>{['Chats','People','Profile'].map(t=><Btn key={t} onPress={()=>nav(t)} style={{...center,flex:1,gap:5,minHeight:58,borderRadius:17,backgroundColor:t===tab?secondary:paper}}><Icon name={t} color={t===tab?link:sub}/>{text(t,12,true,t===tab?link:sub)}</Btn>)}</Box>
 </Box>
 const empty=<Scroll style={{flex:1}} contentContainerStyle={{flexGrow:1,...center,gap:15,padding:20,...(web?{minHeight:'100%'}:{})}}>
 <ConversationArt dark={dark}/>
 {text('Different people. One connection.',width>=960?26:20,true)}
 {text('Choose a conversation or find someone new.',14,false,sub)}
 <Btn onPress={()=>nav('People')} style={{...row,backgroundColor:blue,borderRadius:22,paddingHorizontal:21,minHeight:46,marginTop:6}}>
 <Icon name="compose" color="white" size={18}/>{text('New chat',15,true,'white')}</Btn>
 {c.me&&c.members.some(p=>p.sent_at)&&<Box style={{...center,gap:12,marginTop:22}}>
 {text('Recent conversations',13,true,sub)}
 <Box style={row}>{c.members.filter(p=>p.sent_at).slice(0,3).map(p=><Btn key={p.id} accessibilityLabel={'Chat with '+p.handle} onPress={()=>c.open(p)} style={{...center,width:92,gap:7}}>{face(p,44)}<Box style={{maxWidth:90}}>{line('@'+p.handle,13,ink,true)}</Box></Btn>)}</Box></Box>}
 </Scroll>
 const [reactionMessage,setReactionMessage]=useState(null)
 const [voice,setVoice]=useState(null),[recording,setRecording]=useState(false),[voiceError,setVoiceError]=useState(''),[recorderKey,resetRecorder]=useState(0)
 const [editing,setEditing]=useState(null),[revision,setRevision]=useState('')
 const [panel,choose]=useState(''),[query,find]=useState(''),[url,setUrl]=useState('')
 useEffect(()=>{choose('');find('');setUrl('');setEditing(null);setReactionMessage(null);setVoice(null);setRecording(false);setVoiceError('')},[c.peer?.id])
 function switchPanel(key){dismissKeyboard();choose(panel===key?'':key)}
 const tool=(icon,label,key=icon)=><Btn accessibilityLabel={label} disabled={c.busy} onPress={()=>switchPanel(key)}
 style={{...center,width:40,height:42,borderRadius:16,backgroundColor:panel===key?secondary:'transparent'}}>
 <Icon name={icon} color={panel===key?link:sub} size={21}/></Btn>
 const tray={...edge,...elevated,backgroundColor:paper,borderRadius:20,padding:12,gap:8}
 const close=tool('clear','Close panel','')
 const limit={width:'100%',maxWidth:980,alignSelf:'center'}
 const hits=panel==='search'&&query.trim()?c.messages.filter(m=>(m.body+' '+(m.attachment_name||'')).toLowerCase().includes(query.trim().toLowerCase())).reverse():[]
 const draft=c.fields.text||''
 const composerActionSlot={...center,width:54,height:50,flexShrink:0}
 const withLink=[draft.trim(),url.trim()].filter(Boolean).join(' ')
 const valid=/^https?:\/\/[^\s/]+/i.test(url.trim())&&withLink.length<=1500
 const compact=width<380
 const stacked=width<405
 const tools=<Box style={{...row,gap:stacked?14:2,justifyContent:'center',backgroundColor:paper}}>
 {tool('phone','Voice calls unavailable')}{tool('video','Video calls unavailable')}
 {tool('search','Search messages')}{tool('more','Conversation menu')}</Box>
 const quote=(sender,body,onBlue=false)=><Box style={{gap:3,paddingHorizontal:9,paddingVertical:6,borderRadius:9,
 borderLeftWidth:3,borderLeftColor:onBlue?'#b7d3ff':link,...(web?{borderLeftStyle:'solid'}:{}),
 backgroundColor:onBlue?'#153a87':secondary}}>
 {line(sender===c.id?'You':'@'+c.peer.handle,12,onBlue?'#dceaff':link,true)}
 {line(body,13,onBlue?'white':sub)}
 </Box>
 const chat=c.peer?<Box style={{flex:1,...(web?{backgroundImage:dark?'radial-gradient(ellipse at 75% 0%, #162c51aa, transparent 65%)':'radial-gradient(ellipse at 75% 0%, #dae7ff99, transparent 65%)'}:{})}}>
 <Box style={{...row,gap:compact?4:10,paddingHorizontal:wide?22:8,paddingVertical:13,backgroundColor:paper,...edge,borderWidth:0,borderBottomWidth:1}}>
 {!wide&&round('back','Back to chats',()=>c.open(null))}
 {face(c.peer,compact?34:42)}
 <Box style={{flex:1,gap:3}}>{line('@'+c.peer.handle,17,ink,true)}{line(status(c.peer),13,c.peer.typing?link:sub)}</Box>
 {stacked?night:tools}</Box>
 {stacked&&tools}
 {panel==='more'&&<Box style={{...tray,...row,flexWrap:'wrap',alignSelf:'flex-end',margin:8}}>
 {!wide&&!stacked&&night}
 {action('Search chat',()=>choose('search'))}{action('Close chat',()=>c.open(null))}{close}</Box>}
 {['phone','video'].includes(panel)&&<Box style={{...row,paddingHorizontal:15,backgroundColor:paper}}>
 <Box style={{flex:1}}>{text(({phone:'Voice calls',video:'Video calls'})[panel]+' are unavailable in this version.',14,false,sub)}</Box>{close}</Box>}
 {panel==='search'&&<Box style={{...tray,margin:8,maxHeight:'40%'}}>
 <Box style={row}><Icon name="search" color={sub}/><Field accessibilityLabel="Search recent messages" placeholder="Search recent messages" placeholderTextColor={sub} value={query} onChangeText={find} style={{flex:1,color:ink,backgroundColor:paper,fontSize:16,padding:8}}/>{close}</Box>
 {text(query.trim()?hits.length+(hits.length===1?' match':' matches')+' in loaded messages':'Search up to 150 loaded messages',13,false,sub)}
 {!!hits.length&&<Scroll style={{flexShrink:1}} contentContainerStyle={{gap:10}}>{hits.map(m=><Box key={m.id} style={{gap:3}}>
 {text((m.sender===c.id?'You':'@'+c.peer.handle)+' · '+date(m.created_at)+' · '+clock(m.created_at),12,true,link)}{text(m.body,15)}</Box>)}</Scroll>}</Box>}
 <Scroll {...(!web?{keyboardDismissMode:'on-drag'}:{})} ref={scroll} style={{flex:1}} contentContainerStyle={{...limit,...(web?{marginInline:'auto'}:{}),padding:wide?28:14,gap:8}} scrollEventThrottle={100} onScroll={e=>{
 const n=web?e.currentTarget:e.nativeEvent
 c.setBottom(web?n.scrollHeight-n.scrollTop-n.clientHeight<45:n.contentSize.height-n.contentOffset.y-n.layoutMeasurement.height<45)
 }} onContentSizeChange={()=>{if(c.bottom)scroll.current?.scrollToEnd({animated:false})}}>
 {!c.messages.length&&text('Start the conversation with a hello.',14,false,sub)}
 {c.messages.map((m,i)=>{
 const own=m.sender===c.id
 const messageReactions=(c.reactions||[]).filter(reaction=>reaction.message_id===m.id)
 const myReaction=messageReactions.find(reaction=>reaction.reactor===c.id)?.emoji
 const selectReaction=emoji=>{c.react(m.id,emoji);setReactionMessage(null)}
 return <React.Fragment key={m.id}>
 {(!i||date(c.messages[i-1].created_at)!==date(m.created_at))&&<Box style={{...center,alignSelf:"center",paddingHorizontal:14,paddingVertical:6,backgroundColor:paper,borderRadius:20,marginVertical:8}}>{text(today(m.created_at)?'Today':date(m.created_at),12,true,sub)}</Box>}
 <Box style={{paddingHorizontal:15,paddingVertical:11,gap:6,alignSelf:own?'flex-end':'flex-start',...elevated,backgroundColor:own?blue:paper,...(web&&own?{backgroundImage:'linear-gradient(125deg,#275dce,#1849ad)'}:{}),borderRadius:20,borderBottomRightRadius:own?5:20,borderBottomLeftRadius:own?20:5,maxWidth:wide?'68%':'86%',...(!own?edge:{})}}>
 {m.reply_preview&&quote(m.reply_preview.sender,m.reply_preview.text,own)}
 {(!m.attachment_path||m.body!=='📎 '+m.attachment_name)&&text(m.body,16,false,own?'white':ink)}
 {m.attachment_path&&<Attachment message={m} preview={c.previewAttachment} download={c.download}
 busy={c.busy} color={own?'white':link} surface={own?'#153a87':bg} width={Math.min(248,width*.56)}/>}
 {!!messageReactions.length&&<Box style={{...row,gap:4}}>
 {reactionOptions.filter(emoji=>messageReactions.some(reaction=>reaction.emoji===emoji)).map(emoji=>{
  const count=messageReactions.filter(reaction=>reaction.emoji===emoji).length
  return <Btn key={emoji} disabled={c.busy} accessibilityLabel={myReaction===emoji?'Remove '+emoji+' reaction':'React '+emoji}
   onPress={()=>selectReaction(emoji)}
   style={{...center,minHeight:34,paddingHorizontal:9,borderRadius:17,backgroundColor:myReaction===emoji?(own?'#153a87':secondary):paper}}>
   {text(emoji+(count>1?' '+count:''),14,false,own&&myReaction===emoji?'white':ink)}
  </Btn>
 })}
 </Box>}
 {reactionMessage===m.id&&<Box style={{...row,gap:4,flexWrap:'wrap'}}>
 {reactionOptions.map(emoji=><Btn key={emoji} disabled={c.busy}
 accessibilityLabel={myReaction===emoji?'Remove '+emoji+' reaction':'React '+emoji}
 onPress={()=>selectReaction(emoji)}
 style={{...center,width:40,height:40,borderRadius:16,backgroundColor:myReaction===emoji?secondary:paper}}>
 {text(emoji,20)}
 </Btn>)}
 </Box>}
 <Box style={{...row,alignSelf:'flex-end',gap:5}}>
 <Btn accessibilityLabel="React to message" disabled={c.busy}
 onPress={()=>setReactionMessage(reactionMessage===m.id?null:m.id)}
 style={{...center,width:34,height:34,borderRadius:12}}>
 <Icon name="smile" size={15} color={own?'#dde8ff':sub}/>
 </Btn>
 {own&&!m.attachment_path&&<Btn accessibilityLabel="Edit message" disabled={c.busy}
 onPress={()=>{choose('');setRevision(m.body);setEditing(m)}}
 style={{...center,width:34,height:34,borderRadius:12}}>
 <Icon name="edit" size={15} color="#dde8ff"/>
 </Btn>}
 <Btn accessibilityLabel="Reply to message" disabled={c.busy}
 onPress={()=>{choose('');c.setReply(m)}}
 style={{...center,width:34,height:34,borderRadius:12}}>
 <Icon name="reply" size={16} color={own?'#dde8ff':sub}/>
 </Btn>{m.edited_at&&text('Edited',11,false,own?'#dde8ff':sub)}{text(clock(m.created_at),11,false,own?'#dde8ff':sub)}{own&&text(m.read_at?'✓✓ Read':'✓ Sent',11,true,m.read_at?'#ffe097':'white')}</Box></Box></React.Fragment>})}</Scroll>
 {!c.bottom&&action('Latest ↓',()=>c.setBottom(true))}
 {alert}{!!voiceError&&<Box style={{paddingHorizontal:14,paddingVertical:6}}>{text(voiceError,13,true,sub)}</Box>}<Box style={{...limit,paddingHorizontal:wide?24:8,paddingTop:wide?14:8,paddingBottom:web?'max(10px, env(safe-area-inset-bottom))':10,gap:8,flexShrink:0}}>
 {editing&&<Box style={tray}>
 {text('Edit message',15,true)}
 <Field accessibilityLabel="Edit message text" placeholder="Edit message text" value={revision} onChangeText={setRevision}
 editable={!c.busy} maxLength={1500} style={{color:ink,backgroundColor:bg,borderRadius:12,padding:12,fontSize:16}}/>
 <Box style={{...row,justifyContent:'flex-end'}}>
 {action('Cancel',()=>setEditing(null))}
 {action('Save edit',()=>c.updateMessage(editing,revision,()=>setEditing(null)),true)}
 </Box></Box>}
 {!editing&&c.reply&&<Box style={{...tray,...row}}>
 <Box style={{flex:1}}>{quote(c.reply.sender,c.reply.attachment_name||c.reply.body)}</Box>
 <Btn accessibilityLabel="Cancel reply" disabled={c.busy} onPress={()=>c.setReply(null)}
 style={{...center,width:42,height:42}}><Icon name="clear" color={sub}/></Btn>
 </Box>}
 {!editing&&panel==='smile'&&<Box style={{...tray,...row,gap:2,flexWrap:'wrap'}}>
 {['😀','😂','🥹','😍','🥳','😎','😭','🤩','❤️','🔥','👍','🙏','✨','👏','🙌','🤝'].map(e=>
 <Btn key={e} accessibilityLabel={'Add '+e} disabled={c.busy||draft.length+e.length>1500} onPress={()=>c.change('text',draft+e)} style={{...center,width:42,height:42}}>{text(e,21)}</Btn>)}{close}</Box>}
 {!editing&&panel==='clip'&&<Box style={tray}>
 {!web&&action('Photos and videos',()=>{choose('');c.attach('gallery')})}
 {action(web?'Choose file':'Browse files',()=>{choose('');c.attach('files')})}
 {text('Up to 6 MB per file',13,false,sub)}
 <Box style={{...row,gap:5}}><Field accessibilityLabel="Link address" value={url} onChangeText={setUrl} autoCapitalize="none" placeholder="https://…" placeholderTextColor={sub} style={{flex:1,padding:10,borderRadius:12,color:ink,backgroundColor:bg,fontSize:15}}/>
 <Btn disabled={!valid||c.busy} onPress={()=>{c.change('text',withLink);setUrl('');choose('')}} style={{padding:10}}>{text('Add',15,true,valid?link:sub)}</Btn>{close}</Box></Box>}
 {!editing&&<Box style={{...row,gap:8,flexShrink:0,minHeight:52,alignItems:'center'}}>
 {!recording&&!voice&&<Box {...(web?{className:'message-pill'}:{})}
 style={{...row,...edge,flex:1,minWidth:0,height:50,borderRadius:25,paddingHorizontal:4,gap:2,backgroundColor:paper}}>
 <Btn accessibilityLabel="Emoji" disabled={c.busy} onPress={()=>switchPanel('smile')}
 style={{...center,width:42,height:44,flexShrink:0,borderRadius:22}}>
 <Icon name="smile" color={panel==='smile'?link:sub} size={21}/>
 </Btn>
 <Box style={{flex:1,minWidth:0,height:46,justifyContent:'center'}}>
 {field('text',!wide?'Message':'Write a message…',()=>{choose('');c.send()},
 {maxLength:1500,onFocus:()=>choose(''),...(!web?{returnKeyType:'send'}:{}),
 style:{minHeight:44,width:'100%',paddingHorizontal:5,paddingVertical:10,fontSize:16,backgroundColor:'transparent',color:ink}})}
 </Box>
 <Btn accessibilityLabel="Add attachment" disabled={c.busy} onPress={()=>switchPanel('clip')}
 style={{...center,width:42,height:44,flexShrink:0,borderRadius:22}}>
 <Icon name="clip" color={panel==='clip'?link:sub} size={20}/>
 </Btn>
 </Box>}
 {voice?<Box style={{...row,...edge,paddingHorizontal:10,borderRadius:25,backgroundColor:paper,justifyContent:'space-between',flex:1}}>
 <Box style={{flex:1,minWidth:0}}>{text(c.busy?'Sending voice note…':'Voice note ready to retry',14,false,sub)}</Box>
 {!c.busy&&<>{action('Discard',()=>{setVoice(null);setRecording(false)})}
 {action('Retry',()=>c.sendVoice(voice,()=>{setVoice(null);setRecording(false)}),true)}</>}
 </Box>:(!draft.trim()||recording)&&
 <Box style={recording?{...edge,backgroundColor:paper,borderRadius:25,flex:1,paddingHorizontal:6,paddingVertical:2}:composerActionSlot}>
 <VoiceRecorder key={recorderKey} onError={message=>{setVoiceError(message);setRecording(false);resetRecorder(k=>k+1)}}
 onEvent={(kind,value)=>{
  if(kind==='active'){setVoiceError('');dismissKeyboard();choose('');setRecording(true)}
  if(kind==='idle')setRecording(false)
  if(kind==='error'){setRecording(false);setVoiceError(value)}
  if(kind==='send'){
   setVoice(value);setRecording(false)
   c.sendVoice(value,()=>setVoice(null))
  }
 }}/>
 </Box>}
 {!recording&&!voice&&!!draft.trim()&&<Box style={composerActionSlot}>
 <Btn accessibilityLabel="Send message" disabled={c.busy} onPress={()=>{choose('');c.send()}}
 style={{...center,width:46,height:46,borderRadius:23,backgroundColor:blue}}>
 <Icon name="send" color="white" size={21}/>
 </Btn>
 </Box>}
 </Box>}</Box></Box>:empty
 return <Box style={{flex:1,backgroundColor:bg,...(web?{height:'100dvh',fontFamily:'system-ui, sans-serif',display:'flex'}:{})}}>
 {splash?<Btn onPress={()=>show(false)} style={{...center,flex:1,backgroundColor:'white',gap:9}}><Entrance>{mark(155)}</Entrance>{text('RalDot',36,true)}{text('Different people. One connection.',15)}</Btn>:!c.me?auth:<Box style={{flex:1,flexDirection:'row',width:'100%',maxWidth:1540,alignSelf:'center'}}>{(wide||!c.peer)&&side}{wide&&<Box style={{width:1,backgroundColor:divider}}/>}{(wide||c.peer)&&chat}</Box>}</Box>
}
