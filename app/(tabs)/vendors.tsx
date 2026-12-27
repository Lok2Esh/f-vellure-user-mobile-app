import { FloralCanvas } from '../../components/ui/FloralCanvas';
import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton } from "@/components/ui/VellureControls";
import React,
  { useState,
  useEffect,
  useMemo,
  useCallback, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  FlatList,
  Alert,
  StyleSheet,
  Dimensions,
} from 'react-native';
import {
  SlidersHorizontal,
  X,
  Star,
  RotateCcw,
  MapPin,
  Heart,
  Scale,
  Sparkles,
  Search,
  ChevronDown,
  Store,
  Package,
} from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  fetchSavedVendorIds,
  fetchComparedVendorIds,
  fetchVendorsData,
  saveComparedVendorIds,
  toggleSaveVendorId,
  fetchCitiesData,
  fetchPublicCategories,
  fetchEventServicesMap,
} from '../../services/api';
import {
  subscribeCustomPackage,
  getCustomPackage,
  CustomPackage,
} from '../../services/customPackageStore';
import {
  getSelectedLocation,
  setSelectedLocation,
  subscribeSelectedLocation,

  POPULAR_CITIES,
} from '../../services/locationStore';
import VendorCard from '../../components/vendor/VendorCard';
import { loadLocalVendorCatalogue, localVendorCatalogueEnabled } from '../../services/vendorCatalogue';
import { VellureSearchInput } from '../../components/ui/VellureInputField';
import {
  ExploreFilterModal,
  ExploreFilters,
} from '../../components/vendor/ExploreFilterModal';
import {
  ComparableVendor,
  VendorComparisonModal,
} from '../../components/vendor/VendorComparisonModal';
import { VendorCompareTray } from '../../components/vendor/VendorCompareTray';
import { EventInquiryModal } from '../../components/inquiry/EventInquiryModal';
import { ExploreEmptyState } from '../../components/vendor/ExploreEmptyState';
import { CityPickerModal, CityEntry } from '../../components/ui/CityPickerModal';
import { colors, designColors, typography } from '../../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PAGE_SIZE = 8;

const CATEGORY_MAP: Record<string, { label: string; key: string }> = {
  all: { label: 'All Services', key: 'all' },
  venue: { label: 'Grand Venues', key: 'venue' },
  catering: { label: 'Artisanal Catering', key: 'catering' },
  decor: { label: 'Decor & Lighting', key: 'decor' },
  photography: { label: 'Photography & Cinema', key: 'photography' },
  videography: { label: 'Videography', key: 'videography' },
  makeup: { label: 'Makeup & Styling', key: 'makeup' },
  mehendi: { label: 'Mehendi Artists', key: 'mehendi' },
  planning: { label: 'Event Planners', key: 'planning' },
  entertainment: { label: 'DJ & Live Music', key: 'entertainment' },
  music: { label: 'Live Bands', key: 'music' },
  live_music: { label: 'Live Bands', key: 'live_music' },
  sound_lighting: { label: 'Sound & Lighting', key: 'sound_lighting' },
  choreography: { label: 'Choreography', key: 'choreography' },
  cakes: { label: 'Cakes & Desserts', key: 'cakes' },
  invitations: { label: 'Invitations', key: 'invitations' },
  gifts: { label: 'Gifts & Favors', key: 'gifts' },
  bridal_wear: { label: 'Bridal Wear', key: 'bridal_wear' },
  groom_wear: { label: 'Groom Wear', key: 'groom_wear' },
  bartending: { label: 'Bar Services', key: 'bartending' },
  accommodation: { label: 'Guest Accommodations', key: 'accommodation' },
  transport: { label: 'Luxury Transport', key: 'transport' },
  security: { label: 'Valet & Security', key: 'security' },
  priest: { label: 'Pandit Ji & Priests', key: 'priest' },
  ceremony: { label: 'Rituals & Puja', key: 'ceremony' },
};

