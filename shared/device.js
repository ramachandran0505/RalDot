import {AppState,Linking} from 'react-native'
import {File} from 'expo-file-system'
import {attachmentTypes} from './attachments'
import * as Picker from 'expo-image-picker'
export function watch(fn){
 fn(AppState.currentState!=='background')
 const s=AppState.addEventListener('change',v=>fn(v==='active'))
 return ()=>s.remove()
}
export async function pick(){
 const result=await Picker.launchImageLibraryAsync({mediaTypes:['images'],allowsEditing:true,aspect:[1,1],quality:0.35,base64:true,exif:false})
 return result.canceled?null:result.assets[0].base64
}

export async function pickAttachment(source) {
 if (source === 'files') {
  const selection = await File.pickFileAsync({mimeTypes:[...new Set(Object.values(attachmentTypes))]})
  if (selection.canceled) return null
  const file = selection.result
  const extension = Object.keys(attachmentTypes).find(ext=>attachmentTypes[ext]===file.type)
  const name = /^.+\.[a-z0-9]+$/i.test(file.name) ? file.name : 'Attachment.'+(extension||'')
  return {name,size:file.size,read:()=>file.arrayBuffer()}
 }
 const result = await Picker.launchImageLibraryAsync({mediaTypes:['images','videos'], quality:1, allowsEditing:false})
 if (result.canceled) return null
 const asset = result.assets[0]
 const file = new File(asset.uri)
 const extension = asset.uri.split('?')[0].split('.').pop()?.toLowerCase()
 const name = asset.fileName || ('Attachment.' + (extension || (asset.type === 'video' ? 'mp4' : 'jpg')))
 return {name, size:file.size || asset.fileSize, read:()=>file.arrayBuffer()}
}

export const openAttachment = url => Linking.openURL(url)
