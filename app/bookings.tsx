import React, { useCallback, useState } from 'react';
import { Stack, router, useFocusEffect } from 'expo-router';
import { Image, StyleSheet, Text, View } from 'react-native';
import { ChevronRight, Plus } from 'lucide-react-native';

import type { RequestStatus, ServiceRequest } from '../../vellure-backend/local-pilot/models';
import { LuxuryCard, LuxuryScreen, PrimaryPill, ScreenHeader } from '../components/ui/LuxuryLayout';
import { VellureButton } from '../components/ui/VellureControls';
import { colors, typography } from '../constants/theme';
import { customerPilot, errorText, pilotPhoto } from '../services/marketplacePilot';

const tabs = ['Confirmed', 'Requests', 'Payments'] as const;
type BookingTab = typeof tabs[number];
type LoadState = { status: 'loading' } | { status: 'ready'; rows: ServiceRequest[] } | { status: 'error'; message: string };
const statuses: Record<RequestStatus, string> = {
  pending: 'Awaiting vendor response',
  accepted: 'Accepted by vendor',
  declined: 'Declined by vendor',
  booked: 'Booking confirmed',
};
const emptyText: Record<BookingTab, string> = {
  Confirmed: 'No confirmed bookings yet.',
  Requests: 'No service requests yet.',
  Payments: 'No simulated payment activity yet.',
};
const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 });
const calendarDate = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const money = (paise: number) => inr.format(paise / 100);
const date = (day: string) => calendarDate.format(new Date(day + 'T00:00:00Z'));
const agreedOrListed = (row: ServiceRequest) => row.offer?.status === 'agreed' ? row.offer.pricePaise : row.listedPricePaise;
const paymentLabel = (row: ServiceRequest) => row.payment?.status === 'paid' ? 'Simulated payment successful' : 'Simulated payment failed';