export const EVENT_SERVICES_MAP: Record<string, string[]> = {
  reception: ['venue', 'catering', 'decor', 'photography', 'videography', 'entertainment', 'music', 'live_music', 'bartending', 'sound_lighting', 'cakes', 'makeup'],
  wedding: ['venue', 'catering', 'decor', 'photography', 'videography', 'makeup', 'mehendi', 'planning', 'priest', 'ceremony', 'bridal_wear', 'groom_wear', 'gifts', 'invitations', 'sound_lighting', 'transport', 'security'],
  engagement: ['venue', 'catering', 'decor', 'photography', 'videography', 'cakes', 'entertainment', 'invitations', 'makeup', 'music'],
  sangeet: ['entertainment', 'music', 'live_music', 'choreography', 'mehendi', 'sound_lighting', 'decor', 'catering', 'photography', 'venue'],
  'sangeet & mehendi': ['entertainment', 'music', 'live_music', 'choreography', 'mehendi', 'sound_lighting', 'decor', 'catering', 'photography', 'venue'],
  birthday: ['venue', 'catering', 'decor', 'cakes', 'entertainment', 'photography', 'gifts', 'music'],
  anniversary: ['venue', 'catering', 'decor', 'photography', 'music', 'live_music', 'cakes', 'entertainment'],
  'baby shower': ['venue', 'catering', 'decor', 'photography', 'cakes', 'gifts', 'invitations'],
  'baby-shower': ['venue', 'catering', 'decor', 'photography', 'cakes', 'gifts', 'invitations'],
  housewarming: ['priest', 'ceremony', 'catering', 'decor', 'photography', 'gifts'],
  corporate: ['venue', 'catering', 'sound_lighting', 'photography', 'videography', 'transport', 'security'],
  'corporate event': ['venue', 'catering', 'sound_lighting', 'photography', 'videography', 'transport', 'security'],
  conference: ['venue', 'catering', 'sound_lighting', 'photography', 'videography', 'transport'],
  'product launch': ['venue', 'decor', 'sound_lighting', 'photography', 'videography', 'catering', 'entertainment'],
  'private party': ['venue', 'catering', 'bartending', 'entertainment', 'music', 'sound_lighting', 'decor'],
  cocktail: ['venue', 'catering', 'bartending', 'entertainment', 'music', 'live_music', 'sound_lighting'],
  'cocktail party': ['venue', 'catering', 'bartending', 'entertainment', 'music', 'live_music', 'sound_lighting'],
  haldi: ['decor', 'photography', 'videography', 'catering', 'music', 'mehendi'],
};

const POPULAR_SEARCH_SUGGESTIONS = ['Venues', 'Catering', 'Photography', 'Decor', 'Makeup'] as const;
const QUICK_SEARCH_CATEGORIES: Record<(typeof POPULAR_SEARCH_SUGGESTIONS)[number], string> = {
  Venues: 'venue', Catering: 'catering', Photography: 'photography', Decor: 'decor', Makeup: 'makeup',
};
type MarketplaceVendor = Partial<ComparableVendor> & {
  id: string;
  businessName?: string;
  vendorName?: string;
  catalogueSource?: 'local';
  eventCategoryId?: string;
  eventFunctionIds?: string[];
  name?: string;
  category?: string;
  city?: string;
  serviceCities?: string[];
  locality?: string;
  serviceRadiusKm?: number;
  cityTier?: number;
  basePrice?: number;
  priceType?: string;
  priceNumeric?: number;
  rating?: number;
  reviewsCount?: number;
  reviews?: number;
  status?: string;
  verified?: boolean;
  description?: string;
  capacityMin?: number;
  capacityMax?: number;
  portfolio?: Array<{ imageUrl?: string; image?: string; title?: string }>;
  user?: { name: string };
};

const DEFAULT_FILTERS: ExploreFilters = {
  verifiedOnly: false,
  minimumRating: 0,
  sortBy: 'recommended',
};

