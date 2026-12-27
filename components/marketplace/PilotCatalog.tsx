import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ArrowUpRight, MapPin } from 'lucide-react-native';
import { colors, typography } from '../../constants/theme';
import { VellureButton } from '../ui/VellureControls';
import { ListingCarousel } from './ListingCarousel';
import type { Category, Listing, PackageMatch } from '../../../vellure-backend/local-pilot/models';
import { ImageGalleryViewer } from '../ui/ImageGalleryViewer';
import { ImageCollage } from '../ui/ImageCollage';
import { PriceDisplay } from '../ui/PriceDisplay';
import { pilotPhoto } from '../../services/marketplacePilot';
import { functionNames } from "./WeddingJourney";
import { CategoryRow, money, Note, PanelTitle, PilotButton, PilotCard, st } from './PilotControls';

export function CategoryTree({ categories, group, onGroup, onChoose }: {
  categories: Category[];
  group: string | null;
  onGroup: (id: string | null) => void;
  onChoose: (id: string) => void;
}) {
  const children = categories.filter((item) => item.parentId === group);
  const parent = categories.find((item) => item.id === group);
  return <View style={st.stack}>
    <PanelTitle title={parent?.name || 'Explore celebrations'} subtitle="Choose a celebration to see approved local listings." />
    {parent ? <PilotButton label="All celebrations" variant="ghost" onPress={() => onGroup(parent.parentId)} /> : null}
    {children.map((category) => (
      <CategoryRow key={category.id} label={category.name} selectable={category.status === 'active'}
        action={() => category.selectable ? onChoose(category.id) : onGroup(category.id)} />
    ))}
    {!children.length ? <Note title="No categories yet">Start the local API or return to all celebrations.</Note> : null}
  </View>;
}

export function ListingCard({ listing, onOpen, category }: { listing: Listing; onOpen: () => void; category?: string }) {
  return <View style={catalog.card}>
    <ListingCarousel key={listing.id} photos={listing.photos} title={listing.title} />
    <View style={catalog.body}>
      <View style={catalog.meta}>
        <MapPin size={14} color={colors.primary} />
        <Text style={catalog.city}>{listing.city}{category ? '  ·  ' + category : ''}</Text>
      </View>
      <Text numberOfLines={2} style={catalog.title}>{listing.title}</Text>
      <Text numberOfLines={1} style={catalog.vendor}>{listing.vendorName}</Text>
      <Text numberOfLines={2} style={catalog.description}>{listing.description}</Text>
      <View style={catalog.footer}>
        <View style={catalog.priceBlock}>
          <Text style={catalog.price}>{money(listing.pricePaise)}</Text>
          <Text style={catalog.vendor}>Fixed price</Text>
        </View>
        <VellureButton accessibilityLabel={'View service: ' + listing.title} style={catalog.link} onPress={onOpen}>
          <Text style={catalog.linkText}>View service</Text><ArrowUpRight size={14} color={colors.primary} />
        </VellureButton>
      </View>
    </View>
  </View>;
}

export function PackageCard({ match, onOpen }: { match: PackageMatch; onOpen: (listing: Listing) => void }) {
  return <PilotCard>
    <PanelTitle title={match.title} />
    <View style={st.row}>
      <Text style={st.label}>{money(match.totalPaise)} total</Text>
      <Text style={st.chip}>{match.remainingPaise >= 0 ? money(match.remainingPaise) + ' remaining' : money(-match.remainingPaise) + ' over budget'}</Text>
    </View>
    {match.coverage?.map((line, index) => <Text style={st.noteBody} key={index}>
      {line.functionId ? functionNames[line.functionId] + ': ' : ''}{line.serviceType} | {match.listings.find((listing) => listing.id === line.listingId)?.title}
    </Text>)}
    {match.listings.map((listing) => <VellureButton key={listing.id} accessibilityLabel={listing.title + ' · ' + money(listing.pricePaise)}
      style={catalog.packageAction} onPress={() => onOpen(listing)}>
      <Text style={catalog.packageActionTitle}>{listing.title}</Text>
      <Text style={catalog.packageActionPrice}>{money(listing.pricePaise)}</Text>
      <ArrowUpRight size={14} color={colors.primary} />
    </VellureButton>)}
  </PilotCard>;
}

export function ListingDetail({ listing }: { listing: Listing }) {
  const [gallery, setGallery] = useState<number | null>(null);
  const images = listing.photos.map((path, index) => ({ uri: pilotPhoto(path),
    accessibilityLabel: listing.title + ' photo ' + (index + 1) })).filter((photo) => photo.uri);
  return <PilotCard>
    <PanelTitle title={listing.title} subtitle={listing.vendorName + ' · ' + listing.city} />
    <ImageCollage images={images} height={240} onOpen={setGallery} featuredBadgeText="Service gallery" />
    {images.length ? <PilotButton label={'View all ' + images.length + ' photos'} variant="ghost" onPress={() => setGallery(0)} /> : null}
    <PriceDisplay price={listing.pricePaise / 100} priceType="FIXED" size="large" />
    <Text style={st.noteBody}>{listing.description}</Text>
    <ImageGalleryViewer images={images} visible={gallery !== null} initialIndex={gallery ?? 0}
      title={listing.title} onClose={() => setGallery(null)} />
  </PilotCard>;
}

const catalog = StyleSheet.create({
  card: { flex: 1, minWidth: 0, borderWidth: 1, borderColor: colors.borderLight, borderRadius: 19,
    padding: 8, backgroundColor: colors.surfaceCard },
  body: { flexGrow: 1, paddingHorizontal: 8, paddingTop: 13, gap: 5 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  city: { fontSize: 11, lineHeight: 16, fontWeight: '700', color: colors.primary, flexShrink: 1 },
  title: { fontFamily: typography.serif, fontSize: 21, lineHeight: 27, color: colors.wineDark },
  vendor: { color: colors.textSecondary, fontSize: 12, lineHeight: 17 },
  description: { color: colors.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 1, marginBottom: 3 },
  footer: { marginTop: 'auto', borderTopWidth: 1, borderColor: colors.borderLight, paddingTop: 7, paddingBottom: 2,
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 5 },
  priceBlock: { flexShrink: 1 },
  price: { fontWeight: '800', color: colors.wineDark, fontSize: 17, lineHeight: 22 },
  link: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, borderRadius: 8 },
  packageAction: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 46, paddingVertical: 6, borderTopWidth: 1, borderColor: colors.borderLight },
  packageActionTitle: { flex: 1, minWidth: 0, fontSize: 13, color: colors.wineDark, fontWeight: '700' },
  packageActionPrice: { fontSize: 13, color: colors.primary, fontWeight: '700' },
  linkText: { color: colors.primary, fontSize: 12, fontWeight: '800' },
});
