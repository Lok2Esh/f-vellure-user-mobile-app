import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton } from "@/components/ui/VellureControls";
import React from 'react';
import { View,
  Text,
  StyleSheet,
} from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { colors } from '../../constants/theme';

interface ProfileSectionProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function ProfileSection({ title, subtitle, children }: ProfileSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
      <View style={styles.card}>{children}</View>
    </View>
  );
}

interface ProfileMenuItemProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  badgeValue?: string | number;
  badgeType?: 'default' | 'gold' | 'success';
  onPress: () => void;
  isLast?: boolean;
  destructive?: boolean;
  accessibilityLabel?: string;
}

export function ProfileMenuItem({
  icon,
  title,
  description,
  badgeValue,
  badgeType = 'default',
  onPress,
  isLast = false,
  destructive = false,
  accessibilityLabel,
}: ProfileMenuItemProps) {
  return (
    <VellureButton
      style={[styles.menuItem, !isLast && styles.menuItemBorder]}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
    >
      <View style={[styles.iconWrap, destructive && styles.iconWrapDestructive]}>
        {icon}
      </View>

      <View style={styles.copyCol}>
        <Text style={[styles.itemTitle, destructive && styles.itemTitleDestructive]}>
          {title}
        </Text>
        {description ? <Text style={styles.itemDescription}>{description}</Text> : null}
      </View>

      {badgeValue !== undefined && badgeValue !== null && (
        <View
          style={[
            styles.badgeWrap,
            badgeType === 'gold' && styles.badgeGold,
            badgeType === 'success' && styles.badgeSuccess,
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              badgeType === 'gold' && styles.badgeTextGold,
              badgeType === 'success' && styles.badgeTextSuccess,
            ]}
          >
            {badgeValue}
          </Text>
        </View>
      )}

      <ChevronRight
        size={16}
        color={destructive ? legacyColorValues["palette-legacy-79116b8f08"] : legacyColorValues["palette-legacy-3226779c38"]}
        style={{ marginLeft: 6 }}
      />
    </VellureButton>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 2,
    marginLeft: 4,
  },
  sectionSubtitle: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 22,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    shadowColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 56,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: legacyColorValues["palette-legacy-3fba4a49f8"],
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconWrapDestructive: {
    backgroundColor: legacyColorValues["palette-legacy-4b54505300"],
  },
  copyCol: {
    flex: 1,
  },
  itemTitle: {
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 14,
    fontWeight: '800',
  },
  itemTitleDestructive: {
    color: legacyColorValues["palette-legacy-79116b8f08"],
  },
  itemDescription: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 11,
    lineHeight: 15,
    marginTop: 1,
    fontWeight: '500',
  },
  badgeWrap: {
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginLeft: 6,
  },
  badgeGold: {
    backgroundColor: legacyColorValues["palette-legacy-de3794af84"],
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-4646798648"],
  },
  badgeSuccess: {
    backgroundColor: legacyColorValues["palette-legacy-64033be9a6"],
  },
  badgeText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 10,
    fontWeight: '800',
  },
  badgeTextGold: {
    color: legacyColorValues["palette-legacy-33217be296"],
  },
  badgeTextSuccess: {
    color: legacyColorValues["palette-legacy-7d4ff8ff7b"],
  },
});
