import { atelierColors } from '../../constants/theme';
import { legacyColorValues } from '../../design-system/colors.generated';
import {
  VellureButton,
  VellureTextInput } from "@/components/ui/VellureControls";
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInputProps,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import { Search, X } from 'lucide-react-native';

export interface VellureInputFieldProps extends TextInputProps {
  label?: string;
  icon?: React.ReactNode;
  rightAction?: React.ReactNode;
  error?: string;
  helperText?: string;
  isReadOnly?: boolean;
  onPress?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  variant?: 'default' | 'card' | 'filled' | 'minimal';
}

export function VellureInputField({
  label,
  icon,
  rightAction,
  error,
  helperText,
  isReadOnly,
  onPress,
  containerStyle,
  inputStyle,
  variant = 'default',
  multiline,
  numberOfLines,
  onFocus,
  onBlur,
  ...props
}: VellureInputFieldProps) {
  const [isFocused, setIsFocused] = useState(false);
  const isFilled = variant === 'filled';
  const isCard = variant === 'card';
  const isMinimal = variant === 'minimal';

  const content = (
    <View style={[styles.fieldContainer, containerStyle]}>
      {label ? (
        <View style={styles.labelRow}>
          {icon ? <View style={styles.labelIcon}>{icon}</View> : null}
          <Text style={styles.labelText}>{label}</Text>
        </View>
      ) : null}

      <View
        style={[
          styles.inputBox,
          isFilled && styles.inputBoxFilled,
          isCard && styles.inputBoxCard,
          isMinimal && styles.inputBoxMinimal,
          multiline && styles.inputBoxMultiline,
          isFocused && styles.inputBoxFocused,
          Boolean(error) && styles.inputBoxError,
        ]}
      >
        {!label && icon ? <View style={styles.leftIconWrapper}>{icon}</View> : null}

        {isReadOnly ? (
          <Text
            style={[
              styles.readOnlyText,
              !props.value && styles.placeholderText,
              inputStyle,
            ]}
          >
            {props.value || props.placeholder}
          </Text>
        ) : (
          <VellureTextInput
            style={[
              styles.nativeInput,
              multiline && styles.nativeInputMultiline,
              inputStyle,
            ]}
            placeholderTextColor={legacyColorValues["palette-legacy-3226779c38"]}
            selectionColor={legacyColorValues["palette-legacy-84966afa5b"]}
            multiline={multiline}
            numberOfLines={numberOfLines}
            onFocus={(event) => { setIsFocused(true); onFocus?.(event); }}
            onBlur={(event) => { setIsFocused(false); onBlur?.(event); }}
            {...props}
          />
        )}

        {rightAction ? <View style={styles.rightActionWrapper}>{rightAction}</View> : null}
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      {!error && helperText ? <Text style={styles.helperText}>{helperText}</Text> : null}
    </View>
  );

  if (onPress) {
    return (
      <VellureButton
        activeOpacity={0.75}
        onPress={onPress}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onPressIn={() => setIsFocused(true)}
        onPressOut={() => setIsFocused(false)}
        accessibilityLabel={props.accessibilityLabel}
        style={[styles.touchableWrapper, containerStyle]}
      >
        {content}
      </VellureButton>
    );
  }

  return content;
}

export interface VellureSearchInputProps extends TextInputProps {
  onClear?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
  size?: 'compact' | 'default' | 'large';
  appearance?: 'default' | 'atelier';
}

