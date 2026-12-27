import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton } from "@/components/ui/VellureControls";
import React,
  { useState } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {
  X,
  Headphones,
  Phone,
  MessageSquare,
  Sparkles,
  CalendarCheck,
  Building2,
  Clock,
  ShieldCheck,
  Send,
} from 'lucide-react-native';
import { colors } from '../../constants/theme';
import { VellureInputField } from '../ui/VellureInputField';

interface ConciergeModalProps {
  visible: boolean;
  onClose: () => void;
}

export function ConciergeModal({ visible, onClose }: ConciergeModalProps) {
  const [requestType, setRequestType] = useState('Vendor Discovery');
  const [notes, setNotes] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitCallback = () => {
    if (!notes.trim()) {
      Alert.alert('Details Needed', 'Please describe what you would like concierge assistance with.');
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      Alert.alert(
        'Concierge Request Logged',
        'Thank you! A Vellure Senior Event Advisor will connect with you during advisory hours (9:00 AM – 9:00 PM IST).'
      );
      setNotes('');
      onClose();
    }, 800);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <View style={styles.iconWrap}>
                <Headphones size={18} color={legacyColorValues["palette-legacy-84966afa5b"]} />
              </View>
              <View>
                <Text style={styles.title}>Vellure Event Concierge</Text>
                <Text style={styles.subtitle}>Bespoke advice & vendor coordination</Text>
              </View>
            </View>
            <VellureButton onPress={onClose} style={styles.closeBtn}>
              <X size={18} color={legacyColorValues["palette-legacy-9d46466d1d"]} />
            </VellureButton>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            {/* Advisory Hours & Scope Card */}
            <View style={styles.scopeCard}>
              <Text style={styles.scopeHeading}>What our advisors can assist you with:</Text>
              <View style={styles.scopeList}>
                <View style={styles.scopeItem}>
                  <Building2 size={13} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
                  <Text style={styles.scopeText}>Palace & banquet date availability checks</Text>
                </View>
                <View style={styles.scopeItem}>
                  <Sparkles size={13} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
                  <Text style={styles.scopeText}>Multi-day itinerary coordination (Mehendi to Reception)</Text>
                </View>
                <View style={styles.scopeItem}>
                  <CalendarCheck size={13} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
                  <Text style={styles.scopeText}>Package customisation & quote comparison</Text>
                </View>
                <View style={styles.scopeItem}>
                  <ShieldCheck size={13} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
                  <Text style={styles.scopeText}>Special guest hospitality & dietary requirements</Text>
                </View>
              </View>

              <View style={styles.hoursBox}>
                <Clock size={12} color={legacyColorValues["palette-legacy-33217be296"]} />
                <Text style={styles.hoursText}>
                  Advisory Hours: 9:00 AM – 9:00 PM IST (Mon – Sun)
                </Text>
              </View>
            </View>

            {/* Direct Helpline Action */}
            <VellureButton
              style={styles.callBtn}
              onPress={() => Alert.alert('Helpline Call', 'Connecting to Vellure Advisory Desk at +91 1800 200 4500 (Toll Free)')}
              activeOpacity={0.85}
            >
              <Phone size={16} color={legacyColorValues["palette-legacy-f2074b6cef"]} />
              <Text style={styles.callBtnText}>Call Concierge Desk: 1800 200 4500</Text>
            </VellureButton>

            {/* Request Advisor Consultation Form */}
            <View style={styles.formCard}>
              <Text style={styles.formHeading}>Request a Callback / Consultation</Text>

              <Text style={styles.inputLabel}>Assistance Area</Text>
              <View style={styles.typePillsRow}>
                {['Vendor Discovery', 'Multi-Day Itinerary', 'Quote Review'].map((t) => (
                  <VellureButton
                    key={t}
                    style={[styles.typePill, requestType === t && styles.typePillActive]}
                    onPress={() => setRequestType(t)}
                  >
                    <Text style={[styles.typePillText, requestType === t && styles.typePillTextActive]}>
                      {t}
                    </Text>
                  </VellureButton>
                ))}
              </View>

              <VellureInputField
                label="Contact Phone (Optional if profile linked)"
                value={contactPhone}
                onChangeText={setContactPhone}
                keyboardType="phone-pad"
                placeholder="+91 98765 43210"
              />

              <VellureInputField
                label="Event Details & Specific Questions"
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={3}
                placeholder="e.g. Planning a 3-day royal wedding in Patiala in November with 300 guests. Need verified recommendations for live musicians and drone cinema."
              />

              <VellureButton
                style={styles.submitBtn}
                onPress={handleSubmitCallback}
                disabled={isSubmitting}
                activeOpacity={0.88}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color={legacyColorValues["palette-legacy-f2074b6cef"]} />
                ) : (
                  <>
                    <Send size={14} color={legacyColorValues["palette-legacy-f2074b6cef"]} />
                    <Text style={styles.submitBtnText}>Submit Consultation Request</Text>
                  </>
                )}
              </VellureButton>
            </View>
          </ScrollView>
        </View>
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
    marginBottom: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: legacyColorValues["palette-legacy-3fba4a49f8"],
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: legacyColorValues["palette-legacy-dc73204e13"],
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 16,
    fontWeight: '900',
  },
  subtitle: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 11,
    fontWeight: '500',
  },
  closeBtn: {
    padding: 4,
  },
  scroll: {
    paddingBottom: 28,
  },
  scopeCard: {
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    marginBottom: 14,
  },
  scopeHeading: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 8,
  },
  scopeList: {
    gap: 6,
  },
  scopeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  scopeText: {
    color: legacyColorValues["palette-legacy-35f334d130"],
    fontSize: 11,
    fontWeight: '600',
  },
  hoursBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-de3794af84"],
    padding: 8,
    borderRadius: 10,
    gap: 6,
    marginTop: 10,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-4646798648"],
  },
  hoursText: {
    color: legacyColorValues["palette-legacy-33217be296"],
    fontSize: 10,
    fontWeight: '800',
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: legacyColorValues["palette-legacy-250529f8a9"],
    paddingVertical: 12,
    borderRadius: 14,
    gap: 8,
    marginBottom: 16,
  },
  callBtnText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 13,
    fontWeight: '800',
  },
  formCard: {
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  formHeading: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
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
    marginTop: 8,
  },
  typePillsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  typePill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  typePillActive: {
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    borderColor: legacyColorValues["palette-legacy-6f46d9113a"],
  },
  typePillText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 10,
    fontWeight: '700',
  },
  typePillTextActive: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontWeight: '800',
  },
  input: {
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 12,
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    outlineStyle: 'none',
    outlineWidth: 0,
  } as any,
  notesInput: {
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderRadius: 12,
    padding: 12,
    fontSize: 12,
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    minHeight: 64,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    outlineStyle: 'none',
    outlineWidth: 0,
  } as any,
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    paddingVertical: 13,
    borderRadius: 14,
    gap: 6,
    marginTop: 14,
  },
  submitBtnText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 12,
    fontWeight: '800',
  },
});
