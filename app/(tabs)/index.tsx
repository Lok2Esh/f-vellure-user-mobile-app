import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, type Href } from 'expo-router';
import { ArrowRight, Bell, CalendarDays, CheckSquare, ChevronRight, CreditCard, Mail, MapPin, Sparkles, Store, Users } from 'lucide-react-native';
import { fetchActiveEventPlan, type ActiveEventPlan } from '../../services/api';
import { getSelectedCity, setSelectedLocation, subscribeSelectedLocation } from '../../services/locationStore';
import { atelierColors as a, typography } from '../../constants/theme';
import { LuxuryScreen } from '../../components/ui/LuxuryLayout';
import { VellureButton } from '../../components/ui/VellureControls';
import { CityPickerModal } from '../../components/ui/CityPickerModal';
import { HomeOccasions, HomePlanningHero, HomeWeddingSpotlight } from '../../components/home/HomeDiscovery';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const tools = [
  { title: 'Invitation studio', detail: 'Make the first impression', path: '/invitations', Icon: Mail },
  { title: 'Find local vendors', detail: 'Explore by service and city', path: '/(tabs)/vendors', Icon: Store },
  { title: 'Timeline', detail: 'Your celebration schedule', path: '/timeline', Icon: CalendarDays },
  { title: 'Messages', detail: 'Your vendor conversations', path: '/messages', Icon: Users },
  { title: 'Package Studio', detail: 'Build a custom package', path: '/package-builder', Icon: Sparkles },
  { title: 'Celebration Experiences', detail: 'Explore planning styles', path: '/celebration-studio', Icon: Sparkles },
  { title: 'Preferences', detail: 'Personalize your Vellure app', path: '/settings', Icon: CheckSquare },
] as const;

