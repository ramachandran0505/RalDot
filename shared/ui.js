export {View as Box,Text as T,TextInput as Field,Pressable as Btn,ScrollView as Scroll,Image, useWindowDimensions} from 'react-native'
export const logo=require('../assets/icon.png')
export const web=false
import React from 'react'
import {Animated,Keyboard} from 'react-native'
export function Entrance({children}){
 const value=React.useRef(new Animated.Value(0)).current
 React.useEffect(()=>{const anim=Animated.timing(value,{toValue:1,duration:800,useNativeDriver:true});anim.start();return ()=>anim.stop()},[])
 return React.createElement(Animated.View,{style:{opacity:value,transform:[{rotate:value.interpolate({inputRange:[0,1],outputRange:['-90deg','0deg']})}]}},children)
}
export {Svg,Path,Circle} from 'react-native-svg'

export const dismissKeyboard=()=>Keyboard.dismiss()

export {Modal as MediaModal} from 'react-native'
