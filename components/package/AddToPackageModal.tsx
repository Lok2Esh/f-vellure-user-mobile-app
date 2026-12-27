import { legacyColorValues } from '../../design-system/colors.generated';
import React, { useState, useEffect } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  Platform,
  Alert,
} from 'react-native';
import {
  Package,
  PackagePlus,
  X,
  CheckCircle2,
  Plus,
  Sparkles,
  Calendar,
  MapPin,
  IndianRupee,
  Users,
  ChevronRight,
  Trash2,
  FolderKanban,
  Check,
} from 'lucide-react-native';
import { router } from 'expo-router';
import { VellureButton, VellureFieldTrigger } from '../ui/VellureControls';
import { PriceDisplay } from '../ui/PriceDisplay';
import { CelebrationTypePickerModal } from '../ui/CelebrationTypePickerModal';
import { EVENT_TYPE_OPTIONS as CELEBRATION_TYPES } from '../../constants/eventTypes';
import {
  CustomPackage,
  getAllCustomPackages,
  getCustomPackage,
  subscribeAllCustomPackages,
  createNewCustomPackage,
  addVendorToCustomPackage,
  removeVendorFromCustomPackage,
  isVendorInCustomPackage,
  setActivePackage,
} from '../../services/customPackageStore';

export interface AddToPackageVendorTarget {
  id: string;
  businessName?: string;
  name?: string;
  category?: string;
  city?: string;
  locality?: string;
  image?: string;
  basePrice?: number;
  priceNumeric?: number;
  priceType?: string;
  rating?: number;
  reviewsCount?: number;
  reviews?: number;
}

export interface AddToPackageModalProps {
  visible: boolean;
  vendor: AddToPackageVendorTarget | null;
  onClose: () => void;
  onSuccess?: (packageId: string, packageName: string) => void;
}

