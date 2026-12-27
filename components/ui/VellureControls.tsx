import { legacyColorValues } from '../../design-system/colors.generated';
import React, { forwardRef } from 'react';
import {
  Platform,
  StyleProp,
  StyleSheet,
  Switch,
  SwitchProps,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  TouchableOpacity,
  TouchableOpacityProps,
  View,
  ViewStyle,
} from 'react-native';
import { Check, ChevronDown, Clock3 } from 'lucide-react-native';

import { colors } from '../../constants/theme';

const palette = {
  burgundy: legacyColorValues["palette-legacy-6f46d9113a"],
  burgundyPressed: legacyColorValues["palette-legacy-d413538737"],
  gold: legacyColorValues["palette-legacy-84966afa5b"],
  champagne: legacyColorValues["palette-legacy-d2b004cafc"],
  border: legacyColorValues["palette-legacy-39ad944c8e"],
  ink: legacyColorValues["palette-legacy-9d46466d1d"],
  muted: legacyColorValues["palette-legacy-4d86977c9f"],
  white: legacyColorValues["palette-legacy-f2074b6cef"],
  danger: legacyColorValues["palette-legacy-0dcdbfad72"],
};

export type VellureButtonVariant =
  | 'base'
  | 'solid'
  | 'text'
  | 'unstyled'
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger';

export interface VellureButtonProps extends TouchableOpacityProps {
  variant?: VellureButtonVariant;
  fullWidth?: boolean;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
}

/**
 * The single low-level press target for the application.
 *
 * Existing screens can keep their local `style` while inheriting consistent
 * accessibility, feedback, web behavior, and disabled handling. New controls
 * should prefer one of the semantic variants.
 */
export const VellureButton = forwardRef<View, VellureButtonProps>(
  function VellureButton(
    {
      activeOpacity = 0.78,
      accessibilityRole = 'button',
      disabled,
      fullWidth,
      style,
      variant = style ? 'unstyled' : 'base',
      leadingIcon,
      trailingIcon,
      children,
      ...props
    },
    ref
  ) {
    return (
      <TouchableOpacity
        ref={ref}
        accessibilityRole={accessibilityRole}
        accessibilityState={{ disabled: Boolean(disabled), ...props.accessibilityState }}
        activeOpacity={activeOpacity}
        disabled={disabled}
        style={[
          styles.buttonBase,
          variant !== 'unstyled' && styles.buttonSized,
          variantStyles[variant],
          fullWidth && styles.fullWidth,
          disabled && styles.disabled,
          style,
        ]}
        {...props}
      >
        {leadingIcon}
        {children}
        {trailingIcon}
      </TouchableOpacity>
    );
  }
);

export interface VellureTextInputProps extends TextInputProps {
  inputStyle?: StyleProp<TextStyle>;
}

/** The only raw text-input boundary used by app-level fields. */
export const VellureTextInput = forwardRef<TextInput, VellureTextInputProps>(
  function VellureTextInput(
    {
      inputStyle,
      placeholderTextColor = legacyColorValues["palette-legacy-6beb1be003"],
      selectionColor = palette.gold,
      style,
      ...props
    },
    ref
  ) {
    return (
      <TextInput
        ref={ref}
        placeholderTextColor={placeholderTextColor}
        selectionColor={selectionColor}
        style={[styles.textInputBase, inputStyle, style]}
        {...props}
      />
    );
  }
);

export interface VellureSwitchProps extends SwitchProps {
  activeColor?: string;
}

/** Shared boolean switch with brand defaults and overridable native props. */
export function VellureSwitch({
  activeColor = palette.burgundy,
  ios_backgroundColor = legacyColorValues["palette-legacy-a73f91a74a"],
  thumbColor,
  trackColor,
  ...props
}: VellureSwitchProps) {
  return (
    <Switch
      ios_backgroundColor={ios_backgroundColor}
      thumbColor={thumbColor ?? palette.white}
      trackColor={trackColor ?? { false: legacyColorValues["palette-legacy-a73f91a74a"], true: activeColor }}
      {...props}
    />
  );
}

export interface VellureCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function VellureCheckbox({
  checked,
  onChange,
  label,
  disabled,
  style,
  accessibilityLabel,
}: VellureCheckboxProps) {
  return (
    <VellureButton
      onPress={() => onChange(!checked)}
      disabled={disabled}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled: Boolean(disabled) }}
      accessibilityLabel={accessibilityLabel ?? label}
      style={[styles.checkboxRow, style]}
    >
      <View style={[styles.checkboxBox, checked && styles.checkboxBoxChecked]}>
        {checked ? <Check size={13} color={palette.white} strokeWidth={3} /> : null}
      </View>
      {label ? <Text style={styles.checkboxLabel}>{label}</Text> : null}
    </VellureButton>
  );
}

export interface VellureFieldTriggerProps extends VellureButtonProps {
  value?: string;
  placeholder: string;
  icon?: React.ReactNode;
  kind?: 'dropdown' | 'date' | 'time';
}

/** Shared trigger surface for dropdowns, dates, and times. */
export function VellureFieldTrigger({
  value,
  placeholder,
  icon,
  kind = 'dropdown',
  style,
  ...props
}: VellureFieldTriggerProps) {
  const trailing =
    kind === 'dropdown' ? (
      <ChevronDown size={15} color={palette.burgundy} />
    ) : kind === 'time' ? (
      <Clock3 size={15} color={palette.burgundy} />
    ) : null;

  return (
    <VellureButton style={[styles.fieldTrigger, style]} {...props}>
      <View style={styles.fieldTriggerContent}>
        {icon}
        <Text style={[styles.fieldTriggerText, !value && styles.placeholder]} numberOfLines={1}>
          {value || placeholder}
        </Text>
      </View>
      {trailing}
    </VellureButton>
  );
}

const variantStyles = StyleSheet.create({
  unstyled: {},
  base: {},
  text: {},
  solid: { backgroundColor: colors.primary, borderColor: colors.primary },
  primary: {
    backgroundColor: palette.burgundy,
    borderColor: palette.burgundy,
  },
  secondary: {
    backgroundColor: palette.gold,
    borderColor: legacyColorValues["palette-legacy-e28ad2d771"],
  },
  outline: {
    backgroundColor: palette.white,
    borderColor: palette.burgundy,
  },
  ghost: {
    backgroundColor: palette.champagne,
    borderColor: palette.border,
  },
  danger: {
    backgroundColor: palette.danger,
    borderColor: palette.danger,
  },
});

const styles = StyleSheet.create({
  buttonBase: {
    ...Platform.select({ web: { cursor: 'pointer' } as ViewStyle }),
  },
  buttonSized: {
    minHeight: 44,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.55,
  },
  textInputBase: {
    color: palette.ink,
    ...Platform.select({
      web: {
        outlineStyle: 'none',
      } as any,
    }),
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  checkboxBox: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: legacyColorValues["palette-legacy-fd55c88dbe"],
    backgroundColor: palette.white,
  },
  checkboxBoxChecked: {
    borderColor: palette.burgundy,
    backgroundColor: palette.burgundy,
  },
  checkboxLabel: {
    color: palette.ink,
    fontSize: 13,
    fontWeight: '700',
  },
  fieldTrigger: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.white,
    paddingHorizontal: 13,
  },
  fieldTriggerContent: {
    minWidth: 0,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fieldTriggerText: {
    flex: 1,
    color: palette.ink,
    fontSize: 13,
    fontWeight: '600',
  },
  placeholder: {
    color: palette.muted,
  },
});

