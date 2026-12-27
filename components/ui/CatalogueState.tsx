import React from 'react';
import { ActivityIndicator, Text, View, StyleSheet } from 'react-native';
import { atelierColors as a, typography } from '../../constants/theme';
import { VellureButton } from './VellureControls';
export function CatalogueState({loading,error,empty,retry}: {loading:boolean;error:string;empty:string;retry:()=>void}) {
  return <View style={styles.wrap}>{loading ? <ActivityIndicator color={a.accent}/> : null}
    <Text accessibilityRole={error ? 'alert' : undefined} style={styles.text}>{loading ? 'Loading available options…' : error || empty}</Text>
    {error ? <VellureButton onPress={retry} accessibilityLabel="Retry catalogue" style={styles.button}><Text style={styles.action}>Try again</Text></VellureButton> : null}
  </View>;
}
const styles=StyleSheet.create({wrap:{padding:18,gap:10,alignItems:'center',justifyContent:'center'},text:{fontFamily:typography.sans,fontSize:13,color:a.muted,textAlign:'center'},button:{minHeight:40,paddingHorizontal:16,borderColor:a.line,borderRadius:9,borderWidth:1,justifyContent:'center'},action:{fontFamily:typography.medium,fontSize:13,color:a.accent}});
