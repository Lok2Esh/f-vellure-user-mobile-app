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

} from 'react-native';
import { X, User, Phone, Mail, MapPin, Globe, Check } from 'lucide-react-native';
import { CustomerProfile, saveCustomerProfile } from '../../services/api';
import { colors } from '../../constants/theme';
import { VellureInputField } from '../ui/VellureInputField';

interface EditProfileModalProps {
  visible: boolean;
  profile: CustomerProfile;
  onClose: () => void;
  onProfileUpdated: (updated: CustomerProfile) => void;
}

export function EditProfileModal({
  visible,
  profile,
  onClose,
  onProfileUpdated,
}: EditProfileModalProps) {
  const [fullName, setFullName] = useState(profile.fullName || '');
  const [displayName, setDisplayName] = useState(profile.displayName || '');
  const [phone, setPhone] = useState(profile.phone || '');
  const [email, setEmail] = useState(profile.email || '');
  const [primaryCity, setPrimaryCity] = useState(profile.primaryCity || 'Patiala');
  const [state, setState] = useState(profile.state || 'Punjab');
  const [preferredLanguage, setPreferredLanguage] = useState(profile.preferredLanguage || 'English / Punjabi');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!fullName.trim()) {
      setError('Enter your full name.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address or leave it blank.');
      return;
    }
    if (phone.trim() && (!/^\+?[0-9 ()-]+$/.test(phone.trim()) || !/^\d{10,15}$/.test(phone.replace(/\D/g, '')))) {
      setError('Enter a valid phone number or leave it blank.');
      return;
    }
    setError('');
    setIsSaving(true);
    try {
      const updated = await saveCustomerProfile({
        fullName: fullName.trim(),
        displayName: displayName.trim() || fullName.trim(),
        phone: phone.trim(),
        phoneVerified: phone.trim() === profile.phone ? profile.phoneVerified : false,
        email: email.trim(),
        emailVerified: email.trim() === profile.email ? profile.emailVerified : false,
        primaryCity: primaryCity.trim(),
        state: state.trim(),
        preferredLanguage: preferredLanguage.trim(),
      });
      onProfileUpdated(updated);

      onClose();
    } catch (e) {
      setError('Profile changes could not be saved. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Edit Customer Profile</Text>
            <VellureButton
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close modal"
            >
              <X size={18} color={legacyColorValues["palette-legacy-9d46466d1d"]} />
            </VellureButton>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            <VellureInputField
              label="Full Name"
              accessibilityLabel="Full Name"
              icon={<User size={14} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
              value={fullName}
              onChangeText={setFullName}
              placeholder="e.g. Karan Sharma"
            />

            <VellureInputField
              label="Preferred Display Name"
              accessibilityLabel="Preferred Display Name"
              icon={<User size={14} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="e.g. Karan"
            />

            <VellureInputField
              label="Phone Number"
              accessibilityLabel="Phone Number"
              icon={<Phone size={14} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="+91 98765 43210"
            />

            <VellureInputField
              label="Email Address"
              accessibilityLabel="Email Address"
              icon={<Mail size={14} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="name@example.com"
            />

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <VellureInputField
                  label="Primary City"
              accessibilityLabel="Primary City"
                  icon={<MapPin size={14} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
                  value={primaryCity}
                  onChangeText={setPrimaryCity}
                  placeholder="e.g. Patiala"
                />
              </View>

              <View style={{ flex: 1, marginLeft: 8 }}>
                <VellureInputField
                  label="State"
              accessibilityLabel="State"
                  icon={<MapPin size={14} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
                  value={state}
                  onChangeText={setState}
                  placeholder="e.g. Punjab"
                />
              </View>
            </View>

            <VellureInputField
              label="Preferred Language"
              accessibilityLabel="Preferred Language"
              icon={<Globe size={14} color={legacyColorValues["palette-legacy-84966afa5b"]} />}
              value={preferredLanguage}
              onChangeText={setPreferredLanguage}
              placeholder="English / Hindi / Punjabi"
            />

            {error ? <Text accessibilityRole="alert" style={{ color: colors.error, marginBottom: 8 }}>{error}</Text> : null}
            <VellureButton
              style={styles.saveBtn}
              onPress={handleSave}
              disabled={isSaving}
              activeOpacity={0.88}
              accessibilityRole="button"
              accessibilityLabel="Save profile changes"
            >
              {isSaving ? (
                <ActivityIndicator size="small" color={legacyColorValues["palette-legacy-f2074b6cef"]} />
              ) : (
                <Text style={styles.saveBtnText}>Save Profile</Text>
              )}
            </VellureButton>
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
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: legacyColorValues["palette-legacy-3fba4a49f8"],
  },
  title: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 17,
    fontWeight: '900',
  },
  closeBtn: {
    padding: 4,
  },
  scroll: {
    paddingBottom: 28,
  },
  label: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 5,
    marginTop: 10,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 48,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  input: {
    flex: 1,
    marginLeft: 8,
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 13,
    fontWeight: '600',
    outlineStyle: 'none',
    outlineWidth: 0,
  } as any,
  row: {
    flexDirection: 'row',
  },
  saveBtn: {
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 22,
    shadowColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  saveBtnText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
});

