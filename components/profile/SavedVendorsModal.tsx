import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton } from "@/components/ui/VellureControls";
import React,
  { useState } from 'react';
import {
  View,
  Text,
  Modal,
  Image,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import {
  X,
  Heart,
  Search,
  Star,
  Trash2,
  ChevronRight,
  ExternalLink,
  Package,
} from 'lucide-react-native';
import { router } from 'expo-router';
import { toggleSaveVendorId } from '../../services/api';
import { EmptyStateCard } from '../ui/EmptyStateCard';
import { VellureSearchInput } from '../ui/VellureInputField';
import { ConfirmationModal } from '../ui/ConfirmationModal';
import { AddToPackageModal } from '../package/AddToPackageModal';

interface SavedVendorsModalProps {
  visible: boolean;
  savedVendors: any[];
  onClose: () => void;
  onVendorRemoved: (vendorId: string) => void;
}

export function SavedVendorsModal({
  visible,
  savedVendors,
  onClose,
  onVendorRemoved,
}: SavedVendorsModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [removeTarget, setRemoveTarget] = useState<{ id: string; name: string } | null>(null);
  const [addToPackageTarget, setAddToPackageTarget] = useState<any | null>(null);

  const categories = ['All', ...Array.from(new Set(savedVendors.map((v) => v.category || 'Vendor')))];

  const filtered = savedVendors.filter((v) => {
    const matchesCat = selectedCategory === 'All' || (v.category || '').toLowerCase() === selectedCategory.toLowerCase();
    const name = (v.businessName || v.name || '').toLowerCase();
    const city = (v.city || '').toLowerCase();
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || name.includes(q) || city.includes(q);
    return matchesCat && matchesSearch;
  });

  const handleConfirmRemove = async () => {
    if (!removeTarget) return;
    await toggleSaveVendorId(removeTarget.id);
    onVendorRemoved(removeTarget.id);
    setRemoveTarget(null);
  };

  const handleOpenVendor = (vendorId: string) => {
    onClose();
    router.push(`/vendor/${vendorId}`);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Saved Vendors Wishlist</Text>
              <Text style={styles.subtitle}>{savedVendors.length} Shortlisted Partners</Text>
            </View>
            <VellureButton onPress={onClose} style={styles.closeBtn}>
              <X size={18} color={legacyColorValues["palette-legacy-9d46466d1d"]} />
            </VellureButton>
          </View>

          {/* Search bar */}
          <VellureSearchInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onClear={() => setSearchQuery('')}
            placeholder="Search saved partners or cities..."
            containerStyle={{ marginBottom: 12 }}
          />

          {/* Categories */}
          {categories.length > 2 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.catScroll}
            >
              {categories.map((c) => (
                <VellureButton
                  key={c}
                  style={[styles.catChip, selectedCategory === c && styles.catChipActive]}
                  onPress={() => setSelectedCategory(c)}
                >
                  <Text style={[styles.catChipText, selectedCategory === c && styles.catChipTextActive]}>
                    {c}
                  </Text>
                </VellureButton>
              ))}
            </ScrollView>
          )}

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            {filtered.length === 0 ? (
              <EmptyStateCard
                icon={<Heart size={32} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
                title="No Saved Partners Found"
                description={
                  savedVendors.length === 0
                    ? 'Shortlist verified venues, caterers, and decorators from the marketplace for fast comparison.'
                    : 'No saved vendors match your search filters.'
                }
                actionText="Explore Marketplace"
                onAction={() => {
                  onClose();
                  router.push('/(tabs)/vendors');
                }}
              />
            ) : (
              filtered.map((vendor) => {
                const imgUri =
                  vendor.image ||
                  (Array.isArray(vendor.portfolio) && vendor.portfolio[0]?.imageUrl) ||
                  'https://images.unsplash.com/photo-1519741497674-611481863552?w=600';
                return (
                  <View key={vendor.id} style={styles.card}>
                    <VellureButton
                      style={styles.cardLeft}
                      onPress={() => handleOpenVendor(vendor.id)}
                      activeOpacity={0.85}
                    >
                      <Image source={{ uri: imgUri }} style={styles.thumb} />
                      <View style={styles.info}>
                        <Text style={styles.catText}>{vendor.category || 'Vendor'}</Text>
                        <Text style={styles.nameText} numberOfLines={1}>
                          {vendor.businessName || vendor.name}
                        </Text>
                        <View style={styles.ratingRow}>
                          <Star size={11} color={legacyColorValues["palette-legacy-ab070ae310"]} fill={legacyColorValues["palette-legacy-ab070ae310"]} />
                          <Text style={styles.ratingText}>
                            {vendor.rating ? vendor.rating.toFixed(1) : '4.8'}
                          </Text>
                          <Text style={styles.cityText}>• {vendor.city || 'India'}</Text>
                        </View>
                        <Text style={styles.priceText}>
                          {vendor.basePrice
                            ? `Starting at ₹${vendor.basePrice.toLocaleString('en-IN')}`
                            : 'Quote on Request'}
                        </Text>
                      </View>
                    </VellureButton>

                    <View style={styles.actionsCol}>
                      <VellureButton
                        style={styles.packageAddBtn}
                        onPress={() => setAddToPackageTarget(vendor)}
                        activeOpacity={0.8}
                        accessibilityRole="button"
                        accessibilityLabel={`Add ${vendor.businessName || vendor.name} to celebration suite`}
                      >
                        <Package size={14} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
                      </VellureButton>

                      <VellureButton
                        style={styles.trashBtn}
                        onPress={() =>
                          setRemoveTarget({
                            id: vendor.id,
                            name: vendor.businessName || vendor.name || 'this specialist',
                          })
                        }
                        activeOpacity={0.7}
                        accessibilityRole="button"
                        accessibilityLabel="Remove from wishlist"
                      >
                        <Trash2 size={15} color={legacyColorValues["palette-legacy-79116b8f08"]} />
                      </VellureButton>
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>
        </View>
      </View>

      {/* 📦 Select Celebration Suite / Package Modal */}
      {addToPackageTarget && (
        <AddToPackageModal
          visible={addToPackageTarget !== null}
          vendor={{
            id: addToPackageTarget.id,
            businessName: addToPackageTarget.businessName || addToPackageTarget.name,
            category: addToPackageTarget.category,
            city: addToPackageTarget.city,
            locality: addToPackageTarget.locality,
            basePrice: addToPackageTarget.basePrice,
            priceType: addToPackageTarget.priceType,
            rating: addToPackageTarget.rating,
            reviewsCount: addToPackageTarget.reviewsCount,
            image: addToPackageTarget.image,
          }}
          onClose={() => setAddToPackageTarget(null)}
        />
      )}

      {/* ⚠️ Reusable Confirmation Dialog */}
      <ConfirmationModal
        visible={removeTarget !== null}
        title="Remove Saved Specialist"
        message={`Are you sure you want to remove "${removeTarget?.name}" from your saved wishlist?`}
        confirmText="Remove"
        cancelText="Cancel"
        isDestructive={true}
        icon="trash"
        onConfirm={handleConfirmRemove}
        onClose={() => setRemoveTarget(null)}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: legacyColorValues["palette-legacy-a8f7ed0781"],
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 17,
    fontWeight: '900',
  },
  subtitle: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 11,
    fontWeight: '500',
    marginTop: 1,
  },
  closeBtn: {
    padding: 4,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 12,
    fontWeight: '600',
    outlineStyle: 'none',
    outlineWidth: 0,
  } as any,
  catScroll: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 10,
  },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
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
  scroll: {
    paddingBottom: 28,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    marginBottom: 10,
  },
  cardLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumb: {
    width: 60,
    height: 60,
    borderRadius: 14,
    backgroundColor: legacyColorValues["palette-legacy-dc73204e13"],
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  catText: {
    color: legacyColorValues["palette-legacy-1e0d638989"],
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
    marginBottom: 1,
  },
  nameText: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginBottom: 2,
  },
  ratingText: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 11,
    fontWeight: '800',
  },
  cityText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 11,
    fontWeight: '500',
  },
  priceText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 11,
    fontWeight: '800',
  },
  actionsCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginLeft: 8,
  },
  packageAddBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    alignItems: 'center',
    justifyContent: 'center',
  },
  trashBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    alignItems: 'center',
    justifyContent: 'center',
  },
});
