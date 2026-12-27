import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton } from "@/components/ui/VellureControls";
import React,
  { useEffect,
  useState,
  useRef,
  useCallback } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  useWindowDimensions,
  StyleSheet,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import {
  MapPin,
  Heart,
  Scale,
  ChevronRight,
  ChevronLeft,
  Send,
  Users,
  Eye,
  Store,
  Package,
  CheckCircle2,
} from 'lucide-react-native';
import { router } from 'expo-router';
import { getServiceMetadata } from '../../constants/services';
import { colors, typography, designColors } from '../../constants/theme';
import { PriceDisplay, VendorPriceType } from '../ui/PriceDisplay';
import { VerifiedBadge } from '../ui/VerifiedBadge';
import { RatingDisplay } from '../ui/RatingDisplay';
import { AddToPackageModal } from '../package/AddToPackageModal';
import {
  isVendorInCustomPackage,
  subscribeCustomPackage,
} from '../../services/customPackageStore';

const CARD_HORIZONTAL_MARGIN = 20;
const SLIDER_HEIGHT = 180;
const MAX_SLIDER_IMAGES = 5;

export interface PortfolioItem {
  imageUrl?: string;
  image?: string;
  title?: string;
}

export interface VendorCardProps {
  id: string;
  businessName: string;
  sourceName?: string;
  onOpen?: () => void;
  allowCustomPackage?: boolean;
  requestLabel?: string;
  category: string;
  city: string;
  description?: string;
  locality?: string;
  serviceRadiusKm?: number;
  cityTier?: string | number;
  basePrice?: number;
  priceType?: string;
  rating?: number;
  reviewsCount?: number;
  status?: string;
  verified?: boolean;
  capacityMin?: number;
  capacityMax?: number;
  portfolio?: PortfolioItem[];
  user?: any;
  isSaved?: boolean;
  isComparing?: boolean;
  variant?: 'standard' | 'compact' | 'horizontal' | 'compare' | 'saved';
  onToggleSave?: (id: string) => void;
  onToggleCompare?: (id: string) => void;
  onEnquire?: (id: string) => void;
}