export default function BookingsScreen() {
  const [tab, setTab] = useState<BookingTab>('Confirmed');
  const [selectedId, select] = useState<string>();
  const [refresh, setRefresh] = useState(0);
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useFocusEffect(useCallback(() => {
    let active = true;
    setState({ status: 'loading' });
    void (async () => {
      try {
        const session = await customerPilot.session();
        const rows = await customerPilot.requests(session.token);
        if (active) setState({ status: 'ready', rows });
      } catch (error) {
        if (active) setState({ status: 'error', message: errorText(error) });
      }
    })();
    return () => { active = false; };
  }, [refresh]));

  const rows = state.status === 'ready' ? state.rows : [];
  const selected = rows.find(row => row.id === selectedId);
  const visible = rows.filter(row => tab === 'Confirmed' ? row.status === 'booked'
    : tab === 'Requests' ? row.status !== 'booked' : row.payment !== null);
  const confirmed = rows.filter(row => row.status === 'booked').reduce((total, row) => total + agreedOrListed(row), 0);
  const paid = rows.reduce((total, row) => total + (row.payment?.status === 'paid' ? row.payment.pricePaise : 0), 0);

  return (
    <LuxuryScreen>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenHeader title="Bookings & Payments" subtitle="Track requests, confirmed bookings and test payments." />
      <View style={styles.tabs}>
        {tabs.map(item => (
          <VellureButton key={item} accessibilityRole="tab" aria-selected={tab === item} accessibilityState={{ selected: tab === item }}
            style={[styles.tab, tab === item && styles.active]} onPress={() => { setTab(item); select(undefined); }}>
            <Text style={[styles.label, tab === item && styles.activeLabel]}>{item}</Text>
          </VellureButton>
        ))}
      </View>
      {state.status === 'loading' ? <Text accessibilityLiveRegion="polite" style={styles.note}>Loading your service activity…</Text> : null}
      {state.status === 'error' ? <LuxuryCard style={styles.panel}><Text accessibilityRole="alert" style={styles.note}>{state.message}</Text>
        <VellureButton variant="outline" onPress={() => setRefresh(value => value + 1)}><Text style={styles.action}>Retry</Text></VellureButton>
      </LuxuryCard> : null}
      {state.status === 'ready' && selected ? (
        <LuxuryCard style={styles.panel}>
          <VellureButton variant="text" onPress={() => select(undefined)}><Text style={styles.action}>Back to {tab.toLowerCase()}</Text></VellureButton>
          <Text accessibilityRole="header" style={styles.heading}>{selected.listing.title}</Text>
          <Text style={styles.note}>{selected.listing.vendorName} · {selected.listing.city}</Text>
          <Text style={styles.note}>{date(selected.eventDate)} · {selected.guests} guests</Text>
          <Text style={styles.note}>{statuses[selected.status]}</Text>
          <Text style={styles.heading}>{money(tab === 'Payments' && selected.payment ? selected.payment.pricePaise : agreedOrListed(selected))}</Text>
          {selected.payment ? <View style={styles.detail}>
            <Text style={styles.label}>{paymentLabel(selected)}</Text>
            <Text selectable style={styles.note}>Reference: {selected.payment.reference}</Text>
            <Text style={styles.note}>Test mode. No money was charged.</Text>
          </View> : null}
        </LuxuryCard>
      ) : null}
      {state.status === 'ready' && !selected ? <>
        {rows.length ? <LuxuryCard style={styles.summary}>
          <View><Text style={styles.note}>Confirmed value</Text><Text style={styles.heading}>{money(confirmed)}</Text></View>
          <View><Text style={styles.note}>Simulated paid</Text><Text style={styles.heading}>{money(paid)}</Text></View>
        </LuxuryCard> : null}
        <LuxuryCard style={styles.list}>
          {visible.length ? visible.map(row => {
            const photo = pilotPhoto(row.listing.photos[0] ?? '');
            return <VellureButton key={row.id} style={styles.row} onPress={() => select(row.id)}
              accessibilityLabel={'View ' + row.listing.title}>
              {photo ? <Image accessible={false} source={{ uri: photo }} style={styles.image} /> : null}
              <View style={styles.copy}>
                <Text style={styles.label}>{row.listing.title}</Text>
                <Text style={styles.note}>{tab === 'Payments' ? paymentLabel(row) : statuses[row.status]}</Text>
                <Text style={styles.note}>{date(row.eventDate)} · {money(tab === 'Payments' && row.payment ? row.payment.pricePaise : agreedOrListed(row))}</Text>
              </View>
              <ChevronRight size={16} color={colors.textMuted} />
            </VellureButton>;
          }) : <Text style={styles.empty}>{emptyText[tab]}</Text>}
        </LuxuryCard>
      </> : null}
      {!selected ? <PrimaryPill label="Browse vendors" icon={<Plus size={18} color={colors.textInverse} />}
        style={styles.cta} onPress={() => router.push('/(tabs)/vendors')} /> : null}
    </LuxuryScreen>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', padding: 4, borderRadius: 14, backgroundColor: colors.surfaceMuted },
  tab: { flex: 1, minHeight: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  active: { backgroundColor: colors.primary },
  action: { color: colors.primary, fontFamily: typography.sans, fontSize: 13, fontWeight: '600' },
  activeLabel: { color: colors.textInverse },
  label: { color: colors.textPrimary, fontFamily: typography.sans, fontSize: 13, fontWeight: '600' },
  heading: { color: colors.primary, fontFamily: typography.serif, fontSize: 21 },
  note: { color: colors.textSecondary, fontFamily: typography.sans, fontSize: 12, lineHeight: 19 },
  summary: { marginTop: 14, padding: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 20, justifyContent: 'space-between' },
  panel: { marginTop: 14, padding: 16, gap: 10, alignItems: 'flex-start' },
  detail: { gap: 4 },
  list: { marginTop: 14, overflow: 'hidden' },
  row: { minHeight: 72, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  image: { width: 48, height: 48, borderRadius: 8, backgroundColor: colors.surfaceMuted },
  copy: { flex: 1, minWidth: 0, gap: 3 },
  empty: { padding: 16, color: colors.textSecondary },
  cta: { marginTop: 16 },
});
