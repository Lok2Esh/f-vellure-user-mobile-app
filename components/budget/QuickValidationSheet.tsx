import { VenueChoices } from './VenueChoices';
import { FloralCanvas } from '../ui/FloralCanvas';
import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton } from "@/components/ui/VellureControls";
import React,
  { useState,
  useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { X, Sliders, CheckCircle2, Sparkles, MapPin, Calendar, Users, IndianRupee } from 'lucide-react-native';
import { VellureInputField } from '../ui/VellureInputField';

import { VellureDateField } from '../ui/VellureDateField';
import { VellureCityField } from '../ui/VellureCityField';
import { VellureCelebrationField } from '../ui/VellureCelebrationField';
import { setSelectedLocation } from '../../services/locationStore';
import { colors, typography } from '../../constants/theme';
import { useCatalogue } from '../../services/catalogue';
import { plannerCategoryId } from '../../services/customerPlanner';
import { PlannerServiceChoices } from './PlannerServiceChoices';
import { VellureThemeField } from '../ui/VellureThemeField';

export interface QuickValidationValues {
  eventType: string;
  categoryId?: string;
  styleId?: string;
  city: string;
  guestCount: number;
  totalBudget: number;
  theme: string;
  date: string;
  venueStatus?: 'needed' | 'booked' | 'not-applicable';
  requiredServices: string[];
  requiredServiceKeys?: string[];
}

interface QuickValidationSheetProps {
  visible: boolean;
  initialValues: QuickValidationValues;
  suggestInitialServices?: boolean;

  onClose: () => void;
  onApply: (updated: QuickValidationValues) => void;
}

const withVenue = (services: string[], venue?: QuickValidationValues['venueStatus']) => venue === 'needed' ? [...new Set([...services, 'Venue'])] : services.filter(service => service !== 'Venue');

export function QuickValidationSheet({
  visible,
  initialValues,
  suggestInitialServices = false,
  onClose,
  onApply,
}: QuickValidationSheetProps) {
  const [eventType, setEventType] = useState(initialValues.eventType);
  const [categoryId,setCategoryId] = useState(initialValues.categoryId || plannerCategoryId(initialValues.eventType));
  const [styleId,setStyleId] = useState(initialValues.styleId);
  const [city, setCity] = useState(initialValues.city);
  const [cityState,setCityState] = useState('');
  const [guestCount, setGuestCount] = useState(initialValues.guestCount > 0 ? String(initialValues.guestCount) : '');
  const [budget, setBudget] = useState(initialValues.totalBudget > 0 ? String(initialValues.totalBudget) : '');
  const [theme, setTheme] = useState(initialValues.theme);
  const [date, setDate] = useState(initialValues.date || '');
  const [venueStatus, setVenueStatus] = useState(initialValues.venueStatus);
  const [services, setServices] = useState<string[]>(initialValues.requiredServices || []);

  const [validationError, setValidationError] = useState('');
  const catalogue = useCatalogue('services', visible);
  const starterPending = useRef(false);
  const suggestions = (id?: string) => catalogue.items.filter(item => item.key !== 'venue' && item.recommendedFor.includes(id||'')).map(item => item.name);

  const { width: windowWidth } = useWindowDimensions();
  const narrow = windowWidth < 420;

  useEffect(() => {
    if (visible) {
      setValidationError('');
      setEventType(initialValues.eventType);
      setCategoryId(initialValues.categoryId || plannerCategoryId(initialValues.eventType));setStyleId(initialValues.styleId);
      setCity(initialValues.city);
      setCityState('');
      setGuestCount(initialValues.guestCount > 0 ? String(initialValues.guestCount) : '');
      setBudget(initialValues.totalBudget > 0 ? String(initialValues.totalBudget) : '');
      setTheme(initialValues.theme);
      setDate(initialValues.date || '');
      setVenueStatus(initialValues.venueStatus);
      const initialServices = initialValues.requiredServices || [];
      starterPending.current = !initialServices.length && suggestInitialServices;
      setServices(withVenue(initialServices, initialValues.venueStatus));
    }
  // Draft fields initialize on modal open; parent renders must not reset edits.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  useEffect(() => { if (visible && catalogue.items.length && starterPending.current) { starterPending.current = false; setServices(withVenue(suggestions(categoryId),venueStatus)); } }, [visible, catalogue.items, categoryId, venueStatus]);

  const toggleService = (srv: string) => {
    starterPending.current = false;
    if (srv === 'Venue') {
      if (services.includes(srv)) { setVenueStatus(undefined); setServices(current => current.filter(s => s !== srv)); }
      else { setVenueStatus('needed'); setServices(current => [...new Set([...current,srv])]); }
      return;
    }
    setServices(current => current.includes(srv) ? current.filter(s => s !== srv) : [...current,srv]);
  };
  const chooseVenue = (next: NonNullable<QuickValidationValues['venueStatus']>) => {
    setVenueStatus(next);
    setServices(current => withVenue(current,next));
  };

  const handleConfirm = () => {
    const guests = Number(guestCount.trim()), amount = Number(budget.replace(/[,\s]/g, ''));
    if (!/^\d+$/.test(guestCount.trim()) || !/^\d+$/.test(budget.replace(/[,\s]/g, '')) || !Number.isSafeInteger(guests) || guests <= 0 || !Number.isSafeInteger(amount) || amount <= 0) {
      setValidationError('Enter a guest count and a budget above zero.');
      return;
    }
    if (!city.trim() || !eventType || !categoryId) { setValidationError('Choose the occasion and city.'); return; }
    const dateInput = date.trim();
    const dayFirst = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(dateInput);
    const iso = dayFirst ? dayFirst[3] + '-' + dayFirst[2].padStart(2,'0') + '-' + dayFirst[1].padStart(2,'0') : dateInput;
    const parsedDate = new Date(iso + 'T12:00:00Z');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || !Number.isFinite(parsedDate.getTime()) || parsedDate.toISOString().slice(0,10) !== iso) {
      setValidationError('Choose a valid event date from the calendar.');
      return;
    }
    if (!venueStatus) { setValidationError('Tell us if you need a venue.'); return; }
    if (catalogue.loading || catalogue.error || !catalogue.items.length) { setValidationError('Load the available services before continuing.'); return; }
    if (services.some(name => !catalogue.items.some(item=>item.name===name))) { setValidationError('Some saved services are no longer available. Choose supported services.'); return; }
    if (services.length > 10) { setValidationError('Choose up to 10 required services for one plan.'); return; }
    if (!services.length) { setValidationError('Choose at least one service to continue.'); return; }
    setSelectedLocation({city:city.trim(),state:cityState||undefined});
    onApply({
      eventType, categoryId, styleId,
      city: city.trim(),
      guestCount: guests,
      totalBudget: amount,
      theme,
      date: iso,
      venueStatus,
      requiredServices: services, requiredServiceKeys: catalogue.items.filter(item=>services.includes(item.name)).map(item=>item.key),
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
            <VellureCelebrationField value={eventType} onChange={(selected,id) => {
              if (id !== categoryId) { setEventType(selected);setCategoryId(id);setTheme('');setStyleId(undefined);starterPending.current = !catalogue.items.length;setServices(withVenue(suggestions(id),venueStatus)); } else setEventType(selected);
            }} />
            <View style={[styles.row, narrow && styles.stackedRow]}>
              <View style={styles.fieldColumn}>
                <VellureCityField label="Event city" value={city} onChange={(city,state)=>{setCity(city);setCityState(state);}} />
              </View>
              <View style={styles.fieldColumn}>
                <VellureDateField label="Event date" value={date} onChange={setDate} />
              </View>
            </View>

            {/* Guests & Budget */}
            <View style={styles.row}>
              <View style={styles.fieldColumn}>
                <VellureInputField
                  label="Guests" accessibilityLabel="Guests"
                  icon={<Users size={13} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
                  value={guestCount}
                  onChangeText={setGuestCount}
                  keyboardType="numeric"
                  placeholder="e.g. 150"
                />
              </View>

              <View style={styles.fieldColumn}>
                <VellureInputField
                  label="Budget in rupees (₹)"
                  icon={<IndianRupee size={13} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
                  accessibilityLabel="Budget in rupees"
                  value={budget}
                  onChangeText={setBudget}
                  keyboardType="numeric"
                  placeholder="e.g. ₹4,00,000"
                />
              </View>
            </View>

            {/* Theme */}
            <VellureThemeField value={theme} categoryId={categoryId} onChange={(name,id)=>{setTheme(name);setStyleId(id);}} />

            <View style={{ gap: 6, marginBottom: 14 }}>
              <Text style={styles.inputLabel}>Do you need a venue?</Text>
              <VenueChoices value={venueStatus} onSelect={chooseVenue} variant="form" />
            </View>

            <PlannerServiceChoices selected={services} onToggle={toggleService} options={catalogue.items} loading={catalogue.loading} error={catalogue.error} retry={catalogue.retry}
              onSuggest={() => { starterPending.current=false;setServices(withVenue(suggestions(categoryId), venueStatus)); }} />

            {validationError ? <Text accessibilityRole="alert" style={{color:colors.error,fontFamily:typography.sans}}>{validationError}</Text> : null}
            <VellureButton style={styles.applyBtn} onPress={handleConfirm} activeOpacity={0.88}>
              <Sparkles size={15} color={legacyColorValues["palette-legacy-f2074b6cef"]} />
              <Text style={styles.applyBtnText}>Review my event</Text>
            </VellureButton>
          </ScrollView>
        </FloralCanvas>
      </View>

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
  row: { flexDirection: 'row', gap: 12, minWidth: 0 },
  stackedRow: { flexDirection: 'column', gap: 0 },
  fieldColumn: { flex: 1, minWidth: 0 },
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

