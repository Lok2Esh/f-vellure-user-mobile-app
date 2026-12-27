import { Image, StyleSheet, Text, View } from 'react-native';


import type { Listing } from '../../../vellure-backend/local-pilot/models';
import type { CustomerPlannerResult } from '../../services/customerPlanner';
import { pilotPhoto } from '../../services/marketplacePilot';
import { colors as tokens } from '../../design-system/colors.generated';

const color = tokens.light;

type Props = { evidence?: CustomerPlannerResult | null; plan?: unknown; categories?: unknown; matchedVendors?: unknown };
const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
const money = (paise: number) => inr.format(paise / 100);
const serviceName = (key: string) => key.replace(/[-_]/g, ' ').replace(/^./, (first) => first.toUpperCase());

function VendorPreview({ listing, budgetPaise }: { listing: Listing; budgetPaise?: number }) {
  const photo = listing.photos.map(pilotPhoto).find(Boolean);
  return (
    <View style={styles.vendor}>
      {photo ? <Image source={{ uri: photo }} style={styles.photo} resizeMode="cover" accessible={false} /> : null}
      <View style={styles.vendorCopy}>
        <Text style={styles.title}>{listing.title}</Text>
        <Text style={styles.detail}>{listing.vendorName} · {listing.city}</Text>
        <Text style={styles.detail}>{listing.description}</Text>
        <Text style={styles.price}>{money(listing.pricePaise)} · listed price</Text>{budgetPaise !== undefined && listing.pricePaise > budgetPaise ? <Text style={styles.detail}>Above your current budget</Text> : null}
      </View>
    </View>
  );
}

export function AiPlannerPackagesSection({ evidence }: Props) {
  if (!evidence) return null;
  const { packages, listings, brief } = evidence.catalogue;
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.heading}>Packages for your event</Text>
      <Text style={styles.detail}>Published prices from approved vendors in {brief.city}. Check availability and final charges with the vendor.</Text>
      {packages.length ? packages.map((bundle, index) => (
        <View style={styles.card} key={bundle.id}>
          <Text style={styles.title}>{packages.length > 1 ? `Option ${index + 1}: ` : ''}{bundle.title}</Text>
          <Text style={styles.price}>{money(bundle.totalPaise)} total</Text>
          <Text style={styles.detail}>{money(bundle.remainingPaise)} left in your budget</Text>
          {bundle.coverage?.map((item) => {
            const vendor = bundle.listings.find((listing) => listing.id === item.listingId);
            return vendor ? <Text style={styles.detail} key={`${item.functionId}-${item.serviceType}-${item.listingId}`}>
              {item.functionId ? serviceName(item.functionId) + ' · ' : ''}{serviceName(item.serviceType)}: {vendor.vendorName} ({money(vendor.pricePaise)})
            </Text> : null;
          })}
        </View>
      )) : <View style={styles.card}>
        <Text style={styles.title}>No complete package found</Text>
        <Text style={styles.detail}>{listings.length
          ? 'There are individual matches below, but no full package covers your services within this budget. Try changing your budget or services.'
          : 'No approved vendor matches your selected services and city. Try a nearby city or change the services you need.'}</Text>
      </View>}
      <Text accessibilityRole="header" style={styles.heading}>Matching vendors</Text>
      {listings.length ? listings.map((listing) => <VendorPreview listing={listing} budgetPaise={brief.budgetPaise} key={listing.id} />)
        : <Text style={styles.detail}>No vendors to show for this search.</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginHorizontal: 20, marginVertical: 16, gap: 12 },
  heading: { fontFamily: 'PlexSerif', fontSize: 23, color: color.text },
  card: { gap: 5, borderWidth: 1, borderColor: color.border, backgroundColor: color.surface, borderRadius: 16, padding: 14 },
  title: { fontFamily: 'PlexSansMedium', fontSize: 16, color: color.text },
  detail: { fontFamily: 'PlexSans', fontSize: 14, lineHeight: 20, color: color.muted },
  price: { fontFamily: 'PlexSansMedium', fontSize: 15, color: color.accent },
  vendor: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, borderWidth: 1, borderColor: color.border, backgroundColor: color.surface, borderRadius: 16, padding: 12 },
  vendorCopy: { flex: 1, minWidth: 0, gap: 3 },
  photo: { width: 76, height: 82, borderRadius: 10 },
});