export default function VendorsScreen() {
  const params = useLocalSearchParams<{ category?: string; eventType?: string; city?: string }>();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedEventType, setSelectedEventType] = useState<string | null>(params.eventType || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [filters, setFilters] = useState<ExploreFilters>(DEFAULT_FILTERS);
  const [draftFilters, setDraftFilters] = useState<ExploreFilters>(DEFAULT_FILTERS);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [inquiryVendor, setInquiryVendor] = useState<MarketplaceVendor | null>(null);
  const [customPackage, setCustomPackage] = useState<CustomPackage>(getCustomPackage());
  const [isPackageBarDismissed, setIsPackageBarDismissed] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeCustomPackage((pkg) => {
      setCustomPackage(pkg);
    });
    return unsubscribe;
  }, []);

  const [currentLocation, setCurrentLocation] = useState(getSelectedLocation());
  const [allData, setAllData] = useState<Record<string, MarketplaceVendor[]>>({});
  const [citiesData, setCitiesData] = useState<CityEntry[]>(POPULAR_CITIES);
  const [categoryMap, setCategoryMap] = useState<Record<string, { label: string; key: string }>>(CATEGORY_MAP);
  const [eventServicesMap, setEventServicesMap] = useState<Record<string, string[]>>(EVENT_SERVICES_MAP);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const loadSequence = useRef(0);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadData = useCallback(async (activeCity: string) => {
    const version = ++loadSequence.current;
    setIsLoading(true);
    setLoadError(null);

    try {
      if (localVendorCatalogueEnabled()) {
        const [catalogue, saved, compared] = await Promise.all([
          loadLocalVendorCatalogue(), fetchSavedVendorIds(), fetchComparedVendorIds(),
        ]);
        if (version !== loadSequence.current) return;
        setAllData(catalogue.data);
        setSavedIds(saved);
        setCompareIds(compared);
        setCitiesData([
          ...POPULAR_CITIES,
          ...catalogue.cities.filter((city) => !POPULAR_CITIES.some((item) => item.city.toLowerCase() === city.toLowerCase()))
            .map((city) => ({ city, state: '' })),
        ]);
        return;
      }

      const [data, saved, compared, citiesResp, dynamicServices, dynamicMap] = await Promise.all([
        fetchVendorsData(activeCity),
        fetchSavedVendorIds(),
        fetchComparedVendorIds(),
        fetchCitiesData().catch(() => ({ cities: POPULAR_CITIES })),
        fetchPublicCategories('SERVICE').catch(() => []),
        fetchEventServicesMap().catch(() => ({})),
      ]);
      if (version !== loadSequence.current) return;
      setAllData(data as Record<string, MarketplaceVendor[]>);
      setSavedIds(saved);
      setCompareIds(compared);
      if (citiesResp?.cities && citiesResp.cities.length > 0) {
        setCitiesData(citiesResp.cities);
      }
      if (Array.isArray(dynamicServices) && dynamicServices.length > 0) {
        const updated: Record<string, { label: string; key: string }> = {
          all: { label: 'All Services', key: 'all' },
        };
        dynamicServices.forEach((sc) => {
          updated[sc.key] = { label: sc.name, key: sc.key };
        });
        setCategoryMap(updated);
      }
      if (dynamicMap && Object.keys(dynamicMap).length > 0) {
        setEventServicesMap((prev) => ({ ...prev, ...dynamicMap }));
      }
    } catch (error) {
      if (version !== loadSequence.current) return;
      setAllData({});
      console.error('Error fetching marketplace vendors:', error);
      setLoadError('We could not load marketplace partners. Check the backend connection and try again.');
    } finally {
      if (version === loadSequence.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeSelectedLocation((loc) => {
      setCurrentLocation(loc);
      loadData(loc.city);
    });
    return () => { ++loadSequence.current; unsubscribe(); };
  }, [loadData]);

  // Only apply a deep-link filter when its parameter changes, not on catalogue refresh.
  useEffect(() => { setSelectedEventType(params.eventType || null); }, [params.eventType]);
  useEffect(() => { setSelectedCategory(params.category?.toLowerCase() || 'all'); }, [params.category]);
  useEffect(() => { if (params.city) setSelectedLocation(params.city); }, [params.city]);
  // Flatten and filter all vendors strictly by selected city
  const filteredVendors = useMemo(() => {
    let list: MarketplaceVendor[] = [];

    if (selectedCategory === 'all') {
      list = Object.values(allData).flat();
    } else {
      list = allData[selectedCategory] || [];
    }

    // Deduplicate by ID
    const seen = new Set<string>();
    list = list.filter((item) => {
      if (!item.id || seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });

    // 1. Strict City Filter (Always enforce current selected city across all pages)
    const activeCity = currentLocation.city;
    list = list.filter((v) => [v.city, ...(Array.isArray(v.serviceCities) ? v.serviceCities : [])]
      .some((city) => city?.trim().toLowerCase() === activeCity.trim().toLowerCase()));

    // 2. Strict Event Type Filter (e.g. Reception, Wedding, Sangeet, Birthday)
    if (selectedEventType) {
      const eventKey = selectedEventType.toLowerCase().trim();
      const allowedServices = eventServicesMap[eventKey] || EVENT_SERVICES_MAP[eventKey] || [];

      list = list.filter((v) => {
        if (v.catalogueSource === 'local') {
          const eventAliases: Record<string, string[]> = {
            wedding: ['wedding'], mehndi: ['wedding'], mehendi: ['wedding'], reception: ['wedding'],
            engagement: ['wedding'], sangeet: ['wedding'], 'ladies sangeet': ['wedding'], birthday: ['birthday'], 'birthday party': ['birthday'],
            anniversary: ['anniversary'], havan: ['havan'], 'ramayan path': ['ramayan-path'],
            'religious events': ['havan', 'ramayan-path'], 'hindu events': ['havan', 'ramayan-path'],
          };
          const categoryMatches = (eventAliases[eventKey] ?? [eventKey]).includes(v.eventCategoryId || '');
          const functionAliases: Record<string, string> = {
            mehndi: 'mehndi', mehendi: 'mehndi', sangeet: 'ladies-sangeet',
            'ladies sangeet': 'ladies-sangeet', reception: 'reception', engagement: 'engagement',
          };
          const selectedFunction = functionAliases[eventKey];
          return categoryMatches && (!selectedFunction || !v.eventFunctionIds?.length ||
            v.eventFunctionIds.includes(selectedFunction));
        }
        const vCat = (v.category || '').toLowerCase().replace(/[^a-z0-9]+/g, '_');

        // Check if vendor's category is among the allowed services for this celebration
        if (allowedServices.length > 0 && allowedServices.includes(vCat)) {
          return true;
        }

        // Check if vendor has explicit eventTypes tag
        if (Array.isArray((v as any).eventTypes)) {
          if ((v as any).eventTypes.some((t: string) => t.toLowerCase().includes(eventKey))) {
            return true;
          }
        }

        // Check text match in businessName or description
        const text = `${v.businessName || ''} ${v.description || ''} ${v.category || ''}`.toLowerCase();
        if (text.includes(eventKey)) {
          return true;
        }

        return false;
      });
    }

    // 3. Search filter
    if (debouncedQuery.trim()) {
      const q = debouncedQuery.toLowerCase().trim();
      list = list.filter(
        (v) =>
          (v.businessName || v.name || '').toLowerCase().includes(q) ||
          (v.vendorName || '').toLowerCase().includes(q) ||
          (v.category || '').toLowerCase().includes(q) ||
          (v.city || '').toLowerCase().includes(q) ||
          (v.locality || '').toLowerCase().includes(q) ||
          (v.description || '').toLowerCase().includes(q)
      );
    }

    // 4. Verified only filter
    if (filters.verifiedOnly) {
      list = list.filter((v) => v.status === 'VERIFIED' || v.verified);
    }

    // 5. Minimum rating filter
    if (filters.minimumRating > 0) {
      list = list.filter((v) => (v.rating || 0) >= filters.minimumRating);
    }

    // Compare the amounts published on the listing; unknown amounts cannot match a range.
    const amount = (vendor: MarketplaceVendor) => vendor.basePrice ?? vendor.priceNumeric;
    if (filters.minimumPrice != null || filters.maximumPrice != null) {
      list = list.filter((vendor) => {
        const price = amount(vendor);
        return typeof price === 'number' && Number.isFinite(price) && price > 0 &&
          (filters.minimumPrice == null || price >= filters.minimumPrice) &&
          (filters.maximumPrice == null || price <= filters.maximumPrice);
      });
    }

    // 6. Price & Rating sorting
    if (filters.sortBy === 'price_asc') {
      list.sort((a, b) => (amount(a) || Infinity) - (amount(b) || Infinity));
    } else if (filters.sortBy === 'price_desc') {
      list.sort((a, b) => (amount(b) || -Infinity) - (amount(a) || -Infinity));
    } else if (filters.sortBy === 'rating') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    return list;
  }, [allData, selectedCategory, debouncedQuery, filters, currentLocation.city, selectedEventType, eventServicesMap]);

  const displayedVendors = useMemo(() => {
    return filteredVendors.slice(0, visibleCount);
  }, [filteredVendors, visibleCount]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.minimumPrice != null || filters.maximumPrice != null) count++;
    if (filters.verifiedOnly) count++;
    if (filters.minimumRating > 0) count++;
    if (filters.sortBy && filters.sortBy !== 'recommended') count++;
    return count;
  }, [filters]);

  const handleToggleSave = async (vendorId: string) => {
    const isNowSaved = await toggleSaveVendorId(vendorId);
    setSavedIds((current) =>
      isNowSaved ? [...current, vendorId] : current.filter((id) => id !== vendorId)
    );
  };

  const handleToggleCompare = async (vendorId: string) => {
    const next = compareIds.includes(vendorId)
      ? compareIds.filter((id) => id !== vendorId)
      : [...compareIds, vendorId].slice(0, 4);

    await saveComparedVendorIds(next);
    setCompareIds(next);
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSelectedCategory('all');
    setSelectedEventType(null);
    setSearchQuery('');
  };

  const comparableVendorsList: ComparableVendor[] = useMemo(() => {
    const all = Object.values(allData).flat();
    return compareIds
      .map((id) => all.find((v) => v.id === id))
      .filter((vendor): vendor is MarketplaceVendor => vendor !== undefined)
      .map((vendor) => ({
        ...vendor,
        businessName: vendor.businessName || vendor.name || 'Vendor',
        category: categoryMap[vendor.category || '']?.label || vendor.category || 'Service',
        city: vendor.city || 'Location not provided',
        image: vendor.portfolio?.[0]?.imageUrl || vendor.portfolio?.[0]?.image || vendor.image,
        basePrice: vendor.basePrice ?? vendor.priceNumeric,
        reviewsCount: vendor.reviewsCount ?? vendor.reviews,
        verified: Boolean(vendor.status === 'VERIFIED' || vendor.verified),
      }));
  }, [compareIds, allData, categoryMap]);

  const openVendor = (id: string, local: boolean, request = false) => {
    if (local) {
      router.push({ pathname: '/vendor/[id]', params: { id, source: 'local', ...(request ? { request: '1' } : {}) } });
    } else {
      router.push({ pathname: '/vendor/[id]', params: { id } });
    }
  };

  const displayedState = citiesData.find((option) => option.city.toLowerCase() === currentLocation.city.toLowerCase())?.state;
  const currentCityLabel = [currentLocation.city, displayedState].filter(Boolean).join(', ');

  return (
    <FloralCanvas style={styles.screen}>
      {/* ──── HEADER ──── */}
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View>
            <Text accessibilityRole="header" style={styles.headerTitle}>Discover vendors</Text>
            <Text style={styles.headerSubtitle}>
              Find the people and places for your celebration.
            </Text>
          </View>

          <VellureButton
            style={styles.locationPill}
            onPress={() => setShowCityPicker(true)}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Change location city"
          >
            <MapPin size={12} color={legacyColorValues["palette-legacy-84966afa5b"]} />
            <Text style={styles.locationPillText} numberOfLines={1}>
              {currentCityLabel}
            </Text>
            <ChevronDown size={12} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
          </VellureButton>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBarRow}>
          <VellureSearchInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onClear={() => setSearchQuery('')}
            placeholder="Search services, vendors, or locations"
            accessibilityLabel="Search marketplace vendors"
            containerStyle={styles.searchInputContainer}
            size="large"
          />

          <VellureButton
            style={[styles.filterIconButton, activeFilterCount > 0 && styles.filterIconButtonActive]}
            onPress={() => { setDraftFilters(filters); setShowFilterModal(true); }}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Open filters"
          >
            <SlidersHorizontal size={16} color={activeFilterCount > 0 ? legacyColorValues["palette-legacy-f2074b6cef"] : legacyColorValues["palette-legacy-6f46d9113a"]} />
            {activeFilterCount > 0 && (
              <View style={styles.filterCountBadge}>
                <Text style={styles.filterCountText}>{activeFilterCount}</Text>
              </View>
            )}
          </VellureButton>
        </View>

        {/* Quick Search Suggestions when Search is Active */}
        {!searchQuery && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.suggestionChips}
          >
            {POPULAR_SEARCH_SUGGESTIONS.map((sug, i) => (
              <VellureButton
                key={i}
                style={styles.suggestionChip}
                onPress={() => setSelectedCategory(QUICK_SEARCH_CATEGORIES[sug])}
                activeOpacity={0.75}
              >
                <Search size={10} color={legacyColorValues["palette-legacy-1e0d638989"]} />
                <Text style={styles.suggestionChipText}>{sug}</Text>
              </VellureButton>
            ))}
          </ScrollView>
        )}

        {/* ──── ACTIVE CELEBRATION EVENT FILTER BANNER ──── */}
        {selectedEventType && (
          <View style={styles.activeEventBanner}>
            <View style={styles.activeEventLeft}>
              <Sparkles size={13} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
              <Text style={styles.activeEventText}>
                Filtered for <Text style={styles.activeEventBold}>{selectedEventType}</Text> services only
              </Text>
            </View>
            <VellureButton
              style={styles.clearEventBtn}
              onPress={() => setSelectedEventType(null)}
              activeOpacity={0.75}
            >
              <Text style={styles.clearEventBtnText}>Show All ✕</Text>
            </VellureButton>
          </View>
        )}

        {/* ──── EXPANDED CATEGORY BAR (DYNAMIC FROM BACKEND) ──── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryBar}
        >
          {Object.entries(categoryMap).map(([key, cat]) => {
            const isSelected = selectedCategory === key;
            return (
              <VellureButton
                key={key}
                style={[styles.catChip, isSelected && styles.catChipActive]}
                onPress={() => setSelectedCategory(key)}
                activeOpacity={0.8}
              >
                <Text style={[styles.catChipText, isSelected && styles.catChipTextActive]}>
                  {cat.label}
                </Text>
              </VellureButton>
            );
          })}
        </ScrollView>

        {/* ──── ACTIVE FILTER CHIPS ──── */}
        {activeFilterCount > 0 && (
          <View style={styles.activeFiltersRow}>
            {(filters.minimumPrice != null || filters.maximumPrice != null) && (
              <View style={styles.activeFilterChip}>
                <Text style={styles.activeFilterChipText}>Price range</Text>
                <VellureButton accessibilityLabel="Remove price range" onPress={() => setFilters((current) => ({ ...current, minimumPrice: undefined, maximumPrice: undefined }))}>
                  <X size={12} color={colors.primary} />
                </VellureButton>
              </View>
            )}
            {filters.verifiedOnly && (
              <View style={styles.activeFilterChip}>
                <Text style={styles.activeFilterChipText}>Verified Only</Text>
                <VellureButton accessibilityLabel="Remove verified only filter" onPress={() => setFilters({ ...filters, verifiedOnly: false })}>
                  <X size={12} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
                </VellureButton>
              </View>
            )}

            {filters.minimumRating > 0 && (
              <View style={styles.activeFilterChip}>
                <Text style={styles.activeFilterChipText}>{filters.minimumRating}+ Stars</Text>
                <VellureButton accessibilityLabel="Remove minimum rating filter" onPress={() => setFilters({ ...filters, minimumRating: 0 })}>
                  <X size={12} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
                </VellureButton>
              </View>
            )}

            {filters.sortBy !== 'recommended' && (
              <View style={styles.activeFilterChip}>
                <Text style={styles.activeFilterChipText}>Sort: {filters.sortBy.replace('_', ' ')}</Text>
                <VellureButton accessibilityLabel="Remove sorting" onPress={() => setFilters({ ...filters, sortBy: 'recommended' })}>
                  <X size={12} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
                </VellureButton>
              </View>
            )}

            <VellureButton onPress={handleResetFilters} style={styles.resetAllBtn}>
              <Text style={styles.resetAllText}>Reset All</Text>
            </VellureButton>
          </View>
        )}

        {/* Result Count Line */}
        <View style={styles.resultCountBar}>
          <Text style={styles.resultCountText}>
            {isLoading ? 'Loading vendors...' : loadError ? 'Vendor directory unavailable' : <>{filteredVendors.length} marketplace listing{filteredVendors.length === 1 ? '' : 's'} found</>}
          </Text>
        </View>
      </View>

      {/* ──── MAIN RESULTS LIST ──── */}
      {isLoading ? (
        <View style={styles.centerLoading}>
          <ActivityIndicator size="large" color={legacyColorValues["palette-legacy-6f46d9113a"]} />
          <Text style={styles.loadingCopy}>Searching marketplace directory...</Text>
        </View>
      ) : loadError ? (
        <View style={styles.centerLoading}>
          <Text accessibilityRole="alert" style={styles.loadingCopy}>We couldn’t load vendors. Please try again.</Text>
          <VellureButton variant="outline" style={{ marginTop: 10 }} onPress={() => void loadData(currentLocation.city)}>
            <Text style={{ color: colors.primary }}>Try again</Text>
          </VellureButton>
        </View>
      ) : filteredVendors.length === 0 ? (
        <ExploreEmptyState
          query={debouncedQuery}
          categoryLabel={categoryMap[selectedCategory]?.label}
          city={currentLocation.city}
          filterCount={activeFilterCount}
          suggestions={[
            { key: 'venue', label: 'Grand Venues' },
            { key: 'catering', label: 'Artisanal Catering' },
            { key: 'decor', label: 'Decor & Lighting' },
          ]}
          onClear={handleResetFilters}
          onChangeLocation={() => setShowCityPicker(true)}
          onChooseCategory={(k) => setSelectedCategory(k)}
          onCustomRequest={() => router.push('/(tabs)/budget')}
        />
      ) : (
        <FlatList
          data={displayedVendors}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <VendorCard
              id={item.id}
              businessName={item.businessName || item.name || 'Vendor'}
              sourceName={item.vendorName}
              requestLabel={item.catalogueSource === 'local' ? 'Request' : undefined}
              allowCustomPackage={item.catalogueSource !== 'local'}
              onOpen={item.catalogueSource === 'local' ? () => openVendor(item.id, true) : undefined}
              category={item.category || 'Vendor'}
              city={item.city || currentLocation.city}
              locality={item.locality}
              serviceRadiusKm={item.serviceRadiusKm}
              cityTier={item.cityTier}
              basePrice={item.basePrice ?? item.priceNumeric}
              priceType={item.priceType}
              rating={item.rating}
              reviewsCount={item.reviewsCount || item.reviews}
              status={item.status}
              verified={item.verified}
              capacityMin={item.capacityMin}
              capacityMax={item.capacityMax}
              portfolio={item.portfolio}
              description={item.description}
              user={item.user}
              isSaved={savedIds.includes(item.id)}
              isComparing={compareIds.includes(item.id)}
              onToggleSave={handleToggleSave}
              onToggleCompare={handleToggleCompare}
              onEnquire={(vId) => {
                if (item.catalogueSource === 'local') openVendor(item.id, true, true);
                else setInquiryVendor(item);
              }}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onEndReached={() => {
            if (visibleCount < filteredVendors.length) {
              setVisibleCount((c) => c + PAGE_SIZE);
            }
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            visibleCount < filteredVendors.length ? (
              <ActivityIndicator size="small" color={legacyColorValues["palette-legacy-6f46d9113a"]} style={{ marginVertical: 16 }} />
            ) : filteredVendors.length > 0 ? (
              <View style={styles.endListBadge}>
                <Text style={styles.endListText}>All matching partners shown</Text>
              </View>
            ) : null
          }
        />
      )}

      {/* ──── FLOATING BOTTOM TRAY STACK (AUTO-STACKED & RESPONSIVE) ──── */}
      <View style={styles.floatingBottomStack} pointerEvents="box-none">
        {/* Floating Custom Package Active Bar */}
        {customPackage.vendors.length > 0 && !isPackageBarDismissed && (
          <View style={styles.floatingPackageBarContainer}>
            <VellureButton
              style={styles.floatingPackageBar}
              onPress={() => router.push('/custom-package')}
              activeOpacity={0.92}
              accessibilityRole="button"
              accessibilityLabel={`View custom package with ${customPackage.vendors.length} vendors`}
            >
              <View style={styles.floatingPackageIcon}>
                <Package size={16} color={legacyColorValues["palette-legacy-9feaed5ab7"]} />
              </View>
              <View style={styles.floatingPackageCopy}>
                <Text style={styles.floatingPackageTitle}>Custom Package Active</Text>
                <Text style={styles.floatingPackageSubtitle} numberOfLines={1}>
                  {customPackage.vendors.length} {customPackage.vendors.length === 1 ? 'Specialist' : 'Specialists'} • ₹{customPackage.totalPrice.toLocaleString('en-IN')}
                </Text>
              </View>
              <View style={styles.floatingPackageAction}>
                <Text style={styles.floatingPackageActionText}>View →</Text>
              </View>
              <VellureButton
                style={styles.floatingPackageCloseBtn}
                onPress={() => setIsPackageBarDismissed(true)}
                activeOpacity={0.8}
                accessibilityLabel="Dismiss custom package floating bar"
              >
                <X size={14} color={legacyColorValues["palette-legacy-9feaed5ab7"]} />
              </VellureButton>
            </VellureButton>
          </View>
        )}

        {/* Floating Compare Tray */}
        <VendorCompareTray
          count={comparableVendorsList.length}
          onCompare={() => setShowComparison(true)}
          onClear={() => {
            setCompareIds([]);
            saveComparedVendorIds([]);
          }}
        />
      </View>

      <VendorComparisonModal
        visible={showComparison}
        onClose={() => setShowComparison(false)}
        vendors={comparableVendorsList}
        allowCustomPackage={!localVendorCatalogueEnabled()}
        onRemove={(id) => handleToggleCompare(id)}
        onViewVendor={(id) => {
          setShowComparison(false);
          openVendor(id, Boolean(Object.values(allData).flat().find((item) => item.id === id)?.catalogueSource));
        }}
      />

      <ExploreFilterModal
        visible={showFilterModal}
        filters={draftFilters}
        onChange={setDraftFilters}
        onApply={() => { setFilters(draftFilters); setVisibleCount(PAGE_SIZE); setShowFilterModal(false); }}
        onReset={() => setDraftFilters(DEFAULT_FILTERS)}
        onClose={() => setShowFilterModal(false)}
      />

      <CityPickerModal
        visible={showCityPicker}
        cities={citiesData}
        onClose={() => setShowCityPicker(false)}
        onSelect={(city) => {
          setSelectedLocation(city);
          setShowCityPicker(false);
        }}
      />

      {inquiryVendor && (
        <EventInquiryModal
          visible={!!inquiryVendor}
          onClose={() => setInquiryVendor(null)}
          targetId={inquiryVendor.id}
          targetName={inquiryVendor.businessName || inquiryVendor.name || 'Partner'}
          targetCategory={categoryMap[inquiryVendor.category || '']?.label || 'Vendor'}
          initialCity={inquiryVendor.city}
          initialBudget={inquiryVendor.basePrice}
        />
      )}
    </FloralCanvas>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  header: {
    paddingTop: 52,
    backgroundColor: designColors.clear,
    borderBottomWidth: 1,
    borderBottomColor: legacyColorValues["palette-legacy-d2b004cafc"],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 10,
    gap: 8,
  },
  headerTitle: { color: colors.primary, fontFamily: typography.serif, fontSize: 28, lineHeight: 34 },
  headerSubtitle: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 11,
    marginTop: 1,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 10,
    gap: 4,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    maxWidth: 140,
  },
  locationPillText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 10,
    fontWeight: '800',
    flexShrink: 1,
  },
  searchBarRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 10,
  },
  searchInputContainer: {
    flex: 1,
  },
  filterIconButton: {
    width: 56,
    minHeight: 56,
    borderRadius: 18,
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-39ad944c8e"],
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  },
  filterIconButtonActive: {
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    borderColor: legacyColorValues["palette-legacy-6f46d9113a"],
  },
  filterCountBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: legacyColorValues["palette-legacy-84966afa5b"],
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterCountText: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 9,
    fontWeight: '900',
  },
  suggestionChips: {
    paddingHorizontal: 20,
    gap: 6,
    paddingBottom: 8,
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  suggestionChipText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 10,
    fontWeight: '600',
  },
  categoryBar: {
    paddingHorizontal: 20,
    gap: 6,
    paddingBottom: 10,
  },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  catChipActive: {
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    borderColor: legacyColorValues["palette-legacy-6f46d9113a"],
  },
  catChipText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 11,
    fontWeight: '700',
  },
  catChipTextActive: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontWeight: '800',
  },
  activeEventBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: legacyColorValues["palette-legacy-de3794af84"],
    marginHorizontal: 20,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-4646798648"],
  },
  activeEventLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  activeEventText: {
    color: legacyColorValues["palette-legacy-42cf60d488"],
    fontSize: 10.5,
    fontWeight: '600',
  },
  activeEventBold: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontWeight: '800',
  },
  clearEventBtn: {
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    borderRadius: 7,
  },
  clearEventBtnText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 9.5,
    fontWeight: '800',
  },
  activeFiltersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 6,
    paddingBottom: 8,
  },
  activeFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-de3794af84"],
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 8,
    gap: 5,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-4646798648"],
  },
  activeFilterChipText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 10,
    fontWeight: '800',
  },
  resetAllBtn: {
    paddingHorizontal: 6,
    paddingVertical: 3.5,
  },
  resetAllText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 10,
    fontWeight: '800',
    textDecorationLine: 'underline',
  },
  resultCountBar: {
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  resultCountText: {
    color: legacyColorValues["palette-legacy-1e0d638989"],
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  listContent: {
    paddingTop: 10,
    paddingBottom: 140, // Floating navigation bar clearance
  },
  centerLoading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  loadingCopy: {
    marginTop: 12,
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 13,
    fontWeight: '700',
  },
  endListBadge: {
    alignItems: 'center',
    paddingVertical: 18,
  },
  endListText: {
    color: legacyColorValues["palette-legacy-1e0d638989"],
    fontSize: 11,
    fontWeight: '600',
  },
  floatingBottomStack: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 12,
    gap: 8,
    zIndex: 99,
  },
  floatingPackageBarContainer: {
    width: '100%',
  },
  floatingPackageBar: {
    width: '100%',
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: legacyColorValues["palette-legacy-c06d184a81"],
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-cf77080df1"],
  },
  floatingPackageIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: legacyColorValues["palette-legacy-b749cc2591"],
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingPackageCopy: { flex: 1 },
  floatingPackageTitle: { color: legacyColorValues["palette-legacy-9feaed5ab7"], fontSize: 9.5, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.4 },
  floatingPackageSubtitle: { color: legacyColorValues["palette-legacy-f2074b6cef"], fontSize: 11.5, fontWeight: '800', marginTop: 1 },
  floatingPackageAction: {
    backgroundColor: legacyColorValues["palette-legacy-9feaed5ab7"],
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 7,
  },
  floatingPackageActionText: { color: legacyColorValues["palette-legacy-dc73204e13"], fontSize: 9.5, fontWeight: '900', textTransform: 'uppercase' },
  floatingPackageCloseBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: legacyColorValues["palette-legacy-eabbb4eda5"],
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 2,
  },
});






