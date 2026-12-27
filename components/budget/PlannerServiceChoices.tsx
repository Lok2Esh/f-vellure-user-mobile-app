import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { atelierColors as a, typography } from '../../constants/theme';
import { VellureButton } from '../ui/VellureControls';
import { ServiceOption } from '../../services/catalogue';
import { CatalogueState } from '../ui/CatalogueState';
/** Fold-inspired visible groups. All options stay on the form; no dropdown. */
export function PlannerServiceChoices({ selected, onToggle, onSuggest, options, loading, error, retry }: {
  selected: readonly string[]; onToggle: (name: string) => void; onSuggest: () => void; options: readonly ServiceOption[]; loading: boolean; error: string; retry: () => void;
}) {
  const groups = new Map<string,ServiceOption[]>();
  for (const item of options) { const list = groups.get(item.group) || []; list.push(item); groups.set(item.group,list); }
  return <View style={styles.wrap}>
    <View style={styles.header}><View style={{flex:1,minWidth:0}}><Text style={styles.title}>Required Services ({selected.length})</Text><Text style={styles.hint}>Suggested selections are editable.</Text></View>
      <VellureButton style={styles.suggest} onPress={onSuggest} disabled={!options.length || loading || !!error} accessibilityLabel="Suggest services"><Text style={styles.suggestText}>Suggest services</Text></VellureButton></View>
    {loading || error || !options.length ? <CatalogueState loading={loading} error={error} retry={retry} empty="No services available."/> : Array.from(groups, ([name, list]) => <View key={name} style={styles.family}>
      <Text style={styles.familyTitle}>{name}</Text>
      <View style={styles.chips}>{list.map(service => {
        const key = service.key;
        const checked = selected.includes(service.name);
        return <VellureButton key={key} accessibilityLabel={service.name} accessibilityRole="button" accessibilityState={{selected:checked}}
          onPress={()=>onToggle(service.name)} style={[styles.chip,checked&&styles.chipSelected]}>
          <View style={[styles.box,checked&&styles.boxSelected]}>{checked&&<Check size={10} color={a.onAccent} strokeWidth={2.5}/>}</View>
          <Text style={[styles.chipText,checked&&styles.selectedText]}>{service.name}</Text>
        </VellureButton>;
      })}</View>
    </View>)}
  </View>;
}
const styles=StyleSheet.create({
 wrap:{gap:7,marginBottom:12},header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8},
 title:{fontFamily:typography.medium,fontSize:12,color:a.accent},hint:{fontFamily:typography.sans,fontSize:11,color:a.muted},
 suggest:{minHeight:34,paddingHorizontal:9,borderRadius:8,justifyContent:'center',backgroundColor:a.hero,borderWidth:1,borderColor:a.line},suggestText:{fontFamily:typography.medium,fontSize:11,color:a.accent},
 family:{paddingBottom:7,borderBottomWidth:1,borderBottomColor:a.line,gap:5},familyTitle:{fontSize:11,fontFamily:typography.medium,color:a.accent},
 chips:{flexDirection:'row',flexWrap:'wrap',gap:5},chip:{minHeight:35,paddingHorizontal:8,paddingVertical:5,flexDirection:'row',alignItems:'center',gap:5,borderRadius:8,borderWidth:1,borderColor:a.line,backgroundColor:a.surface},
 chipSelected:{backgroundColor:a.hero,borderColor:a.focusBorder},box:{width:13,height:13,borderWidth:1,borderColor:a.line,borderRadius:4,alignItems:'center',justifyContent:'center'},boxSelected:{backgroundColor:a.sage,borderColor:a.sage},
 chipText:{fontFamily:typography.sans,fontSize:12,color:a.ink},selectedText:{fontFamily:typography.medium,color:a.ink}
});