export function VellureSearchInput({
  value,
  onChangeText,
  onClear,
  placeholder = 'Search...',
  containerStyle,
  size = 'default',
  appearance = 'default',
  onFocus,
  onBlur,
  ...props
}: VellureSearchInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View
      style={[
        styles.searchContainer,
        size === 'compact' && styles.searchContainerCompact,
        size === 'large' && styles.searchContainerLarge,
        appearance === 'atelier' && styles.searchAtelier,
        isFocused && styles.searchContainerFocused,
        containerStyle,
      ]}
    >
      <View style={[styles.searchIcon, appearance === 'atelier' && styles.searchIconAtelier, isFocused && styles.searchIconFocused, isFocused && appearance === 'atelier' && styles.searchIconAtelierFocused]}>
        <Search size={16} color={isFocused ? legacyColorValues["palette-legacy-f2074b6cef"] : legacyColorValues["palette-legacy-6f46d9113a"]} strokeWidth={2.4} />
      </View>
      <VellureTextInput
        style={styles.searchInput}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={legacyColorValues["palette-legacy-3226779c38"]}
        selectionColor={legacyColorValues["palette-legacy-84966afa5b"]}
        accessibilityLabel={props.accessibilityLabel || placeholder}
        returnKeyType={props.returnKeyType || 'search'}
        onFocus={(event) => {
          setIsFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setIsFocused(false);
          onBlur?.(event);
        }}
        {...props}
      />
      {value && onClear ? (
        <VellureButton
          onPress={onClear}
          style={styles.clearBtn}
          activeOpacity={0.7}
          accessibilityLabel="Clear search"
          hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
        >
          <X size={15} color={legacyColorValues["palette-legacy-6f46d9113a"]} strokeWidth={2.5} />
        </VellureButton>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fieldContainer: {
    width: '100%',
    minWidth: 0,
    marginBottom: 8,
  },
  touchableWrapper: {
    width: '100%',
    minWidth: 0,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    marginLeft: 2,
  },
  labelIcon: {
    marginRight: 5,
  },
  labelText: {
    color: legacyColorValues["palette-legacy-6f46d9113a"],
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputBox: {
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderRadius: 14,
    paddingHorizontal: 12,
    minHeight: 44,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  inputBoxFilled: {
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
  },
  inputBoxCard: {
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    shadowColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  inputBoxMinimal: {
    backgroundColor: 'transparent',
    borderColor: legacyColorValues["palette-legacy-17c4bbd304"],
    borderRadius: 10,
  },
  inputBoxMultiline: {
    paddingVertical: 10,
    alignItems: 'flex-start',
    minHeight: 64,
  },
  inputBoxFocused: { borderColor: atelierColors.focusBorder },
  inputBoxError: {
    borderColor: legacyColorValues["palette-legacy-1a75dc9e39"],
    backgroundColor: legacyColorValues["palette-legacy-58116effcb"],
  },
  leftIconWrapper: {
    marginRight: 8,
  },
  rightActionWrapper: {
    marginLeft: 8,
  },
  nativeInput: {
    flex: 1,
    minWidth: 0,
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 13,
    fontWeight: '600',
    padding: 0,
    margin: 0,
    outlineStyle: 'none',
    outlineWidth: 0,
  } as any,
  nativeInputMultiline: {
    textAlignVertical: 'top',
    minHeight: 50,
  },
  readOnlyText: {
    flex: 1,
    minWidth: 0,
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 13,
    fontWeight: '600',
  },
  placeholderText: {
    color: legacyColorValues["palette-legacy-3226779c38"],
  },
  errorText: {
    color: legacyColorValues["palette-legacy-3871da3420"],
    fontSize: 10,
    fontWeight: '700',
    marginTop: 3,
    marginLeft: 4,
  },
  helperText: {
    color: legacyColorValues["palette-legacy-4d86977c9f"],
    fontSize: 10,
    marginTop: 2,
    marginLeft: 4,
  },
  searchContainer: {
    width: '100%',
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: legacyColorValues["palette-legacy-f2074b6cef"],
    borderRadius: 16,
    paddingHorizontal: 7,
    minHeight: 50,
    borderWidth: 1,
    borderColor: legacyColorValues["palette-legacy-39ad944c8e"],
    shadowColor: legacyColorValues["palette-legacy-6f46d9113a"],
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  },
  searchContainerCompact: {
    minHeight: 42,
    borderRadius: 13,
  },
  searchContainerLarge: {
    minHeight: 56,
    borderRadius: 18,
  },
  searchAtelier: { backgroundColor: atelierColors.background, borderColor: atelierColors.line, shadowOpacity: 0, elevation: 0, borderRadius: 10 },
  searchIconAtelier: { backgroundColor: atelierColors.hero, width: 30, height: 30, borderRadius: 8 },
  searchIconAtelierFocused: { backgroundColor: atelierColors.accent },
  searchContainerFocused: {
    borderColor: atelierColors.focusBorder,
  },
  searchIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
  },
  searchIconFocused: {
    backgroundColor: legacyColorValues["palette-legacy-6f46d9113a"],
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    color: legacyColorValues["palette-legacy-9d46466d1d"],
    fontSize: 13,
    fontWeight: '600',
    padding: 0,
    margin: 0,
    marginLeft: 10,
    borderWidth: 0,
    backgroundColor: 'transparent',
    outlineStyle: 'none',
    outlineWidth: 0,
  } as any,
  clearBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: legacyColorValues["palette-legacy-d2b004cafc"],
  },
});
