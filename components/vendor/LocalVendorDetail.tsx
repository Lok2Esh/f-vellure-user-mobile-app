import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';

import type { Listing, ServiceRequest } from '../../../vellure-backend/local-pilot/models';
import { colors, typography } from '../../constants/theme';
import { customerPilot, errorText } from '../../services/marketplacePilot';
import { readApprovedVendorServices } from '../../services/vendorCatalogue';
import { LuxuryScreen } from '../ui/LuxuryLayout';
import { VellureButton } from '../ui/VellureControls';
import { ListingDetail } from '../marketplace/PilotCatalog';
import { RequestForm } from '../marketplace/PilotRequests';
import { startWedding } from '../marketplace/WeddingJourney';

const noBrief = {};

export function LocalVendorDetail({ id, openRequest }: { id: string; openRequest: boolean }) {
  const [listing, setListing] = useState<Listing>();
  const [loaded, setLoaded] = useState(false);
  const [problem, setProblem] = useState('');
  const [showRequest, setShowRequest] = useState(openRequest);
  const [token, setToken] = useState<string | null>(null);
  const [request, setRequest] = useState<ServiceRequest>();
  const [loadingAction, setLoadingAction] = useState(false);
  const [version, setVersion] = useState(0);
  const busy = useRef(false);
  const [wedding, setWedding] = useState<ReturnType<typeof startWedding>>();

  useEffect(() => {
    let active = true;
    void readApprovedVendorServices().then((listings) => {
      if (!active) return;
      const selected = listings.find((item) => item.id === id);
      setListing(selected);
      setWedding(selected?.functionIds?.length ? startWedding(selected.functionIds) : undefined);
    }).catch((error: unknown) => { if (active) setProblem(errorText(error)); })
      .finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, [id, version]);

  const run = (task: () => Promise<void>) => {
    if (busy.current) return;
    busy.current = true;
    setLoadingAction(true);
    setProblem('');
    void task().catch((error: unknown) => setProblem(errorText(error))).finally(() => {
      busy.current = false;
      setLoadingAction(false);
    });
  };

  useEffect(() => {
    if (!showRequest || !listing || token) return;
    run(async () => setToken((await customerPilot.session()).token));
  }, [showRequest, listing, token]);

  return <LuxuryScreen contentStyle={styles.content}>
    <Stack.Screen options={{ headerShown: false }} />
    <VellureButton accessibilityLabel="Back to vendors" variant="text" style={styles.back}
      onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)/vendors')}>
      <ArrowLeft size={22} color={colors.primary} />
      <Text style={styles.caption}>Vendors</Text>
    </VellureButton>
    {!loaded ? <ActivityIndicator accessibilityLabel="Loading listing" color={colors.primary} /> : null}
    {problem ? <View style={styles.stack}>
      <Text accessibilityRole="alert" style={styles.body}>{problem}</Text>
      {!listing || (showRequest && !token) ? <VellureButton variant="outline"
        onPress={() => listing
          ? run(async () => setToken((await customerPilot.session()).token))
          : (setProblem(''), setLoaded(false), setVersion((value) => value + 1))}>
        <Text style={styles.caption}>Try again</Text>
      </VellureButton> : null}
    </View> : null}
    {loaded && !listing && !problem ? <Text style={styles.body}>This service is no longer listed.</Text> : null}
    {listing ? <>
      <ListingDetail listing={listing} />
      {request ? <View style={styles.stack} accessibilityLiveRegion="polite">
        <Text accessibilityRole="header" style={styles.title}>Request sent</Text>
        <Text style={styles.body}>Waiting for {listing.vendorName} to reply. Your event is not booked yet.</Text>
      </View> : showRequest ? <>
        {loadingAction && !token ? <Text style={styles.body}>Opening the request form…</Text> : null}
        <RequestForm listing={listing} token={token} busy={loadingAction} run={run}
          brief={noBrief} wedding={wedding} onRequested={setRequest} />
      </> : <VellureButton variant="solid" onPress={() => setShowRequest(true)}>
        <Text style={styles.action}>Request this service</Text>
      </VellureButton>}
      <Text style={styles.caption}>Local testing only. No real payment is collected.</Text>
    </> : null}
  </LuxuryScreen>;
}

const styles = StyleSheet.create({
  content: { alignSelf: 'center', width: '100%', maxWidth: 720, gap: 14 },
  back: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7 },
  caption: { color: colors.primary, fontFamily: typography.medium, fontSize: 13 },
  action: { color: colors.textInverse, fontFamily: typography.medium, fontSize: 14 },
  title: { color: colors.primary, fontFamily: typography.serif, fontSize: 22 },
  body: { color: colors.textSecondary, fontFamily: typography.sans, fontSize: 14 },
  stack: { gap: 9, alignItems: 'flex-start' },
});

