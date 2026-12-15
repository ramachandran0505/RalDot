import {unzipSync,strFromU8} from 'fflate'

const decode = value => value.replace(/&(?:amp|quot|apos|lt|gt|#\d+|#x[0-9a-f]+);/gi, entity => {
 const named = {'&amp;':'&','&quot;':'"','&apos;':"'",'&lt;':'<','&gt;':'>'}
 if(entity in named)return named[entity]
 const hex = entity[2]?.toLowerCase() === 'x'
 const code = Number.parseInt(entity.slice(hex?3:2,-1),hex?16:10)
 return code <= 0x10ffff ? String.fromCodePoint(code) : '�'
})

function parts(xml,tag) {
 const pattern = new RegExp('<'+tag+'(?=\\s|>)[^>]*>([\\s\\S]*?)</'+tag+'>','g')
 return Array.from(xml.matchAll(pattern), match=>match[1])
}

const runs = (xml,tag) => parts(xml,tag).map(decode).join('')

export function officePreview(buffer,extension) {
 const relevant = {
  docx:/^word\/document\.xml$/,
  pptx:/^ppt\/slides\/slide\d+\.xml$/,
  xlsx:/^xl\/(?:sharedStrings\.xml|worksheets\/sheet\d+\.xml)$/,
 }[extension]
 let size=0
 let count=0
 const files = unzipSync(new Uint8Array(buffer),{filter(entry){
  if(!relevant?.test(entry.name))return false
  size+=entry.originalSize
  count++
  if(size>8*1024*1024 || count>100)throw Error('This document is too large to preview.')
  return true
 }})
 const xml = name => files[name] ? strFromU8(files[name]) : ''
 const numbered = Object.keys(files).sort((a,b)=>Number(a.match(/(\d+)\.xml$/)?.[1])-Number(b.match(/(\d+)\.xml$/)?.[1]))
 if(extension==='docx'){
  return parts(xml('word/document.xml'),'w:p').slice(0,500).map(paragraph=>runs(paragraph,'w:t')).join('\n')
 }
 if(extension==='pptx'){
  return numbered.slice(0,30).map((name,index)=>
   'Slide '+(index+1)+'\n'+parts(xml(name),'a:p').map(paragraph=>runs(paragraph,'a:t')).join('\n')
  ).join('\n\n')
 }
 const strings = parts(xml('xl/sharedStrings.xml'),'si').map(value=>runs(value,'t'))
 return numbered.filter(name=>name.includes('/worksheets/')).slice(0,10).map((name,index)=>{
  const rows = parts(xml(name),'row').slice(0,150).map(row=>
   Array.from(row.matchAll(/<c(?=\s|>)([^>]*)>([\s\S]*?)<\/c>/g)).slice(0,25).map(([,attributes,cell])=>{
    const value = parts(cell,'v')[0]||''
    if(/\bt="s"/.test(attributes))return strings[Number(value)]||''
    if(/\bt="inlineStr"/.test(attributes))return runs(cell,'t')
    return decode(value)
   }).join('  │  ')
  )
  return 'Sheet '+(index+1)+'\n'+rows.join('\n')
 }).join('\n\n')
}