export function VendorCard({
  id,
  businessName,
  sourceName,
  onOpen,
  allowCustomPackage = true,
  requestLabel = 'Quote',
  category,
  city,
  description,
  locality,
  serviceRadiusKm,
  cityTier,
  basePrice,
  priceType = 'STARTING_PRICE',
  rating,
  reviewsCount,
  status,
  verified,
  capacityMin,
  capacityMax,
  portfolio = [],
  user,
  isSaved = false,
  isComparing = false,
  variant = 'standard',
  onToggleSave,
  onToggleCompare,
  onEnquire,
}: VendorCardProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const { width: viewport } = useWindowDimensions();
  const [frameWidth, setFrameWidth] = useState(0);
  const imageWidth = frameWidth || Math.max(1, viewport - 2 * CARD_HORIZONTAL_MARGIN);
  const [inCustomPackage, setInCustomPackage] = useState(isVendorInCustomPackage(id));
  const [showAddToPackageModal, setShowAddToPackageModal] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    const unsubscribe = subscribeCustomPackage((pkg) => {
      setInCustomPackage(pkg.vendors.some((v) => String(v.vendorId) === String(id)));
    });
    return unsubscribe;
  }, [id]);

  const images = (portfolio || [])
    .map((p) => p.imageUrl || p.image)
    .filter(Boolean) as string[];

  const displayImages = images.slice(0, MAX_SLIDER_IMAGES);
  const serviceMeta = getServiceMetadata(category);
  const CategoryIcon = serviceMeta.icon;

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = event.nativeEvent.contentOffset.x;
      const index = Math.round(offsetX / imageWidth);
      setActiveImageIndex(Math.max(0, Math.min(index, displayImages.length - 1)));
    },
    [displayImages.length, imageWidth]
  );

  const movePhoto = (next: number) => {
    const index = Math.max(0, Math.min(displayImages.length - 1, next));
    scrollRef.current?.scrollTo({ x: index * imageWidth, animated: false });
    setActiveImageIndex(index);
  };
  const handleCardPress = () => {
    if (onOpen) onOpen(); else router.push(`/vendor/${id}`);
  };

  const handleTogglePackage = () => {
    setShowAddToPackageModal(true);
  };

  const isVenue = category?.toLowerCase().includes('venue');
  const capacityLabel =
    capacityMax != null && capacityMax > 0
      ? `Up to ${capacityMax} guests`
      : capacityMin != null && capacityMin > 0
      ? `From ${capacityMin} guests`
      : null;

  return (
    <View style={[styles.card, variant === 'compact' && styles.cardCompact]}>
      {/* ──── MEDIA HEADER ──── */}
      <View style={styles.mediaContainer} onLayout={({nativeEvent}) => setFrameWidth(nativeEvent.layout.width)}>
        {displayImages.length > 0 ? (
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={32}
            style={styles.slider}
          >
            {displayImages.map((uri, idx) => (
              <Image key={idx} source={{ uri }} style={[styles.slideImage, {width: imageWidth}]} resizeMode="cover" accessibilityLabel={businessName + " portfolio photo " + (idx + 1)} />
            ))}
          </ScrollView>
        ) : (
          <View style={[styles.placeholderImage, { backgroundColor: `${serviceMeta.color}15` }]}>
            <CategoryIcon size={42} color={serviceMeta.color} strokeWidth={1.4} />
            <Text style={[styles.placeholderCategoryText, { color: serviceMeta.color }]}>
              {serviceMeta.label}
            </Text>
          </View>
        )}

        {/* Top Badges & Actions */}
        <View style={styles.mediaTopBar}>
          <View style={styles.categoryBadge}>
            <CategoryIcon size={11} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
            <Text style={styles.categoryBadgeText}>{serviceMeta.label}</Text>
          </View>

          <View style={styles.mediaActionIcons}>
            {onToggleCompare && (
              <VellureButton
                style={[styles.iconButton, isComparing && styles.iconButtonActive]}
                onPress={() => onToggleCompare(id)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Compare this vendor"
                accessibilityState={{ selected: isComparing }}
              >
                <Scale size={14} color={isComparing ? legacyColorValues["palette-legacy-6f46d9113a"] : legacyColorValues["palette-legacy-f2074b6cef"]} />
              </VellureButton>
            )}

            {onToggleSave && (
              <VellureButton
                style={[styles.iconButton, isSaved && styles.iconButtonSaved]}
                onPress={() => onToggleSave(id)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={isSaved ? 'Remove vendor from favorites' : 'Save vendor to favorites'}
              >
                <Heart
                  size={14}
                  color={isSaved ? legacyColorValues["palette-legacy-cb2995bdee"] : legacyColorValues["palette-legacy-f2074b6cef"]}
                  fill={isSaved ? legacyColorValues["palette-legacy-cb2995bdee"] : designColors.clear}
                />
              </VellureButton>
            )}
          </View>
        </View>

        {displayImages.length > 1 && <>
          <View pointerEvents="box-none" style={styles.galleryControls}>
            <VellureButton accessibilityLabel="Previous photo" disabled={activeImageIndex === 0} style={styles.galleryArrow} onPress={() => movePhoto(activeImageIndex - 1)}><ChevronLeft color={colors.primary} size={17} /></VellureButton>
            <VellureButton accessibilityLabel="Next photo" disabled={activeImageIndex >= displayImages.length - 1} style={styles.galleryArrow} onPress={() => movePhoto(activeImageIndex + 1)}><ChevronRight color={colors.primary} size={17} /></VellureButton>
          </View>
          <Text style={styles.galleryPosition}>{activeImageIndex + 1} / {displayImages.length}</Text>
        </>}
      </View>

      {/* ──── CONTENT BODY ──── */}
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.businessName} numberOfLines={1}>
            {businessName}
          </Text>
          {(verified === true || status === 'VERIFIED' || status === 'PENDING' || status === 'UNDER_REVIEW') && <VerifiedBadge status={status} isVerified={verified} />}
        </View>

        {/* Location & Rating Line */}
        <View style={styles.metaRow}>
          <View style={styles.locationWrap}>
            <MapPin size={11} color={legacyColorValues["palette-legacy-1e0d638989"]} />
            <Text style={styles.locationText} numberOfLines={1}>
              {locality ? `${locality}, ${city}` : city}
              {serviceRadiusKm ? ` • Serves ${serviceRadiusKm} km` : ''}
            </Text>
          </View>

          <RatingDisplay rating={rating} reviewsCount={reviewsCount} />
        </View>

        {/* Capability / Capacity */}
        {capacityLabel && (
          <View style={styles.capacityRow}>
            <Users size={11} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
            <Text style={styles.capacityText}>{capacityLabel}</Text>
          </View>
        )}

        {sourceName ? <Text style={styles.locationText}>By {sourceName}</Text> : null}
        {description ? <Text numberOfLines={2} style={styles.description}>{description}</Text> : null}

        {/* Price & Actions Row */}
        <View style={styles.footerRow}>
          <View style={styles.priceContainer}>
            <PriceDisplay
              price={basePrice}
              priceType={priceType as VendorPriceType}
              size="medium"
            />
          </View>

          <View style={styles.actionsRow}>
            {allowCustomPackage && <VellureButton
              style={[styles.packageBtn, inCustomPackage && styles.packageBtnActive]}
              onPress={handleTogglePackage}
              activeOpacity={0.84}
              accessibilityRole="button"
              accessibilityLabel={inCustomPackage ? `In custom package` : `Add ${businessName} to custom package`}
            >
              {inCustomPackage ? (
                <CheckCircle2 size={11} color={legacyColorValues["palette-legacy-1253a36c45"]} strokeWidth={2.4} />
              ) : (
                <Package size={11} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
              )}
              <Text style={[styles.packageBtnText, inCustomPackage && styles.packageBtnTextActive]}>
                {inCustomPackage ? 'In Package' : '+ Package'}
              </Text>
            </VellureButton>}

            <VellureButton
              style={styles.detailsBtn}
              onPress={handleCardPress}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`View details for ${businessName}`}
            >
              <Text style={styles.detailsBtnText}>Details</Text>
              <ChevronRight size={11} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
            </VellureButton>

            {onEnquire && (
              <VellureButton
                style={styles.enquireBtn}
                onPress={() => onEnquire(id)}
                activeOpacity={0.88}
                accessibilityRole="button"
                accessibilityLabel={requestLabel === 'Quote' ? `Request quote from ${businessName}` : `Request ${businessName}`}
              >
                <Send size={11} color={legacyColorValues["palette-legacy-f2074b6cef"]} />
                <Text style={styles.enquireBtnText}>{requestLabel}</Text>
              </VellureButton>
            )}
          </View>
        </View>
      </View>

      {/* 📦 Select Celebration Suite / Package Modal */}
      <AddToPackageModal
        visible={showAddToPackageModal}
        vendor={{
          id,
          businessName,
          category,
          city,
          locality,
          basePrice,
          priceType,
          rating,
          reviewsCount,
          image: displayImages[0],
        }}
        onClose={() => setShowAddToPackageModal(false)}
      />
    </View>
  );
}

