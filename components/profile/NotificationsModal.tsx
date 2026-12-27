import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton,
  VellureSwitch } from "@/components/ui/VellureControls";
import React,
  { useState,
  useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { X, Bell, Mail, MessageSquare, Sparkles, Tag, Shield } from 'lucide-react-native';
import {
  NotificationPreferences,
  fetchNotificationPreferences,
  saveNotificationPreferences,
} from '../../services/api';
import { colors } from '../../constants/theme';

interface NotificationsModalProps {
  visible: boolean;
  onClose: () => void;
}

export function NotificationsModal({ visible, onClose }: NotificationsModalProps) {
  const [prefs, setPrefs] = useState<NotificationPreferences>({
    vendorResponses: true,
    quoteUpdates: true,
    eventReminders: true,
    planningRecommendations: true,
    partnerOffers: false,
    emailMarketing: false,
    smsMarketing: true,
    pushEnabled: true,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (visible) {
      fetchNotificationPreferences().then((p) => {
        setPrefs(p);
        setIsLoading(false);
      });
    }
  }, [visible]);

  const handleToggle = async (key: keyof NotificationPreferences) => {
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    await saveNotificationPreferences(updated);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Notification Settings</Text>
              <Text style={styles.subtitle}>Manage quotation alerts and updates</Text>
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
              {/* Essential Updates */}
              <Text style={styles.sectionHeading}>Essential Service Notifications</Text>

              <View style={styles.row}>
                <View style={styles.rowInfo}>
                  <Text style={styles.rowTitle}>Vendor Responses</Text>
                  <Text style={styles.rowDesc}>Immediate alerts when a partner replies to your enquiry</Text>
                </View>
                <VellureSwitch
                  value={prefs.vendorResponses}
                  onValueChange={() => handleToggle('vendorResponses')}
                  trackColor={{ false: legacyColorValues["palette-legacy-17c4bbd304"], true: legacyColorValues["palette-legacy-6f46d9113a"] }}
                  thumbColor={legacyColorValues["palette-legacy-f2074b6cef"]}
                />
              </View>

              <View style={styles.row}>
                <View style={styles.rowInfo}>
                  <Text style={styles.rowTitle}>Quotation Updates</Text>
                  <Text style={styles.rowDesc}>Notifies when official quote sheets are ready</Text>
                </View>
                <VellureSwitch
                  value={prefs.quoteUpdates}
                  onValueChange={() => handleToggle('quoteUpdates')}
                  trackColor={{ false: legacyColorValues["palette-legacy-17c4bbd304"], true: legacyColorValues["palette-legacy-6f46d9113a"] }}
                  thumbColor={legacyColorValues["palette-legacy-f2074b6cef"]}
                />
              </View>

              <View style={styles.row}>
                <View style={styles.rowInfo}>
                  <Text style={styles.rowTitle}>Event Milestones & Reminders</Text>
                  <Text style={styles.rowDesc}>Checklist reminders for booking key vendors on time</Text>
                </View>
                <VellureSwitch
                  value={prefs.eventReminders}
                  onValueChange={() => handleToggle('eventReminders')}
                  trackColor={{ false: legacyColorValues["palette-legacy-17c4bbd304"], true: legacyColorValues["palette-legacy-6f46d9113a"] }}
                  thumbColor={legacyColorValues["palette-legacy-f2074b6cef"]}
                />
              </View>

              {/* Marketing & Offers */}
              <Text style={styles.sectionHeading}>Recommendations & Perks</Text>

              <View style={styles.row}>
                <View style={styles.rowInfo}>
                  <Text style={styles.rowTitle}>AI Planning Suggestions</Text>
                  <Text style={styles.rowDesc}>Personalized package breakdowns based on your city</Text>
                </View>
                <VellureSwitch
                  value={prefs.planningRecommendations}
                  onValueChange={() => handleToggle('planningRecommendations')}
                  trackColor={{ false: legacyColorValues["palette-legacy-17c4bbd304"], true: legacyColorValues["palette-legacy-6f46d9113a"] }}
                  thumbColor={legacyColorValues["palette-legacy-f2074b6cef"]}
                />
              </View>

              <View style={styles.row}>
                <View style={styles.rowInfo}>
                  <Text style={styles.rowTitle}>Partner Benefits & Perks</Text>
                  <Text style={styles.rowDesc}>Seasonal upgrades and complimentary partner value-adds</Text>
                </View>
                <VellureSwitch
                  value={prefs.partnerOffers}
                  onValueChange={() => handleToggle('partnerOffers')}
                  trackColor={{ false: legacyColorValues["palette-legacy-17c4bbd304"], true: legacyColorValues["palette-legacy-6f46d9113a"] }}
                  thumbColor={legacyColorValues["palette-legacy-f2074b6cef"]}
                />
              </View>

              {/* Delivery Channels */}
              <Text style={styles.sectionHeading}>Delivery Channels</Text>

              <View style={styles.row}>
                <View style={styles.rowInfo}>
                  <Text style={styles.rowTitle}>Push Notifications</Text>
                  <Text style={styles.rowDesc}>In-app and mobile device banner notifications</Text>
                </View>
                <VellureSwitch
                  value={prefs.pushEnabled}
                  onValueChange={() => handleToggle('pushEnabled')}
                  trackColor={{ false: legacyColorValues["palette-legacy-17c4bbd304"], true: legacyColorValues["palette-legacy-6f46d9113a"] }}
                  thumbColor={legacyColorValues["palette-legacy-f2074b6cef"]}
                />
              </View>

              <View style={styles.row}>
                <View style={styles.rowInfo}>
                  <Text style={styles.rowTitle}>SMS Enquiry Alerts</Text>
                  <Text style={styles.rowDesc}>Critical quotation alerts via verified SMS</Text>
                </View>
                <VellureSwitch
                  value={prefs.smsMarketing}
                  onValueChange={() => handleToggle('smsMarketing')}
                  trackColor={{ false: legacyColorValues["palette-legacy-17c4bbd304"], true: legacyColorValues["palette-legacy-6f46d9113a"] }}
                  thumbColor={legacyColorValues["palette-legacy-f2074b6cef"]}
                />
              </View>

              <View style={[styles.row, { borderBottomWidth: 0 }]}>
                <View style={styles.rowInfo}>
                  <Text style={styles.rowTitle}>Email Digests</Text>
                  <Text style={styles.rowDesc}>Weekly event blueprint status summaries</Text>
                </View>
                <VellureSwitch
                  value={prefs.emailMarketing}
                  onValueChange={() => handleToggle('emailMarketing')}
                  trackColor={{ false: legacyColorValues["palette-legacy-17c4bbd304"], true: legacyColorValues["palette-legacy-6f46d9113a"] }}
                  thumbColor={legacyColorValues["palette-legacy-f2074b6cef"]}
                />
              </View>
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
  sectionHeading: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 14,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: legacyColorValues["palette-legacy-3fba4a49f8"],
  },
  rowInfo: {
    flex: 1,
    paddingRight: 16,
  },
  rowTitle: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 13,
    fontWeight: '800',
  },
  rowDesc: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 11,
    marginTop: 2,
    lineHeight: 15,
  },
});
