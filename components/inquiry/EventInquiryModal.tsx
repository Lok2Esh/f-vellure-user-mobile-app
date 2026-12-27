import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton } from "@/components/ui/VellureControls";
import React,
  { useEffect,
  useState } from 'react';
import {
  Modal,
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import {
  X,
  Sparkles,
  Calendar,
  Users,
  MapPin,
  IndianRupee,
  Phone,
  Mail,
  User,
  CheckCircle2,
  ShieldCheck,
  Clock,
  ArrowRight,
} from 'lucide-react-native';
import { createEventInquiry, fetchCustomerProfile } from '../../services/api';
import { VellureInputField } from '../ui/VellureInputField';
import { EVENT_TYPE_OPTIONS as EVENT_TYPES } from '../../constants/eventTypes';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export interface EventInquiryModalProps {
  visible: boolean;
  onClose: () => void;
  targetId: string;
  targetName: string;
  targetCategory: string;
  isPackage?: boolean;
  initialCity?: string;
  initialBudget?: number;
  initialGuestCount?: number;
  initialEventType?: string;
  onSuccess?: (inquiryId: string) => void;
}

export function EventInquiryModal({
  visible,
  onClose,
  targetId,
  targetName,
  targetCategory,
  isPackage = false,
  initialCity = '',
  initialBudget,
  initialGuestCount,
  initialEventType = 'Wedding',
  onSuccess,
}: EventInquiryModalProps) {
  const [eventType, setEventType] = useState(initialEventType);
  const [eventDate, setEventDate] = useState('');
  const [guestCount, setGuestCount] = useState(initialGuestCount ? String(initialGuestCount) : '');
  const [city, setCity] = useState(initialCity);
  const [budget, setBudget] = useState(initialBudget ? String(initialBudget) : '');
  const [notes, setNotes] = useState('');
  const [userName, setUserName] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [isReviewing, setIsReviewing] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedInquiryId, setSubmittedInquiryId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!visible) return;
    setEventType(initialEventType);
    setCity(initialCity);
    setBudget(initialBudget ? String(initialBudget) : '');
    setGuestCount(initialGuestCount ? String(initialGuestCount) : '');
    fetchCustomerProfile()
      .then((profile) => {
        setUserName(profile.fullName || '');
        setUserPhone(profile.phone || '');
        setUserEmail(profile.email || '');
        if (!initialCity) setCity(profile.primaryCity || '');
      })
      .catch(() => undefined);
  }, [visible, initialBudget, initialCity, initialEventType, initialGuestCount]);

  const handleClose = () => {
    setSubmittedInquiryId(null);
    setErrorMessage('');
    setIsReviewing(false);
    onClose();
  };

  const handleReview = () => {
    if (!userName.trim() || !userPhone.trim()) {
      setErrorMessage('Please enter your full name and contact phone number.');
      return;
    }
    if (!city.trim()) {
      setErrorMessage('Please enter the event city.');
      return;
    }
    setErrorMessage('');
    setIsReviewing(true);
  };

  const handleSubmit = async () => {
    if (!userName.trim()) {
      setErrorMessage('Please enter your full name');
      return;
    }
    if (!userPhone.trim()) {
      setErrorMessage('Please enter your contact phone number');
      return;
    }

    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const created = await createEventInquiry({
        targetId,
        targetName,
        targetCategory,
        isPackage,
        eventType,
        eventDate,
        guestCount: parseInt(guestCount, 10) || 0,
        city,
        estimatedBudget: parseInt(budget, 10) || 0,
        specialNotes: notes,
        userName,
        userPhone,
        userEmail,
      });

      setSubmittedInquiryId(created.id);
      if (onSuccess) {
        onSuccess(created.id);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to submit inquiry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheetContainer}>
          {/* Top Bar */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.badge}>
                <Sparkles size={11} color={legacyColorValues["palette-legacy-ab070ae310"]} />
                <Text style={styles.badgeText}>
                  {isPackage ? 'Curated Package Inquiry' : 'Direct Vendor Consultation'}
                </Text>
              </View>
              <Text style={styles.targetName} numberOfLines={1}>
                {targetName}
              </Text>
              <Text style={styles.targetCategory}>{targetCategory} • Availability enquiry</Text>
            </View>
            <VellureButton
              onPress={handleClose}
              style={styles.closeBtn}
              activeOpacity={0.7}
            >
              <X size={18} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
            </VellureButton>
          </View>

          {submittedInquiryId ? (
            /* Success Confirmation Screen */
            <View style={styles.successContainer}>
              <View style={styles.successIconWrapper}>
                <CheckCircle2 size={54} color={legacyColorValues["palette-legacy-7d4ff8ff7b"]} strokeWidth={2.2} />
              </View>
              <Text style={styles.successTitle}>Inquiry Sent Successfully!</Text>
              <Text style={styles.successSubtitle}>
                Your request has been forwarded to{' '}
                <Text style={styles.successHighlight}>{targetName}</Text>.
              </Text>

              <View style={styles.referenceCard}>
                <View style={styles.refRow}>
                  <Text style={styles.refLabel}>Reference Code</Text>
                  <Text style={styles.refCode}>{submittedInquiryId}</Text>
                </View>
                <View style={styles.refDivider} />
                <View style={styles.refRow}>
                  <Text style={styles.refLabel}>Event</Text>
                  <Text style={styles.refVal}>{eventType} ({guestCount} Guests)</Text>
                </View>
                <View style={styles.refRow}>
                  <Text style={styles.refLabel}>Target Date</Text>
                  <Text style={styles.refVal}>{eventDate || 'Flexible'}</Text>
                </View>
                <View style={styles.refRow}>
                  <Text style={styles.refLabel}>Status</Text>
                  <View style={styles.statusPill}>
                    <Clock size={10} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
                    <Text style={styles.statusText}>Under Review</Text>
                  </View>
                </View>
              </View>

              <View style={styles.guaranteeBox}>
                <ShieldCheck size={16} color={legacyColorValues["palette-legacy-6f46d9113a"]} />
                <Text style={styles.guaranteeText}>
                  Your enquiry is saved in My Plans. Response timing and final pricing depend on the partner.
                </Text>
              </View>

              <VellureButton
                style={styles.primaryBtn}
                onPress={handleClose}
                activeOpacity={0.88}
              >
                <Text style={styles.primaryBtnText}>Done & View My Inquiries</Text>
                <ArrowRight size={16} color={legacyColorValues["palette-legacy-f2074b6cef"]} />
              </VellureButton>
            </View>
          ) : (
            /* Inquiry Form */
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollForm}
              keyboardShouldPersistTaps="handled"
            >
              {/* Event Type Selector */}
              <Text style={styles.fieldLabel}>Event Type</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsContainer}
              >
                {EVENT_TYPES.map((type) => {
                  const isSelected = eventType === type;
                  return (
                    <VellureButton
                      key={type}
                      onPress={() => setEventType(type)}
                      style={[styles.chip, isSelected && styles.chipActive]}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                        {type}
                      </Text>
                    </VellureButton>
                  );
                })}
              </ScrollView>

              {/* Event Date & Guest Count Row */}
              <View style={styles.rowInputs}>
                <View style={styles.halfInput}>
                  <VellureInputField
                    label="Event Date"
                    icon={<Calendar size={14} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
                    value={eventDate}
                    onChangeText={setEventDate}
                    placeholder="YYYY-MM-DD"
                  />
                </View>

                <View style={styles.halfInput}>
                  <VellureInputField
                    label="Expected Guests"
                    icon={<Users size={14} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
                    value={guestCount}
                    onChangeText={setGuestCount}
                    placeholder="e.g. 300"
                    keyboardType="numeric"
                  />
                </View>
              </View>

              {/* City & Budget Row */}
              <View style={styles.rowInputs}>
                <View style={styles.halfInput}>
                  <VellureInputField
                    label="Event City"
                    icon={<MapPin size={14} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
                    value={city}
                    onChangeText={setCity}
                    placeholder="e.g. Patiala"
                  />
                </View>

                <View style={styles.halfInput}>
                  <VellureInputField
                    label="Approx. Budget (₹)"
                    icon={<IndianRupee size={14} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
                    value={budget}
                    onChangeText={setBudget}
                    placeholder="e.g. 500000"
                    keyboardType="numeric"
                  />
                </View>
              </View>

              {/* Special Requirements / Notes */}
              <VellureInputField
                label="Special Requirements & Preferences"
                value={notes}
                onChangeText={setNotes}
                placeholder="Share your theme, timing, catering preferences, or any specific customizations..."
                multiline
                numberOfLines={3}
              />

              {/* Contact Information */}
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Your Contact Details</Text>
                <Text style={styles.sectionSubtitle}>For quotation & consultation coordination</Text>
              </View>

              <VellureInputField
                label="Full Name *"
                icon={<User size={14} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
                value={userName}
                onChangeText={setUserName}
                placeholder="Full Name *"
              />

              <VellureInputField
                label="Phone Number (WhatsApp) *"
                icon={<Phone size={14} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
                value={userPhone}
                onChangeText={setUserPhone}
                placeholder="Phone Number *"
                keyboardType="phone-pad"
              />

              <VellureInputField
                label="Email Address"
                icon={<Mail size={14} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
                value={userEmail}
                onChangeText={setUserEmail}
                placeholder="Email Address"
                keyboardType="email-address"
                autoCapitalize="none"
              />

              {isReviewing && (
                <View style={styles.reviewPanel}>
                  <View style={styles.reviewHeader}>
                    <View>
                      <Text style={styles.reviewTitle}>Review your enquiry</Text>
                      <Text style={styles.reviewSubtitle}>Confirm these details before sending.</Text>
                    </View>
                    <VellureButton onPress={() => setIsReviewing(false)} style={styles.editButton}>
                      <Text style={styles.editText}>Edit</Text>
                    </VellureButton>
                  </View>
                  <Text style={styles.reviewLine}>{eventType} · {eventDate || 'Flexible date'}</Text>
                  <Text style={styles.reviewLine}>{city} · {guestCount || 'Guest count not shared'} guests</Text>
                  <Text style={styles.reviewLine}>
                    {budget ? `Budget ₹${Number(budget).toLocaleString('en-IN')}` : 'Budget not shared'}
                  </Text>
                  <Text style={styles.reviewLine}>Contact: {userName} · {userPhone}</Text>
                </View>
              )}

              {/* Trust Banner */}
              <View style={styles.trustBanner}>
                <ShieldCheck size={18} color={legacyColorValues["palette-legacy-7d4ff8ff7b"]} />
                <Text style={styles.trustBannerText}>
                  Zero commitment. Get official quote & check calendar availability directly.
                </Text>
              </View>

              {errorMessage ? (
                <Text style={styles.errorText}>{errorMessage}</Text>
              ) : null}

              {/* Submit CTA */}
              <VellureButton
                style={styles.primaryBtn}
                onPress={isReviewing ? handleSubmit : handleReview}
                disabled={isSubmitting}
                activeOpacity={0.88}
              >
                {isSubmitting ? (
                  <ActivityIndicator color={legacyColorValues["palette-legacy-f2074b6cef"]} size="small" />
                ) : (
                  <>
                    <Text style={styles.primaryBtnText}>
                      {isReviewing ? 'Send Enquiry' : 'Review Enquiry'}
                    </Text>
                    <ArrowRight size={17} color={legacyColorValues["palette-legacy-f2074b6cef"]} />
                  </>
                )}
              </VellureButton>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: legacyColorValues["palette-legacy-5e609f9314"],
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: legacyColorValues["palette-legacy-76b13c0c49"],
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    maxHeight: '90%',
    paddingTop: 20,
    paddingBottom: 28,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: legacyColorValues["palette-legacy-46b239e6b5"],
  },
  headerLeft: {
    flex: 1,
    paddingRight: 10,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-de3794af84"],
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 6,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-4646798648"],
    gap: 4,
  },
  badgeText: {
    color: legacyColorValues["palette-legacy-33217be296"],
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  targetName: {
    color: legacyColorValues["palette-legacy-08031076f1"],
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 2,
  },
  targetCategory: {
    color: legacyColorValues["palette-legacy-56ea2b2056"],
    fontSize: 12,
    fontWeight: '600',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: legacyColorValues["palette-legacy-73b06482df"],
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollForm: {
    paddingTop: 16,
    paddingBottom: 20,
  },
  fieldLabel: {
    color: legacyColorValues["palette-legacy-c8aa971f4d"],
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 8,
  },
  chipsContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 14,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: legacyColorValues["palette-legacy-ae5389cf4d"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-869f7ee3aa"],
  },
  chipActive: {
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    borderColor: legacyColorValues["palette-legacy-6f46d9113a"],
  },
  chipText: {
    color: legacyColorValues["palette-legacy-4106c8f9ad"],
    fontSize: 12,
    fontWeight: '700',
  },
  chipTextActive: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontWeight: '800',
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  halfInput: {
    flex: 1,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-50e0693071"],
    borderRadius: 16,
    paddingHorizontal: 12,
    height: 48,
    gap: 8,
  },
  textInput: {
    flex: 1,
    color: legacyColorValues["palette-legacy-08031076f1"],
    fontSize: 14,
    fontWeight: '600',
    outlineStyle: 'none',
    outlineWidth: 0,
  } as any,
  textArea: {
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-50e0693071"],
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: legacyColorValues["palette-legacy-08031076f1"],
    fontSize: 13,
    fontWeight: '600',
    textAlignVertical: 'top',
    minHeight: 80,
    marginBottom: 16,
    outlineStyle: 'none',
    outlineWidth: 0,
  } as any,
  sectionHeader: {
    marginTop: 6,
    marginBottom: 12,
  },
  sectionTitle: {
    color: legacyColorValues["palette-legacy-08031076f1"],
    fontSize: 15,
    fontWeight: '900',
  },
  sectionSubtitle: {
    color: legacyColorValues["palette-legacy-1e0d638989"],
    fontSize: 11,
    fontWeight: '500',
  },
  trustBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-1167f3d732"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-92cef0afb6"],
    borderRadius: 14,
    padding: 12,
    marginTop: 14,
    marginBottom: 16,
    gap: 10,
  },
  trustBannerText: {
    flex: 1,
    color: legacyColorValues["palette-legacy-e21c21ccc2"],
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '700',
  },
  errorText: {
    color: legacyColorValues["palette-legacy-3871da3420"],
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 10,
    textAlign: 'center',
  },
  reviewPanel: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-fd75acc1e7"],
    backgroundColor: legacyColorValues["palette-legacy-82bb821e9f"],
    padding: 14,
    marginBottom: 14,
    gap: 6,
  },
  reviewHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 5 },
  reviewTitle: { color: legacyColorValues["palette-legacy-9d46466d1d"], fontSize: 14, fontWeight: '900' },
  reviewSubtitle: { color: legacyColorValues["palette-legacy-7e7274b35a"], fontSize: 10, marginTop: 2 },
  reviewLine: { color: legacyColorValues["palette-legacy-e1ff7adf18"], fontSize: 11, fontWeight: '700', lineHeight: 17 },
  editButton: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, backgroundColor: legacyColorValues["palette-legacy-1ee5cd72f7"] },
  editText: { color: legacyColorValues["palette-legacy-6f46d9113a"], fontSize: 10, fontWeight: '900' },
  primaryBtn: {
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    borderRadius: 18,
    gap: 8,
    shadowColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  primaryBtnText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  successContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  successIconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: legacyColorValues["palette-legacy-64033be9a6"],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  successTitle: {
    color: legacyColorValues["palette-legacy-08031076f1"],
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 6,
    textAlign: 'center',
  },
  successSubtitle: {
    color: legacyColorValues["palette-legacy-bbf2cbd5f0"],
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
    paddingHorizontal: 16,
  },
  successHighlight: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontWeight: '800',
  },
  referenceCard: {
    width: '100%',
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-1024a3df0b"],
    marginBottom: 16,
    gap: 8,
  },
  refRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  refLabel: {
    color: legacyColorValues["palette-legacy-1e0d638989"],
    fontSize: 12,
    fontWeight: '700',
  },
  refCode: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  refVal: {
    color: legacyColorValues["palette-legacy-08031076f1"],
    fontSize: 13,
    fontWeight: '800',
  },
  refDivider: {
    height: 1,
    backgroundColor: legacyColorValues["palette-legacy-fb48383592"],
    marginVertical: 4,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-de3794af84"],
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 4,
  },
  statusText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 11,
    fontWeight: '800',
  },
  guaranteeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-c4c6c8eee5"],
    borderRadius: 14,
    padding: 12,
    gap: 8,
    marginBottom: 20,
  },
  guaranteeText: {
    flex: 1,
    color: legacyColorValues["palette-legacy-1d2b03ddab"],
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '700',
  },
});
