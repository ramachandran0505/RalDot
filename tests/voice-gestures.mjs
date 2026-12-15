import {test} from 'node:test'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
import {recorderHtml} from '../shared/voiceRecorder.js'

const code=recorderHtml.split('<script>')[1].split('</script>')[0]

for(const mode of ['hold','cancel','tap']){
 test('voice recorder gesture: '+mode,async()=>{
  let now=0, released=false
  const outgoing=[]
  const nodes=Object.fromEntries(['start','stop','send','discard','audio','status','clock'].map(id=>[id,{hidden:true,setPointerCapture(){},removeAttribute(){}}]))
  class Recorder{
   static isTypeSupported(){return true}
   mimeType='audio/mp4'
   start(){this.state='recording'}
   stop(){
    this.state='inactive'
    this.ondataavailable({data:new Blob([new Uint8Array([1,2,3])])})
    this.onstop()
   }
  }
  const parent={origin:'http://localhost:5173',postMessage:(value,target)=>outgoing.push({message:JSON.parse(value),target})}
  class Reader{
   readAsDataURL(){this.result='data:audio/mp4;base64,AQID';this.onload()}
  }
  runInNewContext(code,{
   parent,FileReader:Reader,location:{origin:'null'},
   window:{MediaRecorder:Recorder,addEventListener(){}},MediaRecorder:Recorder,
   document:{getElementById:id=>nodes[id]},
   navigator:{mediaDevices:{getUserMedia:async()=>({getTracks:()=>[{stop(){released=true}}]})}},
   Date:{now:()=>now},Blob,URL,setTimeout:()=>1,clearTimeout(){},setInterval:()=>2,clearInterval(){}
  })
  nodes.start.onpointerdown({isPrimary:true,button:0,pointerId:1,clientX:150})
  await new Promise(resolve=>setImmediate(resolve))
  now=mode==='tap'?100:500
  if(mode==='cancel')nodes.start.onpointermove({pointerId:1,clientX:50})
  else nodes.start.onpointerup({pointerId:1})
  if(mode==='tap'){
   assert.equal(nodes.stop.hidden,false)
   nodes.stop.onclick()
  }
  assert.equal(released,true)
  assert.equal(nodes.audio.hidden,mode==='cancel',nodes.status.textContent)
  if(mode!=='cancel'){
   nodes.send.onclick()
   assert.deepEqual(outgoing.at(-1),{
    message:{kind:'send',type:'audio/mp4',size:3,data:'AQID'},target:'http://localhost:5173'
   })
  }
 })
}
