import { VenueChoices } from './VenueChoices';
import { FloralCanvas } from '../ui/FloralCanvas';
import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton } from "@/components/ui/VellureControls";
import React,
  { useState,
  useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { X, Sliders, CheckCircle2, Sparkles, MapPin, Calendar, Users, IndianRupee } from 'lucide-react-native';
import { VellureInputField } from '../ui/VellureInputField';

import { CalendarModal } from '../ui/CalendarModal';
import { CelebrationTypePickerModal } from '../ui/CelebrationTypePickerModal';
import { setSelectedLocation } from '../../services/locationStore';
import { colors, typography } from '../../constants/theme';
import { PLANNER_SERVICES, getDefaultServicesForCelebration } from '../../constants/plannerServices';
import { EVENT_TYPE_OPTIONS } from '../../constants/eventTypes';

export interface QuickValidationValues {
  eventType: string;
  city: string;
  guestCount: number;
  totalBudget: number;
  theme: string;
  date: string;
  venueStatus?: 'needed' | 'booked' | 'not-applicable';
  requiredServices: string[];
}

interface QuickValidationSheetProps {
  visible: boolean;
  initialValues: QuickValidationValues;

  onClose: () => void;
  onApply: (updated: QuickValidationValues) => void;
}

const PLANNER_OCCASIONS = ['Wedding', 'Birthday', 'Havan', 'Ramayan Path', 'Anniversary', 'Baby Shower', 'Corporate Event'] as const;
const ALL_SERVICES = PLANNER_SERVICES.map(service => service.name);

export function QuickValidationSheet({
  visible,
  initialValues,

  onClose,
  onApply,
}: QuickValidationSheetProps) {
  const [eventType, setEventType] = useState(initialValues.eventType);
  const [city, setCity] = useState(initialValues.city);
  const [guestCount, setGuestCount] = useState(initialValues.guestCount > 0 ? String(initialValues.guestCount) : '');
  const [budget, setBudget] = useState(initialValues.totalBudget > 0 ? String(initialValues.totalBudget) : '');
  const [theme, setTheme] = useState(initialValues.theme);
  const [date, setDate] = useState(initialValues.date || '');
  const [venueStatus, setVenueStatus] = useState(initialValues.venueStatus);
  const [services, setServices] = useState<string[]>(initialValues.requiredServices || []);

  const [validationError, setValidationError] = useState('');
  const [showTypePicker, setShowTypePicker] = useState(false);

  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    if (visible) {
      setValidationError('');
      setEventType(initialValues.eventType);
      setCity(initialValues.city);
      setGuestCount(initialValues.guestCount > 0 ? String(initialValues.guestCount) : '');
      setBudget(initialValues.totalBudget > 0 ? String(initialValues.totalBudget) : '');
      setTheme(initialValues.theme);
      setDate(initialValues.date || '');
      setVenueStatus(initialValues.venueStatus);
      setServices(initialValues.requiredServices || []);
    }
  }, [visible, initialValues]);

  const toggleService = (srv: string) => {
    if (services.includes(srv)) {
      setServices(services.filter((s) => s !== srv));
    } else {
      setServices([...services, srv]);
    }
  };

  const handleConfirm = () => {
    const guests = Number(guestCount.trim()), amount = Number(budget.replace(/[,\s]/g, ''));
    if (!Number.isSafeInteger(guests) || guests <= 0 || !Number.isSafeInteger(amount) || amount <= 0) {
      setValidationError('Enter a guest count and a budget above zero.');
      return;
    }
    if (!city.trim() || !eventType) { setValidationError('Choose the occasion and city.'); return; }
    const dateInput = date.trim();
    const dayFirst = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(dateInput);
    const iso = dayFirst ? dayFirst[3] + '-' + dayFirst[2].padStart(2,'0') + '-' + dayFirst[1].padStart(2,'0') : dateInput;
    const parsedDate = new Date(iso + 'T12:00:00Z');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || !Number.isFinite(parsedDate.getTime()) || parsedDate.toISOString().slice(0,10) !== iso) {
      setValidationError('Enter an event date as day/month/year, or choose it from the calendar.');
      return;
    }
    if (!venueStatus) { setValidationError('Tell us if you need a venue.'); return; }
    if (!services.length) { setValidationError('Choose at least one service to continue.'); return; }
    setSelectedLocation(city.trim());
    onApply({
      eventType,
      city: city.trim(),
      guestCount: guests,
      totalBudget: amount,
      theme,
      date: iso,
      venueStatus,
      requiredServices: services,
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <FloralCanvas style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Customize your event</Text>
              <Text style={styles.subtitle}>Choose the details yourself.</Text>
            </View>
            <VellureButton onPress={onClose} accessibilityLabel="Close Customize" style={styles.closeBtn}>
              <X size={18} color={legacyColorValues["palette-legacy-9d46466d1d"]} />
            </VellureButton>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            {/* Celebration Type Dropdown with Search */}
            <View style={{ marginBottom: 14 }}>
              <VellureInputField
                label="Celebration Type"
                icon={<Sparkles size={13} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
                value={eventType}
                isReadOnly
                onPress={() => setShowTypePicker(true)}
                placeholder="Select Celebration Type"
              />
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 6 }}>
                <VellureInputField label="Event city" accessibilityLabel="Event city"
                  value={city} onChangeText={setCity} placeholder="e.g. Patiala" autoCapitalize="words" />
              </View>
              <View style={{ flex: 1, marginLeft: 6 }}>
                <VellureInputField label="Event date" accessibilityLabel="Event date"
                  value={date} onChangeText={setDate} placeholder="DD/MM/YYYY"
                  rightAction={<VellureButton variant="text" onPress={() => setShowDatePicker(true)} accessibilityLabel="Open calendar" style={{minWidth:44,minHeight:44}}>
                    <Calendar size={16} color={colors.primary} />
                  </VellureButton>} />
              </View>
            </View>

            {/* Guests & Budget */}
            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 6 }}>
                <VellureInputField
                  label="Guests" accessibilityLabel="Guests"
                  icon={<Users size={13} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
                  value={guestCount}
                  onChangeText={setGuestCount}
                  keyboardType="numeric"
                  placeholder="150"
                />
              </View>

              <View style={{ flex: 1, marginLeft: 6 }}>
                <VellureInputField
                  label="Budget in rupees (₹)"
                  icon={<IndianRupee size={13} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
                  accessibilityLabel="Budget in rupees"
                  value={budget}
                  onChangeText={setBudget}
                  keyboardType="numeric"
                  placeholder="4,00,000"
                />
              </View>
            </View>

            {/* Theme */}
            <VellureInputField
              label="Style or theme (optional)"
              value={theme}
              onChangeText={setTheme}
              placeholder="e.g. Outdoor Floral, Royal Heritage, Modern Chic"
            />

            <View style={{ gap: 6, marginBottom: 14 }}>
              <Text style={styles.inputLabel}>Do you need a venue?</Text>
              <VenueChoices value={venueStatus} onSelect={setVenueStatus} />
            </View>

            <View style={styles.servicesHeaderRow}>
              <View>
                <Text style={styles.inputLabel}>Required Services ({services.length})</Text>
                <Text style={styles.servicesSubLabel}>
                  Select only what you need
                </Text>
              </View>
              <VellureButton
                style={styles.resetServicesBtn}
                onPress={() => setServices(getDefaultServicesForCelebration(eventType))}
                activeOpacity={0.8}
              >
                <Text style={styles.resetServicesBtnText}>Suggest services</Text>
              </VellureButton>
            </View>
            <View style={styles.servicesGrid}>
              {ALL_SERVICES.map((srv) => {
                const isSelected = services.includes(srv);
                return (
                  <VellureButton
                    key={srv}
                    style={[styles.serviceTogglePill, isSelected && styles.serviceTogglePillActive]}
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => toggleService(srv)}
                    activeOpacity={0.75}
                  >
                    <CheckCircle2 size={12} color={isSelected ? legacyColorValues["palette-legacy-f2074b6cef"] : legacyColorValues["palette-legacy-1e0d638989"]} />
                    <Text
                      style={[
                        styles.serviceToggleText,
                        isSelected && styles.serviceToggleTextActive,
                      ]}
                    >
                      {srv}
                    </Text>
                  </VellureButton>
                );
              })}
            </View>

            {validationError ? <Text accessibilityRole="alert" style={{color:colors.error,fontFamily:typography.sans}}>{validationError}</Text> : null}
            <VellureButton style={styles.applyBtn} onPress={handleConfirm} activeOpacity={0.88}>
              <Sparkles size={15} color={legacyColorValues["palette-legacy-f2074b6cef"]} />
              <Text style={styles.applyBtnText}>Review my event</Text>
            </VellureButton>
          </ScrollView>
        </FloralCanvas>
      </View>

      <CelebrationTypePickerModal
        visible={showTypePicker}
        selectedType={eventType}
        options={PLANNER_OCCASIONS}
        onClose={() => setShowTypePicker(false)}
        onSelect={(selected) => {
          setEventType(selected);
          const autoServices = getDefaultServicesForCelebration(selected);
          setServices(autoServices);
          setShowTypePicker(false);
        }}
      />

      <CalendarModal
        visible={showDatePicker}
        onClose={() => setShowDatePicker(false)}
        onDateSelect={(dateString: string) => {
          setDate(dateString);
          setShowDatePicker(false);
        }}
        currentDate={/^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined}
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
    backgroundColor: colors.cream,
    width: '100%', maxWidth: 650, alignSelf: 'center',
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
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: legacyColorValues["palette-legacy-3fba4a49f8"],
  },
  title: {
    color: colors.primary,
    fontSize: 25,
    fontFamily: typography.serif,
    fontWeight: '900',
  },
  subtitle: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 11,
    marginTop: 1,
  },
  closeBtn: {
    minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center',
  },
  scroll: {
    paddingBottom: 24,
  },
  inputLabel: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 8,
    marginBottom: 6,
    marginLeft: 2,
  },
  typeScroll: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 10,
  },
  typeChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  typeChipActive: {
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    borderColor: legacyColorValues["palette-legacy-6f46d9113a"],
  },
  typeChipText: {
    color: legacyColorValues["palette-legacy-35f334d130"],
    fontSize: 11,
    fontWeight: '700',
  },
  typeChipTextActive: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontWeight: '800',
  },
  row: {
    flexDirection: 'row',
  },
  servicesHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  servicesSubLabel: {
    color: legacyColorValues["palette-legacy-33217be296"],
    fontSize: 10,
    fontWeight: '700',
    marginTop: -2,
  },
  resetServicesBtn: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  resetServicesBtnText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 10,
    fontWeight: '700',
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18,
  },
  serviceTogglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  serviceTogglePillActive: {
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    borderColor: legacyColorValues["palette-legacy-6f46d9113a"],
  },
  serviceToggleText: {
    color: legacyColorValues["palette-legacy-35f334d130"],
    fontSize: 11,
    fontWeight: '700',
  },
  serviceToggleTextActive: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontWeight: '800',
  },
  applyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    paddingVertical: 13,
    borderRadius: 14,
    gap: 8,
    marginTop: 6,
  },
  applyBtnText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 13,
    fontWeight: '900',
  },
});