export default function HomeScreen() {
  const [plan, setPlan] = useState<ActiveEventPlan | null>(null);
  const [city, setCity] = useState(getSelectedCity);
  const [cityPicker, setCityPicker] = useState(false);
  useEffect(() => subscribeSelectedLocation(location => setCity(location.city)), []);
  useFocusEffect(useCallback(() => {
    let active = true;
    void fetchActiveEventPlan().catch(() => null).then(value => {
      if (active) setPlan(value);
    });
    return () => { active = false; };
  }, []));
  const date = plan?.date ? new Date(plan.date) : undefined;
  const validDate = date && Number.isFinite(date.getTime()) ? date : undefined;
  const days = validDate ? Math.ceil((validDate.getTime() - Date.now()) / 86400000) : undefined;
  const go = (path: Href) => router.push(path);
  const startPlan = (prompt?: string) => router.push({
    pathname: '/(tabs)/budget',
    params: prompt ? { prompt, city } : { city },
  });
  const stats = [
    { title: 'Budget', detail: plan && plan.budgetMax > 0 ? currency.format(plan.budgetMax) : 'Set your budget', path: '/(tabs)/budget', Icon: CreditCard },
    { title: 'Guests', detail: plan && plan.guestCount > 0 ? plan.guestCount.toLocaleString('en-IN') + ' planned' : 'Manage your list', path: '/guests', Icon: Users },
    { title: 'Checklist', detail: plan ? Math.min(100, Math.max(0, plan.completionPercentage || 0)) + '% complete' : 'View your tasks', path: '/checklist', Icon: CheckSquare },
    { title: 'Bookings', detail: 'See your bookings', path: '/bookings', Icon: CalendarDays },
  ] as const;

  return (
    <LuxuryScreen decorated={false} backgroundColor={a.background} contentStyle={styles.content}>
      <View style={styles.top}>
        <Text style={styles.wordmark}>Vellure</Text>
        <View style={styles.topActions}>
          <VellureButton accessibilityLabel={'Change city, ' + city} style={styles.location}
            onPress={() => setCityPicker(true)}>
            <MapPin size={15} color={a.muted} strokeWidth={1.7} />
            <Text numberOfLines={1} style={styles.locationLabel}>{city}</Text>
          </VellureButton>
          <VellureButton accessibilityLabel="Notifications" style={styles.icon} onPress={() => go('/notifications')}>
            <Bell size={20} color={a.ink} strokeWidth={1.6} />
          </VellureButton>
        </View>
      </View>
      <CityPickerModal visible={cityPicker} selectedCity={city} onClose={() => setCityPicker(false)}
        onSelect={(selected, region) => { setSelectedLocation({city:selected,state:region}); setCityPicker(false); }} />
      {plan ? <>
        <View style={styles.event}>
          <Text style={styles.kicker}>YOUR CELEBRATION</Text>
          <Text accessibilityRole="header" style={styles.title}>{plan.title || 'My event'}</Text>
          <Text style={styles.subtitle}>{[plan.city, validDate ? dateFormat.format(validDate) : 'Date not set'].filter(Boolean).join(' · ')}</Text>
        </View>
        <VellureButton accessibilityLabel="Open your event plan" style={styles.countdown} onPress={() => go('/(tabs)/plans')}>
          <View style={styles.countdownCopy}>
            <Text style={styles.countdownKicker}>{days !== undefined && days >= 0 ? 'COUNTDOWN' : 'ACTIVE PLAN'}</Text>
            <Text style={styles.countdownTitle}>{days === 0 ? 'Today is your day' : days !== undefined && days > 0 ? days + ' days to go' : plan.eventType}</Text>
          </View>
          <ArrowRight color={a.onAccent} size={18} />
        </VellureButton>
        <VellureButton accessibilityLabel="Plan another event with AI" style={styles.planButton} onPress={() => startPlan()}>
          <Sparkles size={16} color={a.onAccent}/><Text style={styles.planButtonLabel}>Plan another event with AI</Text>
        </VellureButton>
      </> : <HomePlanningHero onPlan={startPlan} />}
      {!plan && <HomeOccasions onPlan={startPlan} />}
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Your planning tools</Text>
        <View style={styles.grid}>
          {stats.map(({title, detail, path, Icon}) => (
            <VellureButton key={title} accessibilityLabel={title} accessibilityHint={detail} onPress={() => go(path)} style={styles.tile}>
              <View style={styles.tileIcon}><Icon size={19} color={a.accent} strokeWidth={1.65} /></View>
              <Text style={styles.tileLabel} numberOfLines={2}>{title}</Text>
              {plan ? <Text style={styles.tileDetail} numberOfLines={2}>{detail}</Text> : null}
            </VellureButton>
          ))}
        </View>
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>{plan ? 'Up next' : 'Little details, big memories'}</Text>
        <View style={styles.toolCard}>
          {plan?.nextRecommendedStep ? <VellureButton onPress={() => go('/(tabs)/plans')} style={styles.tool}>
            <View style={styles.toolIcon}><CalendarDays size={18} color={a.accent}/></View>
            <Text style={[styles.label, styles.toolCopy]}>{plan.nextRecommendedStep}</Text>
            <ChevronRight size={16} color={a.muted}/>
          </VellureButton> : null}
          {tools.map(({ title, detail, path, Icon }, index) => (
            <VellureButton key={title} onPress={() => go(path)} style={[styles.tool, index === tools.length - 1 && styles.lastTool]}>
              <View style={styles.toolIcon}><Icon size={18} color={a.accent} strokeWidth={1.6}/></View>
              <View style={styles.toolCopy}><Text style={styles.label}>{title}</Text><Text style={styles.small}>{detail}</Text></View>
              <ChevronRight size={16} color={a.muted}/>
            </VellureButton>
          ))}
        </View>
      </View>
      {plan ? <HomeOccasions onPlan={startPlan} /> : null}
      <HomeWeddingSpotlight onPlan={startPlan}/>
    </LuxuryScreen>
  );
}
const styles = StyleSheet.create({
  content:{width:'100%',maxWidth:520,alignSelf:'center',gap:18,paddingTop:8,paddingHorizontal:16,paddingBottom:24},
  top:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:12,paddingBottom:8,borderBottomWidth:1,borderBottomColor:a.line},
  wordmark:{fontFamily:typography.serif,fontSize:29,letterSpacing:-1,color:a.ink},
  topActions:{flexDirection:'row',alignItems:'center',justifyContent:'flex-end',gap:8,flexShrink:1,minWidth:0},
  location:{flexDirection:'row',alignItems:'center',gap:5,minHeight:44,maxWidth:132,flexShrink:1},
  locationLabel:{fontFamily:typography.sans,fontSize:12,color:a.muted,flexShrink:1},
  icon:{width:40,height:40,borderRadius:12,alignItems:'center',justifyContent:'center',backgroundColor:a.surface,borderWidth:1,borderColor:a.line},
  event:{gap:4,paddingVertical:5},
  kicker:{fontFamily:typography.medium,fontSize:10,letterSpacing:1.3,color:a.accent},
  title:{fontFamily:typography.serif,fontSize:32,lineHeight:38,color:a.ink},
  subtitle:{fontFamily:typography.sans,fontSize:14,lineHeight:20,color:a.muted,maxWidth:415},
  countdown:{backgroundColor:a.accent,borderRadius:14,padding:15,alignItems:'center',flexDirection:'row',gap:10,minHeight:79},
  countdownCopy:{flex:1,gap:4},
  countdownKicker:{fontFamily:typography.medium,fontSize:10,letterSpacing:1.1,color:a.onAccent},
  countdownTitle:{fontFamily:typography.serif,fontSize:25,color:a.onAccent},
  planButton:{flexDirection:'row',gap:6,minHeight:44,paddingHorizontal:8,justifyContent:'center',alignItems:'center',backgroundColor:a.accent,borderRadius:10},
  planButtonLabel:{fontFamily:typography.medium,fontSize:13,color:a.onAccent},
  section:{gap:10},
  sectionTitle:{fontFamily:typography.medium,fontSize:16,lineHeight:21,color:a.ink},
  grid:{flexDirection:'row',justifyContent:'space-between',gap:5},
  tile:{flex:1,minWidth:0,minHeight:73,borderRadius:11,borderWidth:1,borderColor:a.line,backgroundColor:a.surface,paddingHorizontal:3,paddingVertical:9,alignItems:'center',justifyContent:'center',gap:5},
  tileIcon:{width:31,height:31,borderRadius:9,backgroundColor:a.hero,alignItems:'center',justifyContent:'center'},
  tileLabel:{fontFamily:typography.medium,fontSize:11,lineHeight:15,color:a.ink,textAlign:'center'},
  tileDetail:{fontFamily:typography.sans,fontSize:10,lineHeight:13,color:a.muted,textAlign:'center'},
  label:{fontFamily:typography.medium,fontSize:14,lineHeight:19,color:a.ink},
  small:{fontFamily:typography.sans,fontSize:12,lineHeight:16,color:a.muted},
  toolCard:{borderRadius:13,borderWidth:1,borderColor:a.line,backgroundColor:a.surface,paddingHorizontal:12},
  tool:{gap:10,minHeight:61,flexDirection:'row',alignItems:'center',paddingVertical:10,borderBottomWidth:1,borderColor:a.line},
  lastTool:{borderBottomWidth:0},
  toolIcon:{height:36,width:36,borderRadius:10,backgroundColor:a.hero,alignItems:'center',justifyContent:'center'},
  toolCopy:{flex:1,minWidth:0},
});
