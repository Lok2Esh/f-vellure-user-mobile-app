import { legacyColorValues } from '../../design-system/colors.generated';
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { X, MapPin, Plus, Trash2, Home, Building2, Navigation } from 'lucide-react-native';
import { SavedLocationItem, fetchSavedLocations, addSavedLocation, removeSavedLocation } from '../../services/api';
import { getSelectedLocation, setSelectedLocation } from '../../services/locationStore';
import { colors } from '../../constants/theme';
import { VellureInputField } from '../ui/VellureInputField';
import { VellureButton } from "@/components/ui/VellureControls";
import { ConfirmationModal } from '../ui/ConfirmationModal';

interface SavedLocationsModalProps {
  visible: boolean;
  onClose: () => void;
}

export function SavedLocationsModal({ visible, onClose }: SavedLocationsModalProps) {
  const [locations, setLocations] = useState<SavedLocationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');
  const [newTag, setNewTag] = useState<'Primary' | 'Venue' | 'Family'>('Venue');
  const [isAdding, setIsAdding] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SavedLocationItem | null>(null);

  const loadLocations = async () => {
    setIsLoading(true);
    try {
      const list = await fetchSavedLocations();
      setLocations(list);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (visible) {
      loadLocations();
    }
  }, [visible]);

  const handleAddLocation = async () => {
    if (!newName.trim() || !newCity.trim()) {
      Alert.alert('Required Fields', 'Please provide a location label and city.');
      return;
    }

    setIsAdding(true);
    try {
      const updated = await addSavedLocation({
        name: newName.trim(),
        city: newCity.trim(),
        state: newState.trim() || 'Punjab',
        tag: newTag,
      });
      setLocations(updated);
      setNewName('');
      setNewCity('');
      setNewState('');
      setShowAddForm(false);
    } catch (e) {
      Alert.alert('Error', 'Could not save location.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleConfirmRemoveLocation = async () => {
    if (!deleteTarget) return;
    try {
      const updated = await removeSavedLocation(deleteTarget.id);
      setLocations(updated);
    } catch (e) {
      Alert.alert('Error', 'Could not remove location.');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Saved Locations & Cities</Text>
              <Text style={styles.subtitle}>Preferred hosting cities and venues</Text>
            </View>
            <VellureButton onPress={onClose} style={styles.closeBtn}>
              <X size={18} color={legacyColorValues["palette-legacy-9d46466d1d"]} />
            </VellureButton>
          </View>

          {isLoading ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="small" color={legacyColorValues["palette-legacy-6f46d9113a"]} />
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
              {locations.map((loc) => {
                const isActive = getSelectedLocation().city.toLowerCase() === loc.city.toLowerCase();
                return (
                  <VellureButton
                    key={loc.id}
                    style={[styles.locCard, isActive && { borderColor: legacyColorValues["palette-legacy-6f46d9113a"], backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"] }]}
                    onPress={() => setSelectedLocation(loc.city, loc.state)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.locIconWrap}>
                      {loc.tag === 'Primary' ? (
                        <Home size={16} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
                      ) : (
                        <Building2 size={16} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
                      )}
                    </View>
                    <View style={styles.locInfo}>
                      <View style={styles.tagRow}>
                        <Text style={styles.locName}>{loc.name}</Text>
                        {isActive && (
                          <View style={[styles.tagBadge, { backgroundColor: legacyColorValues["palette-legacy-6b97a3a254"], borderColor: legacyColorValues["palette-legacy-aa9210910d"] }]}>
                            <Text style={[styles.tagBadgeText, { color: legacyColorValues["palette-legacy-1253a36c45"] }]}>Active ✓</Text>
                          </View>
                        )}
                        {loc.tag && !isActive && (
                          <View style={styles.tagBadge}>
                            <Text style={styles.tagBadgeText}>{loc.tag}</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.locSub}>
                        {loc.city}, {loc.state}
                      </Text>
                    </View>
                    <VellureButton
                      style={styles.deleteBtn}
                      onPress={() => setDeleteTarget(loc)}
                      activeOpacity={0.7}
                      accessibilityLabel={`Remove location ${loc.name}`}
                    >
                      <Trash2 size={15} color={legacyColorValues["palette-legacy-79116b8f08"]} />
                    </VellureButton>
                  </VellureButton>
                );
              })}

              {/* Add New Location Form or Trigger */}
              {showAddForm ? (
                <View style={styles.addCard}>
                  <Text style={styles.addHeading}>Add New Celebration Location</Text>

                  <VellureInputField
                    label="Location Label"
                    value={newName}
                    onChangeText={setNewName}
                    placeholder="e.g. Wedding Palace / In-laws Home"
                  />

                  <VellureInputField
                    label="City"
                    value={newCity}
                    onChangeText={setNewCity}
                    placeholder="e.g. Chandigarh, Jaipur"
                  />

                  <VellureInputField
                    label="State"
                    value={newState}
                    onChangeText={setNewState}
                    placeholder="e.g. Punjab, Rajasthan"
                  />

                  <View style={styles.addActionsRow}>
                    <VellureButton
                      style={styles.cancelBtn}
                      onPress={() => setShowAddForm(false)}
                    >
                      <Text style={styles.cancelBtnText}>Cancel</Text>
                    </VellureButton>

                    <VellureButton
                      style={styles.confirmAddBtn}
                      onPress={handleAddLocation}
                      disabled={isAdding}
                    >
                      {isAdding ? (
                        <ActivityIndicator size="small" color={legacyColorValues["palette-legacy-f2074b6cef"]} />
                      ) : (
                        <Text style={styles.confirmAddBtnText}>Save Location</Text>
                      )}
                    </VellureButton>
                  </View>
                </View>
              ) : (
                <VellureButton
                  style={styles.addNewTriggerBtn}
                  onPress={() => setShowAddForm(true)}
                  activeOpacity={0.8}
                >
                  <Plus size={16} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
                  <Text style={styles.addNewTriggerText}>Add Another Event Location</Text>
                </VellureButton>
              )}
            </ScrollView>
          )}
        </View>
      </View>

      {/* ⚠️ Reusable Confirmation Dialog */}
      <ConfirmationModal
        visible={deleteTarget !== null}
        title="Remove Saved Location"
        message={`Are you sure you want to remove "${deleteTarget?.name || 'this location'}" from your saved locations?`}
        confirmText="Remove"
        cancelText="Cancel"
        isDestructive={true}
        icon="trash"
        onConfirm={handleConfirmRemoveLocation}
        onClose={() => setDeleteTarget(null)}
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
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: legacyColorValues["palette-legacy-3fba4a49f8"],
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
  centerBox: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  scroll: {
    paddingBottom: 28,
  },
  locCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  locIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  locInfo: {
    flex: 1,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locName: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 13,
    fontWeight: '800',
  },
  tagBadge: {
    backgroundColor: legacyColorValues["palette-legacy-de3794af84"],
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tagBadgeText: {
    color: legacyColorValues["palette-legacy-33217be296"],
    fontSize: 9,
    fontWeight: '800',
  },
  locSub: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 11,
    marginTop: 2,
  },
  deleteBtn: {
    padding: 8,
  },
  addNewTriggerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderWidth: 1.5,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    borderStyle: 'dashed',
    borderRadius: 16,
    paddingVertical: 14,
    gap: 8,
    marginTop: 8,
  },
  addNewTriggerText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 12,
    fontWeight: '800',
  },
  addCard: {
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    marginTop: 10,
  },
  addHeading: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 13,
    fontWeight: '900',
    marginBottom: 10,
  },
  inputLabel: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    marginBottom: 4,
    marginTop: 6,
  },
  input: {
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 12,
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontWeight: '600',
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    outlineStyle: 'none',
    outlineWidth: 0,
  } as any,
  addActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 12,
    fontWeight: '700',
  },
  confirmAddBtn: {
    flex: 2,
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmAddBtnText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 12,
    fontWeight: '800',
  },
});
