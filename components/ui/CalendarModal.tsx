import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton } from "@/components/ui/VellureControls";
import React from 'react';
import { View,
  Text,
  Modal,
  StyleSheet,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { colors } from '../../constants/theme';

interface CalendarModalProps {
  visible: boolean;
  currentDate?: string;
  onClose: () => void;
  onClear?: () => void;
  onDateSelect: (dateString: string, formattedDate: string) => void;
}

export function CalendarModal({
  visible,
  currentDate,
  onClose,
  onClear,
  onDateSelect,
}: CalendarModalProps) {
  const safeDate = currentDate || new Date().toISOString().split('T')[0];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>Select Event Date</Text>
          <Calendar
            testID="vellure-calendar"
            current={safeDate}
            minDate={new Date().toISOString().split('T')[0]}
            onDayPress={(day: any) => {
              if (!day?.timestamp) return;
              const d = new Date(day.timestamp);
              const formattedDate = d.toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              });
              onDateSelect(day.dateString, formattedDate);
            }}
            theme={{
              backgroundColor: legacyColorValues["palette-legacy-76b13c0c49"],
              calendarBackground: legacyColorValues["palette-legacy-76b13c0c49"],
              textSectionTitleColor: legacyColorValues["palette-legacy-050ef4bcd8"],
              selectedDayBackgroundColor: colors?.wine || legacyColorValues["palette-legacy-525a5710ca"],
              selectedDayTextColor: legacyColorValues["palette-legacy-f2074b6cef"],
              todayTextColor: colors?.gold || legacyColorValues["palette-legacy-84966afa5b"],
              dayTextColor: colors?.textPrimary || legacyColorValues["palette-legacy-9d46466d1d"],
              textDisabledColor: legacyColorValues["palette-legacy-6bb3c7e318"],
              arrowColor: colors?.primary || legacyColorValues["palette-legacy-6f46d9113a"],
              monthTextColor: colors?.primary || legacyColorValues["palette-legacy-6f46d9113a"],
              indicatorColor: colors?.primary || legacyColorValues["palette-legacy-6f46d9113a"],
              textDayFontWeight: '600',
              textMonthFontWeight: '800',
              textDayHeaderFontWeight: '700',
              textDayFontSize: 14,
              textMonthFontSize: 17,
              textDayHeaderFontSize: 11,
            }}
            markedDates={currentDate ? {
              [safeDate]: {
                selected: true,
                selectedColor: colors?.wine || legacyColorValues["palette-legacy-525a5710ca"],
                selectedTextColor: legacyColorValues["palette-legacy-f2074b6cef"],
              },
            } : {}}
            style={styles.calendarStyle}
          />

          {onClear && currentDate ? <VellureButton style={styles.cancelBtn} onPress={onClear} accessibilityLabel="Clear date"><Text style={styles.cancelBtnText}>Clear date</Text></VellureButton> : null}
          <VellureButton
            style={styles.cancelBtn}
            onPress={onClose}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Cancel date selection"
          >
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </VellureButton>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: legacyColorValues["palette-legacy-a8f7ed0781"],
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: legacyColorValues["palette-legacy-76b13c0c49"],
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    shadowColor: legacyColorValues["palette-legacy-7b2817bf9b"],
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 10,
  },
  modalTitle: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 16,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: -0.2,
  },
  calendarStyle: {
    borderRadius: 16,
    paddingBottom: 8,
    backgroundColor: legacyColorValues["palette-legacy-76b13c0c49"],
  },
  cancelBtn: {
    marginTop: 10,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: legacyColorValues["palette-legacy-de3794af84"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-4646798648"],
    alignItems: 'center',
  },
  cancelBtnText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 13,
    fontWeight: '800',
  },
});
