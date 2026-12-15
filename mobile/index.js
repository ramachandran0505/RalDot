import React from 'react'
import {registerRootComponent} from 'expo'
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context'
import {KeyboardAvoidingView,Platform} from 'react-native'
import App from '../shared/App'
function Root(){return <SafeAreaProvider><SafeAreaView style={{flex:1,backgroundColor:'white'}}><KeyboardAvoidingView enabled={Platform.OS==='ios'} behavior="padding" style={{flex:1}}><App/></KeyboardAvoidingView></SafeAreaView></SafeAreaProvider>}
registerRootComponent(Root)