export default VendorCard;

const styles = StyleSheet.create({
  galleryControls:{position:'absolute',top:'42%',left:8,right:8,flexDirection:'row',justifyContent:'space-between'},
  galleryArrow:{width:44,height:44,borderRadius:22,backgroundColor:colors.surfaceCard,alignItems:'center',justifyContent:'center'},
  galleryPosition:{position:'absolute',bottom:8,right:8,backgroundColor:colors.primary,color:colors.textInverse,paddingVertical:4,paddingHorizontal:8,borderRadius:12,fontFamily:typography.medium,fontSize:12},
  description:{color:colors.textSecondary,fontFamily:typography.sans,fontSize:13,lineHeight:18},
  card: {
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 14,
    marginHorizontal: CARD_HORIZONTAL_MARGIN,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    overflow: 'hidden',
    shadowColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  cardCompact: {
    marginHorizontal: 0,
    marginBottom: 12,
  },
  mediaContainer: {
    height: SLIDER_HEIGHT,
    width: '100%',
    position: 'relative',
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
  },
  slider: {
    width: '100%',
    height: '100%',
  },
  slideImage: {
    height: SLIDER_HEIGHT,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  placeholderCategoryText: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  mediaTopBar: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-cdc355790f"],
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  categoryBadgeText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  mediaActionIcons: {
    flexDirection: 'row',
    gap: 6,
  },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: legacyColorValues["palette-legacy-444a3dcbcc"],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-aacf6e2b68"],
  },
  iconButtonActive: {
    backgroundColor: legacyColorValues["palette-legacy-de3794af84"],
    borderColor: legacyColorValues["palette-legacy-84966afa5b"],
  },
  iconButtonSaved: {
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderColor: legacyColorValues["palette-legacy-80dcfeb3e3"],
  },
  dotsContainer: {
    position: 'absolute',
    bottom: 8,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: legacyColorValues["palette-legacy-c5c7a76d72"],
  },
  dotActive: {
    width: 14,
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
  },
  body: {
    padding: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 4,
  },
  businessName: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 16,
    fontFamily: typography.serif,
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  locationWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
    marginRight: 6,
  },
  locationText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  capacityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  capacityText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 10,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: legacyColorValues["palette-legacy-d2b004cafc"],
    gap: 8,
  },
  priceContainer: {
    flex: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  packageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 3,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-84966afa5b"],
  },
  packageBtnActive: {
    backgroundColor: legacyColorValues["palette-legacy-7691388814"],
    borderColor: legacyColorValues["palette-legacy-06605b0743"],
  },
  packageBtnText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 9.5,
    fontWeight: '800',
  },
  packageBtnTextActive: {
    color: legacyColorValues["palette-legacy-1253a36c45"],
  },
  detailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 2,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  detailsBtnText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 10,
    fontWeight: '800',
  },
  enquireBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  enquireBtnText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 10,
    fontWeight: '800',
  },
});