export function AddToPackageModal({
  visible,
  vendor,
  onClose,
  onSuccess,
}: AddToPackageModalProps) {
  const [allPackages, setAllPackages] = useState<CustomPackage[]>(getAllCustomPackages());
  const [activePkg, setActivePkg] = useState<CustomPackage>(getCustomPackage());

  // Inline "Create New Suite" Form State
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newSuiteName, setNewSuiteName] = useState('');
  const [newEventType, setNewEventType] = useState('Wedding');
  const [showTypePicker, setShowTypePicker] = useState(false);
  const [newCity, setNewCity] = useState('Patiala');
  const [newBudgetLakhs, setNewBudgetLakhs] = useState('20');

  // Success Feedback State
  const [successBanner, setSuccessBanner] = useState<{
    packageId: string;
    packageName: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeAllCustomPackages((packages, active) => {
      setAllPackages(packages);
      setActivePkg(active);
    });
    return unsubscribe;
  }, []);

  // Reset states when modal is opened
  useEffect(() => {
    if (visible && vendor) {
      setSuccessBanner(null);
      setShowCreateForm(false);
      const vName = vendor.businessName || vendor.name || 'Specialist';
      setNewSuiteName(`${vendor.category || 'Celebration'} Suite`);
      if (vendor.city) setNewCity(vendor.city);
    }
  }, [visible, vendor]);

  if (!visible || !vendor) return null;

  const vendorId = String(vendor.id || '');
  const vendorName = vendor.businessName || vendor.name || 'Specialist';
  const vendorImg =
    vendor.image ||
    'https://images.unsplash.com/photo-1519741497674-611481863552?w=800';

  const handleAddToExistingPackage = (pkg: CustomPackage) => {
    const res = addVendorToCustomPackage(
      {
        id: vendorId,
        businessName: vendorName,
        category: vendor.category || 'Specialist',
        city: vendor.city || pkg.city,
        image: vendorImg,
        basePrice: vendor.basePrice || vendor.priceNumeric || 45000,
        priceType: vendor.priceType || 'STARTING_PRICE',
        rating: vendor.rating || 4.9,
        reviewsCount: vendor.reviewsCount || vendor.reviews || 24,
      },
      pkg.id
    );

    if (res.success) {
      setActivePackage(pkg.id);
      setSuccessBanner({
        packageId: pkg.id,
        packageName: pkg.name,
        message: `Added ${vendorName} to "${pkg.name}"`,
      });
      onSuccess?.(pkg.id, pkg.name);
    }
  };

  const handleRemoveFromPackage = (pkg: CustomPackage) => {
    removeVendorFromCustomPackage(vendorId, pkg.id);
    setSuccessBanner(null);
  };

  const handleCreateAndAdd = () => {
    const budgetNum = (parseFloat(newBudgetLakhs) || 20) * 100000;
    const createdPkg = createNewCustomPackage({
      name: newSuiteName.trim() || `${newEventType} Suite`,
      eventType: newEventType,
      city: newCity.trim() || 'Patiala',
      targetBudget: budgetNum,
    });

    const res = addVendorToCustomPackage(
      {
        id: vendorId,
        businessName: vendorName,
        category: vendor.category || 'Specialist',
        city: vendor.city || createdPkg.city,
        image: vendorImg,
        basePrice: vendor.basePrice || vendor.priceNumeric || 45000,
        priceType: vendor.priceType || 'STARTING_PRICE',
        rating: vendor.rating || 4.9,
        reviewsCount: vendor.reviewsCount || vendor.reviews || 24,
      },
      createdPkg.id
    );

    setShowCreateForm(false);
    setActivePackage(createdPkg.id);

    setSuccessBanner({
      packageId: createdPkg.id,
      packageName: createdPkg.name,
      message: `Created "${createdPkg.name}" and added ${vendorName}!`,
    });
    onSuccess?.(createdPkg.id, createdPkg.name);
  };

  const handleOpenSuite = (packageId: string) => {
    onClose();
    router.push({ pathname: '/custom-package', params: { id: packageId } });
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          {/* ──── 1. HEADER ──── */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <View style={styles.iconCircle}>
                <PackagePlus size={18} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.headerTitle}>Add to Celebration Suite</Text>
                <Text style={styles.headerSubtitle} numberOfLines={1}>
                  Choose which package to assign this specialist
                </Text>
              </View>
            </View>
            <VellureButton
              style={styles.closeBtn}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close package selection modal"
            >
              <X size={18} color={legacyColorValues["palette-legacy-9d46466d1d"]} />
            </VellureButton>
          </View>

          {/* ──── 2. VENDOR SUMMARY STRIP ──── */}
          <View style={styles.vendorPreviewCard}>
            <Image source={{ uri: vendorImg }} style={styles.vendorThumb} />
            <View style={styles.vendorInfo}>
              <View style={styles.vendorCatRow}>
                <Text style={styles.vendorCatText}>{vendor.category || 'Specialist'}</Text>
                {vendor.city && (
                  <Text style={styles.vendorCityText}>• {vendor.city}</Text>
                )}
              </View>
              <Text style={styles.vendorNameText} numberOfLines={1}>
                {vendorName}
              </Text>
              <PriceDisplay
                price={vendor.basePrice || vendor.priceNumeric}
                priceType={vendor.priceType}
                size="small"
              />
            </View>
          </View>

          {/* ──── 3. SUCCESS BANNER ──── */}
          {successBanner && (
            <View style={styles.successToast}>
              <CheckCircle2 size={16} color={legacyColorValues["palette-legacy-1253a36c45"]} />
              <Text style={styles.successToastText} numberOfLines={2}>
                {successBanner.message}
              </Text>
              <VellureButton
                style={styles.toastCtaBtn}
                onPress={() => handleOpenSuite(successBanner.packageId)}
              >
                <Text style={styles.toastCtaText}>Open Suite →</Text>
              </VellureButton>
            </View>
          )}

          {/* ──── 4. PACKAGES LIST & CREATE FLOW ──── */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* INLINE CREATE FORM */}
            {showCreateForm ? (
              <View style={styles.createCard}>
                <View style={styles.createCardHeader}>
                  <Sparkles size={14} color={legacyColorValues["palette-legacy-33217be296"]} />
                  <Text style={styles.createCardTitle}>Create New Custom Suite</Text>
                </View>

                {/* Suite Name Input */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Suite Name</Text>
                  <TextInput
                    style={styles.textInput}
                    value={newSuiteName}
                    onChangeText={setNewSuiteName}
                    placeholder="e.g. Royal Wedding Suite, Sangeet Night"
                    placeholderTextColor={legacyColorValues["palette-legacy-90f8feef6a"]}
                  />
                </View>

                {/* Celebration Type Dropdown with Search */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Celebration Type</Text>
                  <VellureFieldTrigger
                    value={newEventType}
                    placeholder="Select Celebration Type..."
                    kind="dropdown"
                    onPress={() => setShowTypePicker(true)}
                    accessibilityLabel={`Celebration Type: ${newEventType}`}
                  />
                </View>

                {/* City & Budget Row */}
                <View style={styles.twoColRow}>
                  <View style={[styles.inputGroup, { flex: 1 }]}>
                    <Text style={styles.inputLabel}>City</Text>
                    <TextInput
                      style={styles.textInput}
                      value={newCity}
                      onChangeText={setNewCity}
                      placeholder="e.g. Patiala"
                      placeholderTextColor={legacyColorValues["palette-legacy-90f8feef6a"]}
                    />
                  </View>

                  <View style={[styles.inputGroup, { flex: 1 }]}>
                    <Text style={styles.inputLabel}>Budget (₹ Lakhs)</Text>
                    <TextInput
                      style={styles.textInput}
                      value={newBudgetLakhs}
                      onChangeText={setNewBudgetLakhs}
                      keyboardType="numeric"
                      placeholder="20"
                      placeholderTextColor={legacyColorValues["palette-legacy-90f8feef6a"]}
                    />
                  </View>
                </View>

                {/* Form Actions */}
                <View style={styles.formActionsRow}>
                  <VellureButton
                    style={styles.cancelFormBtn}
                    onPress={() => setShowCreateForm(false)}
                  >
                    <Text style={styles.cancelFormText}>Cancel</Text>
                  </VellureButton>

                  <VellureButton
                    variant="primary"
                    style={styles.confirmCreateBtn}
                    onPress={handleCreateAndAdd}
                  >
                    <Plus size={14} color={legacyColorValues["palette-legacy-f2074b6cef"]} />
                    <Text style={styles.confirmCreateText}>Create & Add Specialist</Text>
                  </VellureButton>
                </View>
              </View>
            ) : (
              /* CREATE TRIGGER BUTTON */
              <VellureButton
                style={styles.createTriggerCard}
                onPress={() => setShowCreateForm(true)}
                activeOpacity={0.85}
              >
                <View style={styles.createTriggerIconWrap}>
                  <Plus size={16} color={legacyColorValues["palette-legacy-6f46d9113a"]} strokeWidth={2.4} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.createTriggerTitle}>+ Create New Celebration Suite</Text>
                  <Text style={styles.createTriggerSubtitle}>
                    Start a fresh package and add this specialist as lead
                  </Text>
                </View>
              </VellureButton>
            )}

            {/* EXISTING CELEBRATION SUITES LIST */}
            <View style={styles.sectionTitleRow}>
              <Package size={13} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
              <Text style={styles.sectionTitle}>
                Your Celebration Suites ({allPackages.length})
              </Text>
            </View>

            {allPackages.map((pkg) => {
              const inThisPackage = isVendorInCustomPackage(vendorId, pkg.id);
              const isActive = pkg.id === activePkg.id;

              return (
                <View
                  key={pkg.id}
                  style={[
                    styles.packageCard,
                    inThisPackage && styles.packageCardAdded,
                    isActive && styles.packageCardActive,
                  ]}
                >
                  <View style={styles.packageCardTop}>
                    <View style={{ flex: 1 }}>
                      <View style={styles.pkgTitleRow}>
                        <Text style={styles.pkgName} numberOfLines={1}>
                          {pkg.name}
                        </Text>
                        {isActive && (
                          <View style={styles.activeTag}>
                            <Text style={styles.activeTagText}>Active</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.pkgMetaText}>
                        {pkg.eventType || 'Celebration'} • {pkg.city || 'Patiala'} • {pkg.guestCount || 300} Guests
                      </Text>
                    </View>

                    <View style={styles.pkgPriceCol}>
                      <Text style={styles.pkgPriceTotal}>
                        ₹{(pkg.totalPrice / 100000).toFixed(1)}L
                      </Text>
                      <Text style={styles.pkgSpecialistsCount}>
                        {pkg.vendors.length} {pkg.vendors.length === 1 ? 'Specialist' : 'Specialists'}
                      </Text>
                    </View>
                  </View>

                  {/* Card Action Row */}
                  <View style={styles.packageActionRow}>
                    {inThisPackage ? (
                      <View style={styles.inPackageStatusRow}>
                        <View style={styles.addedBadge}>
                          <Check size={11} color={legacyColorValues["palette-legacy-1253a36c45"]} strokeWidth={3} />
                          <Text style={styles.addedBadgeText}>Already in Suite</Text>
                        </View>
                        <VellureButton
                          style={styles.removePkgBtn}
                          onPress={() => handleRemoveFromPackage(pkg)}
                          accessibilityLabel={`Remove ${vendorName} from ${pkg.name}`}
                        >
                          <Trash2 size={12} color={legacyColorValues["palette-legacy-79116b8f08"]} />
                          <Text style={styles.removePkgText}>Remove</Text>
                        </VellureButton>
                      </View>
                    ) : (
                      <VellureButton
                        variant="primary"
                        style={styles.addPkgBtn}
                        onPress={() => handleAddToExistingPackage(pkg)}
                        accessibilityLabel={`Add ${vendorName} to ${pkg.name}`}
                      >
                        <Plus size={13} color={legacyColorValues["palette-legacy-f2074b6cef"]} strokeWidth={2.4} />
                        <Text style={styles.addPkgBtnText}>Add to this Suite</Text>
                      </VellureButton>
                    )}

                    <VellureButton
                      style={styles.openPkgBtn}
                      onPress={() => handleOpenSuite(pkg.id)}
                    >
                      <Text style={styles.openPkgBtnText}>View Suite</Text>
                      <ChevronRight size={11} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
                    </VellureButton>
                  </View>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </View>

      <CelebrationTypePickerModal
        visible={showTypePicker}
        selectedType={newEventType}
        onClose={() => setShowTypePicker(false)}
        onSelect={(selected) => {
          setNewEventType(selected);
          setShowTypePicker(false);
        }}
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
    backgroundColor: legacyColorValues["palette-legacy-76b13c0c49"],
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    maxHeight: '90%',
    paddingBottom: Platform.OS === 'ios' ? 24 : 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: legacyColorValues["palette-legacy-17c4bbd304"],
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    marginRight: 8,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  headerTitle: {
    color: legacyColorValues["palette-legacy-dc73204e13"],
    fontSize: 16,
    fontWeight: '900',
  },
  headerSubtitle: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 10.5,
    fontWeight: '500',
    marginTop: 1,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  vendorPreviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  vendorThumb: {
    width: 44,
    height: 44,
    borderRadius: 10,
  },
  vendorInfo: {
    flex: 1,
  },
  vendorCatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  vendorCatText: {
    color: legacyColorValues["palette-legacy-33217be296"],
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  vendorCityText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 9,
    fontWeight: '600',
  },
  vendorNameText: {
    color: legacyColorValues["palette-legacy-dc73204e13"],
    fontSize: 13,
    fontWeight: '900',
    marginVertical: 1,
  },
  successToast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: legacyColorValues["palette-legacy-6b97a3a254"],
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: legacyColorValues["palette-legacy-aa9210910d"],
  },
  successToastText: {
    color: legacyColorValues["palette-legacy-1253a36c45"],
    fontSize: 11,
    fontWeight: '800',
    flex: 1,
  },
  toastCtaBtn: {
    backgroundColor: legacyColorValues["palette-legacy-1253a36c45"],
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  toastCtaText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 10,
    fontWeight: '900',
  },
  scrollContent: {
    padding: 16,
    gap: 12,
  },
  createTriggerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 16,
    padding: 12,
    borderWidth: 1.5,
    borderColor: legacyColorValues["palette-legacy-4646798648"],
    borderStyle: 'dashed',
  },
  createTriggerIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    alignItems: 'center',
    justifyContent: 'center',
  },
  createTriggerTitle: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 13,
    fontWeight: '900',
  },
  createTriggerSubtitle: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 10,
    fontWeight: '500',
    marginTop: 1,
  },
  createCard: {
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-4646798648"],
    gap: 10,
  },
  createCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: legacyColorValues["palette-legacy-13a5ca8a4d"],
  },
  createCardTitle: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 12.5,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  inputGroup: {
    gap: 4,
  },
  inputLabel: {
    color: legacyColorValues["palette-legacy-1e0d638989"],
    fontSize: 9.5,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  textInput: {
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
    color: legacyColorValues["palette-legacy-dc73204e13"],
    fontWeight: '700',
  },
  typeChipsRow: {
    gap: 6,
    paddingVertical: 2,
  },
  typeChip: {
    paddingHorizontal: 9,
    paddingVertical: 4.5,
    borderRadius: 8,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  typeChipActive: {
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    borderColor: legacyColorValues["palette-legacy-6f46d9113a"],
  },
  typeChipText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 10.5,
    fontWeight: '700',
  },
  typeChipTextActive: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontWeight: '900',
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 10,
  },
  formActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  cancelFormBtn: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  cancelFormText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 11,
    fontWeight: '800',
  },
  confirmCreateBtn: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  confirmCreateText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 11.5,
    fontWeight: '900',
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  sectionTitle: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  packageCard: {
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    gap: 10,
  },
  packageCardAdded: {
    borderColor: legacyColorValues["palette-legacy-aa9210910d"],
    backgroundColor: legacyColorValues["palette-legacy-908bc7b8f1"],
  },
  packageCardActive: {
    borderWidth: 1.5,
  },
  packageCardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  pkgTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pkgName: {
    color: legacyColorValues["palette-legacy-dc73204e13"],
    fontSize: 13.5,
    fontWeight: '900',
  },
  activeTag: {
    backgroundColor: legacyColorValues["palette-legacy-de3794af84"],
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-4646798648"],
  },
  activeTagText: {
    color: legacyColorValues["palette-legacy-33217be296"],
    fontSize: 8.5,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  pkgMetaText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  pkgPriceCol: {
    alignItems: 'flex-end',
  },
  pkgPriceTotal: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 13,
    fontWeight: '900',
  },
  pkgSpecialistsCount: {
    color: legacyColorValues["palette-legacy-1e0d638989"],
    fontSize: 9.5,
    fontWeight: '700',
  },
  packageActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: legacyColorValues["palette-legacy-e681d816d8"],
  },
  inPackageStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3.5,
    backgroundColor: legacyColorValues["palette-legacy-6b97a3a254"],
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-aa9210910d"],
  },
  addedBadgeText: {
    color: legacyColorValues["palette-legacy-1253a36c45"],
    fontSize: 10,
    fontWeight: '800',
  },
  removePkgBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  removePkgText: {
    color: legacyColorValues["palette-legacy-79116b8f08"],
    fontSize: 10,
    fontWeight: '800',
  },
  addPkgBtn: {
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addPkgBtnText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 10.5,
    fontWeight: '900',
  },
  openPkgBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  openPkgBtnText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 10.5,
    fontWeight: '800',
  },
});
