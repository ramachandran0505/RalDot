import React from 'react'
import icon from '../assets/icon.png'
export const logo=icon,web=true
export function useWindowDimensions(){
 const [width,set]=React.useState(innerWidth)
 React.useEffect(()=>{const f=()=>set(innerWidth);addEventListener('resize',f);return()=>removeEventListener('resize',f)},[])
 return {width}
}
function css(style={}){
 const {paddingHorizontal,paddingVertical,marginVertical,...rest}=style
 return {...(marginVertical!=null?{marginBlock:marginVertical}:{}),...(paddingHorizontal!=null?{paddingInline:paddingHorizontal}:{}),...(paddingVertical!=null?{paddingBlock:paddingVertical}:{}),...rest}
}
const base={position:'relative',display:'flex',flexDirection:'column',flexShrink:0,minWidth:0,minHeight:0,boxSizing:'border-box'}
export const Box=({style,...props})=><div style={{...base,...css(style)}} {...props}/>
export const T=({style,children,numberOfLines})=><span style={{...(numberOfLines===1?{overflow:"hidden",whiteSpace:"nowrap",textOverflow:"ellipsis"}:{}),overflowWrap:'anywhere',...css(style)}}>{children}</span>
export const Btn=({onPress,style,accessibilityLabel,...props})=><button aria-label={accessibilityLabel} onClick={onPress} style={{...base,cursor:'pointer',font:'inherit',border:0,background:'transparent',padding:0,textAlign:'left',position:'relative',...css(style)}} {...props}/>
export const Field=({accessibilityLabel,value,onChangeText,secureTextEntry,placeholder,onSubmitEditing,onFocus,style,maxLength,editable,keyboardType})=><input onFocus={onFocus} aria-label={accessibilityLabel||placeholder} maxLength={maxLength} disabled={editable===false} placeholder={placeholder} type={secureTextEntry?'password':keyboardType==='email-address'?'email':'text'} value={value} onChange={e=>onChangeText(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing)onSubmitEditing?.()}} style={{...base,border:0,font:'inherit',...css(style)}}/>
export const Scroll=React.forwardRef(({children,style,contentContainerStyle,onScroll},ref)=>{
 const node=React.useRef(null)
 React.useImperativeHandle(ref,()=>({scrollToEnd:()=>{node.current.scrollTop=node.current.scrollHeight}}))
 return <div ref={node} onScroll={onScroll} style={{overflowY:'auto',minWidth:0,minHeight:0,...css(style)}}><Box style={contentContainerStyle}>{children}</Box></div>
})
export const Image=({source,style,accessibilityLabel,onError})=><img alt={accessibilityLabel||""} src={source} onError={onError} style={{flexShrink:0,...style}}/>
export const Entrance=({children})=><div className="orbit">{children}</div>
export const Svg='svg',Path='path',Circle='circle'

export const dismissKeyboard=()=>{}

export function MediaModal({visible,onRequestClose,children}) {
 const dialog=React.useRef(null)
 React.useEffect(()=>{
  const node=dialog.current
  if(visible&&!node.open)node.showModal()
  if(!visible&&node.open)node.close()
 },[visible])
 return <dialog ref={dialog} aria-label="Image viewer" onCancel={event=>{event.preventDefault();onRequestClose()}}
 style={{position:'fixed',inset:0,width:'100%',height:'100%',maxWidth:'none',maxHeight:'none',margin:0,padding:0,border:0,background:'#0a101c',color:'white'}}>
 {visible&&children}
 </dialog>
}
