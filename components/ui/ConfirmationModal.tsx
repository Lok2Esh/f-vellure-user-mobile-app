import { legacyColorValues } from '../../design-system/colors.generated';
import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
} from 'react-native';
import {
  AlertTriangle,
  Trash2,
  LogOut,
  HelpCircle,
  Info,
  Sparkles,
} from 'lucide-react-native';
import { VellureButton } from './VellureControls';

export type ConfirmationModalIcon = 'trash' | 'alert' | 'logout' | 'help' | 'info' | 'sparkles';

export type ConfirmationModalProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
  icon?: ConfirmationModalIcon;
  onConfirm: () => void;
  onClose: () => void;
};

export function ConfirmationModal({
  visible,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDestructive = true,
  icon = 'trash',
  onConfirm,
  onClose,
}: ConfirmationModalProps) {
  if (!visible) return null;

  const renderIcon = () => {
    switch (icon) {
      case 'trash':
        return <Trash2 size={24} color={legacyColorValues["palette-legacy-79116b8f08"]} strokeWidth={2.2} />;
      case 'logout':
        return <LogOut size={24} color={legacyColorValues["palette-legacy-6f46d9113a"]} strokeWidth={2.2} />;
      case 'alert':
        return <AlertTriangle size={24} color={legacyColorValues["palette-legacy-4a08e4d0db"]} strokeWidth={2.2} />;
      case 'sparkles':
        return <Sparkles size={24} color={legacyColorValues["palette-legacy-84966afa5b"]} strokeWidth={2.2} />;
      case 'info':
        return <Info size={24} color={legacyColorValues["palette-legacy-1253a36c45"]} strokeWidth={2.2} />;
      default:
        return <HelpCircle size={24} color={legacyColorValues["palette-legacy-6f46d9113a"]} strokeWidth={2.2} />;
    }
  };

  const getIconBgColor = () => {
    switch (icon) {
      case 'trash':
        return legacyColorValues["palette-legacy-dc0ff11999"];
      case 'logout':
        return legacyColorValues["palette-legacy-d2b004cafc"];
      case 'alert':
        return legacyColorValues["palette-legacy-5106142d0d"];
      case 'sparkles':
        return legacyColorValues["palette-legacy-d2b004cafc"];
      case 'info':
        return legacyColorValues["palette-legacy-65355a0beb"];
      default:
        return legacyColorValues["palette-legacy-d2b004cafc"];
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={styles.dialogCard}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Top Icon Badge */}
          <View style={[styles.iconCircle, { backgroundColor: getIconBgColor() }]}>
            {renderIcon()}
          </View>

          {/* Title & Message */}
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          {/* Action Buttons */}
          <View style={styles.buttonRow}>
            <VellureButton
              onPress={onClose}
              style={styles.cancelBtn}
              accessibilityLabel={cancelText}
            >
              <Text style={styles.cancelBtnText}>{cancelText}</Text>
            </VellureButton>

            <VellureButton
              onPress={() => {
                onConfirm();
                onClose();
              }}
              style={[
                styles.confirmBtn,
                isDestructive ? styles.confirmBtnDestructive : styles.confirmBtnPrimary,
              ]}
              accessibilityLabel={confirmText}
            >
              <Text style={styles.confirmBtnText}>{confirmText}</Text>
            </VellureButton>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: legacyColorValues["palette-legacy-a8f7ed0781"],
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    ...Platform.select({
      ios: {
        shadowColor: legacyColorValues["palette-legacy-dc73204e13"],
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.18,
        shadowRadius: 20,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0 12px 36px rgba(42, 18, 30, 0.18)',
      } as any,
    }),
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    color: legacyColorValues["palette-legacy-dc73204e13"],
    fontSize: 17,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: -0.2,
  },
  message: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 22,
    paddingHorizontal: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
  },
  cancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-39ad944c8e"],
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 12.5,
    fontWeight: '800',
  },
  confirmBtn: {
    flex: 1.2,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnDestructive: {
    backgroundColor: legacyColorValues["palette-legacy-79116b8f08"],
    shadowColor: legacyColorValues["palette-legacy-79116b8f08"],
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  confirmBtnPrimary: {
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  confirmBtnText: {
    color: legacyColorValues["palette-legacy-f2074b6cef"],
    fontSize: 12.5,
    fontWeight: '900',
  },
});
