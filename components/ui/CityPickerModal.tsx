import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, KeyboardAvoidingView, LayoutAnimation, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Check, ChevronDown, MapPin, X } from 'lucide-react-native';
import { atelierColors as a, theme, typography } from '../../constants/theme';
import { VellureButton } from './VellureControls';
import { VellureSearchInput } from './VellureInputField';
import { useCatalogue } from '../../services/catalogue';
import { CatalogueState } from './CatalogueState';

export interface CityEntry { city: string; state: string; }
interface CityPickerModalProps {
  visible: boolean; onClose: () => void; onSelect: (city: string, state: string) => void;
  selectedCity?: string;
}

/** Fold picker: canonical cities only, searchable state accordions, centered card. */
export function CityPickerModal({ visible, onClose, onSelect, selectedCity }: CityPickerModalProps) {
  const { items: cities, loading, error, retry } = useCatalogue('cities', visible);
  const [searchQuery, setSearchQuery] = useState('');
  const [expanded, setExpanded] = useState<string[]>([]);
  const motion = useRef(new Animated.Value(0)).current;
  const term = searchQuery.trim().toLowerCase();
  const firstState = cities.find(c => c.city === selectedCity)?.state || cities[0]?.state;
  const groups = useMemo(() => {
    const grouped = new Map<string, string[]>();
    for (const item of cities) {
      if (term && !item.city.toLowerCase().includes(term) && !item.state.toLowerCase().includes(term)) continue;
      const list = grouped.get(item.state) || [];
      if (!list.includes(item.city)) list.push(item.city);
      grouped.set(item.state, list);
    }
    return [...grouped.entries()].sort(([left], [right]) => !term && left === firstState ? -1 : !term && right === firstState ? 1 : left.localeCompare(right)).map(([state, options]) => ({
      state, cities: options.sort((a,b) => a.localeCompare(b)),
    }));
  }, [cities, term, firstState]);
  useEffect(() => {
    if (!visible) return;
    setSearchQuery('');
    setExpanded([]);
    motion.setValue(0);
    Animated.timing(motion, { toValue: 1, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start();
  // Reset a picker session when opening, not while its search or accordion changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);
  useEffect(() => { if (visible && firstState) setExpanded([firstState]); }, [visible, firstState]);
  function toggle(state: string) {
    if (Platform.OS !== 'web') LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(current => current.includes(state) ? current.filter(v => v !== state) : [...current, state]);
  }
  return <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"/>
      <Animated.View style={[styles.card, { opacity: motion, transform: [{ translateY: motion.interpolate({ inputRange: [0,1], outputRange: [14,0] }) }, { scale: motion.interpolate({ inputRange: [0,1], outputRange: [.97,1] }) }] }]}>
        <View style={styles.head}>
          <View style={styles.headText}><Text style={styles.title}>Select City</Text><Text style={styles.subtitle}>Choose a supported event location.</Text></View>
          <VellureButton accessibilityLabel="Close city picker" style={styles.close} onPress={onClose}><X size={17} color={a.muted}/></VellureButton>
        </View>
        <VellureSearchInput placeholder="Search city or state..." value={searchQuery} size="compact" appearance="atelier" onChangeText={setSearchQuery} onClear={() => setSearchQuery('')}/>
        <ScrollView style={styles.list} contentContainerStyle={styles.listContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {loading || error || !cities.length ? <CatalogueState loading={loading} error={error} retry={retry} empty="No supported cities available." /> : groups.length === 0 ? <Text style={styles.empty}>No record found. Try another city or state.</Text> :
            groups.map(group => {
              const isOpen = !!term || expanded.includes(group.state);
              return <View key={group.state} style={styles.group}>
                <VellureButton style={styles.groupHead} accessibilityRole="button" accessibilityLabel={group.state + ', ' + group.cities.length + ' cities'} accessibilityState={{expanded:isOpen}} onPress={() => toggle(group.state)}>
                  <View style={styles.groupTitle}><Text style={styles.state}>{group.state}</Text><Text style={styles.count}>{group.cities.length}</Text></View>
                  <ChevronDown size={16} color={a.muted} style={{transform:[{rotate:isOpen?'180deg':'0deg'}]}}/>
                </VellureButton>
                {isOpen && <View style={styles.cities}>{group.cities.map(city => {
                  const selected = city === selectedCity;
                  return <VellureButton key={city} accessibilityLabel={city} accessibilityRole="button" accessibilityState={{selected}} onPress={() => onSelect(city, group.state)} style={[styles.city,selected && styles.selectedCity]}>
                    <MapPin size={15} color={a.accent}/><Text style={styles.cityText}>{city}</Text>
                    <View style={[styles.check,selected&&styles.checked]}>{selected&&<Check size={11} color={a.onAccent} strokeWidth={2.5}/>}</View>
                  </VellureButton>;
                })}</View>}
              </View>;
            })}
        </ScrollView>
      </Animated.View>
    </KeyboardAvoidingView>
  </Modal>;
}
const styles=StyleSheet.create({
 overlay:{flex:1,justifyContent:'center',alignItems:'center',paddingHorizontal:14,paddingVertical:18,backgroundColor:theme.colors.background.modalOverlay},
 card:{width:'100%',maxWidth:420,maxHeight:'84%',backgroundColor:a.surface,borderRadius:22,borderWidth:1,borderColor:a.line,padding:14,elevation:8,shadowColor:a.ink,shadowOpacity:.16,shadowRadius:20,shadowOffset:{width:0,height:8}},
 head:{flexDirection:'row',alignItems:'flex-start',justifyContent:'space-between',gap:10,marginBottom:12},headText:{flex:1,minWidth:0},
 title:{fontFamily:typography.serif,fontSize:22,color:a.ink},subtitle:{fontFamily:typography.sans,fontSize:12,color:a.muted,marginTop:3},
 close:{width:40,height:40,borderRadius:20,backgroundColor:a.background,borderWidth:1,borderColor:a.line,alignItems:'center',justifyContent:'center'},
 list:{flexShrink:1,marginTop:10},listContent:{paddingBottom:3,gap:7},
 group:{backgroundColor:a.background,borderWidth:1,borderColor:a.line,borderRadius:11,overflow:'hidden'},
 groupHead:{minHeight:42,paddingHorizontal:11,paddingVertical:8,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8},
 groupTitle:{flexDirection:'row',alignItems:'center',gap:7,minWidth:0},state:{fontFamily:typography.medium,fontSize:13,color:a.ink},count:{fontFamily:typography.sans,color:a.muted,fontSize:11},
 cities:{paddingHorizontal:6,paddingBottom:6,gap:3},city:{minHeight:39,borderWidth:1,borderColor:'transparent',borderRadius:8,flexDirection:'row',alignItems:'center',gap:8,paddingHorizontal:9},
 selectedCity:{backgroundColor:a.hero,borderColor:a.focusBorder},cityText:{flex:1,minWidth:0,fontFamily:typography.medium,fontSize:13,color:a.ink},
 check:{width:15,height:15,borderWidth:1,borderColor:a.line,borderRadius:8,alignItems:'center',justifyContent:'center'},checked:{backgroundColor:a.sage,borderColor:a.sage},
 empty:{textAlign:'center',fontFamily:typography.sans,fontSize:13,color:a.muted,paddingVertical:20},
});
