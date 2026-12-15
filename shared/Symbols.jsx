import React from 'react'
import {Svg,Path,Circle} from './ui'
const paths={
 play:'M8 4l12 8-12 8Z',
 edit:'M4 16v4h4L20 8l-4-4Z M14 6l4 4',
 reply:'M9 10 4 15l5 5 M4 15h10a6 6 0 0 0 0-12',
 phone:'M6 3H4a2 2 0 0 0-2 2c1 9 8 16 17 17a2 2 0 0 0 2-2v-4l-5-2-2 2a16 16 0 0 1-6-6l2-2-2-5Z',
 video:'M4 5h10q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2Z M16 10l6-4v12l-6-4',
 more:'M5 12h.6M12 12h.6M19 12h.6',
 smile:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20 M8 14q4 5 8 0 M9 9h.1M15 9h.1',
 clip:'M21 11L11 21A6 6 0 0 1 3 12L13 2a4 4 0 0 1 6 6L9 18a2 2 0 0 1-3-3l10-10',
 mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0Z M5 11v1a7 7 0 0 0 14 0v-1 M12 19v3',
 Chats:'M21 11.5a9 9 0 0 1-13 8L3 21l1.4-5A9 9 0 1 1 21 11.5Z M8 10h8m-8 4h5',
 People:'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M8.5 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M16 4a3.5 3.5 0 0 1 0 7m1 3q5 0 5 6',
 Profile:'M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8 M4 21a8 7 0 0 1 16 0Z',
 search:'M10 3a7 7 0 1 0 0 14 7 7 0 1 0 0-14 M15 15l6 6',
 compose:'M11 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6 M9 15l1-4 9-9 3 3-9 9Z',
 back:'M20 12H4l7-7M4 12l7 7',send:'M3 3l18 9-18 9 3-9Z M6 12h14',
 clear:'M6 6l12 12M6 18L18 6',
 moon:'M21 14A9 9 0 0 1 10 3a8 8 0 0 0 11 11Z',
 sun:'M12 7a5 5 0 1 0 0 10 5 5 0 1 0 0-10 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
}
export function Icon({name,color,size=21}){
 return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d={paths[name]} stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round"/></Svg>
}
export function ConversationArt({dark}){
 const ring=dark?'#304365':'#d7e2f7'
 return <Svg width={272} height={186} viewBox="0 0 272 186">
 <Circle cx="136" cy="94" r="91" fill="none" stroke={ring}/>
 <Circle cx="136" cy="94" r="73" fill={dark?'#182e53':'#e6eeff'}/>
 <Path d="M56 46Q56 26 78 26H159Q181 26 181 47V85Q181 106 159 106H94L66 124V104Q56 99 56 85Z" fill="#F45542"/>
 <Path d="M82 55h70M82 73h42" stroke="#fff" strokeWidth="7" strokeLinecap="round"/>
 <Path d="M117 103Q117 82 138 82H201Q222 82 222 103V133Q222 150 208 153L210 169L186 154H138Q117 154 117 133Z" fill="#1849AD" stroke={dark?'#101c34':'#f5f8ff'} strokeWidth="5"/>
 {[150,169,188].map(x=><Circle key={x} cx={x} cy="118" r="5" fill="#fff"/>)}
 <Circle cx="37" cy="131" r="6" fill="#FFAF12"/><Circle cx="244" cy="80" r="4" fill="#F45542"/>
 <Path d="M216 21Q216 36 230 36Q216 36 216 51Q216 36 202 36Q216 36 216 21" fill="#FFAF12"/>
 <Path d="M24 58h13M30.5 51.5v13" stroke="#7298eb" strokeWidth="3" strokeLinecap="round"/>
 </Svg>
}
