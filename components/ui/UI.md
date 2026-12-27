# UI Primitives & Shared Controls (`components/ui/`)

Complete reference for all 33 files in `components/ui/`.

> **Rule**: Reuse `VellureControls` (`VellureButton`, `VellureTextInput`, `VellureSwitch`, `VellureCheckbox`, `VellureFieldTrigger`), `VellureInputField`, `FormDropdown`, `CalendarModal`, `LuxuryLayout`, and `FloralCanvas` instead of creating raw controls per screen.

---

## Barrel Export (`components/ui/index.ts`)

Re-exports everything from:
`VellureControls`, `VellureText`, `VellureCard`, `VellureBadge`, `PriceDisplay`, `RatingDisplay`, `VerifiedBadge`, `SectionHeader`, `InfoCard`, `PackageCard`, `InquiryCard`, `MetricStatCard`, `EmptyStateCard`.

---

## Core Interactive Controls

### 1. `VellureControls.tsx`
Low-level interactive primitives and accessibility wrappers.
- `VellureButtonVariant`: `'base' | 'solid' | 'text' | 'unstyled' | 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'`
- `VellureButtonProps extends TouchableOpacityProps`: `{ variant?: VellureButtonVariant; fullWidth?: boolean; leadingIcon?: React.ReactNode; trailingIcon?: React.ReactNode }`
  - `VellureButton` (forwardRef): Defaults `activeOpacity = 0.78`, `accessibilityRole = 'button'`, `variant = style ? 'unstyled' : 'base'`, `minHeight: 44`, `borderRadius: 8`, merges `accessibilityState.disabled`.
- `VellureTextInputProps extends TextInputProps`: `{ inputStyle?: StyleProp<TextStyle> }`
  - `VellureTextInput` (forwardRef): Only raw `TextInput` boundary; removes web outline (`outlineStyle: 'none'`), defaults `selectionColor = palette.gold`.
- `VellureSwitchProps extends SwitchProps`: `{ activeColor?: string }`
  - `VellureSwitch`: Defaults `activeColor = #641E3D` (burgundy), `thumbColor = #FFFFFF`, `ios_backgroundColor = #D8D0C5`.
- `VellureCheckboxProps`: `{ checked: boolean; onChange: (checked: boolean) => void; label?: string; disabled?: boolean; style?: StyleProp<ViewStyle>; accessibilityLabel?: string }`
  - `VellureCheckbox`: `accessibilityRole="checkbox"`, `accessibilityState={{ checked, disabled }}`.
- `VellureFieldTriggerProps extends VellureButtonProps`: `{ value?: string; placeholder: string; icon?: React.ReactNode; kind?: 'dropdown' | 'date' | 'time' }`
  - `VellureFieldTrigger`: Shared `minHeight: 46` trigger for dropdowns (`ChevronDown`), time pickers (`Clock3`), and date triggers.

### 2. `VellureText.tsx`
- `VellureTextVariant`: `'h1' | 'h2' | 'h3' | 'title' | 'subtitle' | 'body' | 'bodySmall' | 'caption' | 'overline' | 'price'` (`h1/h2/h3/price` use `typography.serif` `'PlexSerif'`)
- `VellureTextColor`: `'default' | 'primary' | 'secondary' | 'muted' | 'inverse' | 'brand' | 'gold' | 'success' | 'error'`
- `VellureTextProps extends RNTextProps`: `{ variant?: VellureTextVariant; color?: VellureTextColor; weight?: 'normal' | 'medium' | 'semibold' | 'bold' | 'heavy'; align?: 'auto' | 'left' | 'right' | 'center' | 'justify'; style?: StyleProp<TextStyle>; children?: React.ReactNode }`
  - `VellureText`: Defaults `variant = 'body'`, `color = 'default'`.

### 3. `VellureCard.tsx`
- `VellureCardVariant`: `'elevated' | 'outlined' | 'champagne' | 'tinted' | 'flat'`
- `VellureCardPadding`: `'none' | 'small' | 'medium' | 'large'` (`0 | 10 | 16 | 20`)
- `VellureCardProps`: `{ variant?: VellureCardVariant; padding?: VellureCardPadding; onPress?: () => void; activeOpacity?: number; accessibilityRole?: any; accessibilityLabel?: string; style?: StyleProp<ViewStyle>; children?: React.ReactNode; testID?: string }`
  - `VellureCard`: Renders `VellureButton` when `onPress` is provided, else `View` (`borderRadius: 16`).

### 4. `VellureBadge.tsx`
- `VellureBadgeTone`: `'primary' | 'gold' | 'success' | 'warning' | 'error' | 'neutral' | 'glass' | 'custom'`
- `VellureBadgeSize`: `'small' | 'medium' | 'large'`
- `VellureBadgeProps`: `{ label: string; tone?: VellureBadgeTone; size?: VellureBadgeSize; icon?: React.ReactNode; customBgColor?: string; customTextColor?: string; onPress?: () => void; style?: StyleProp<ViewStyle>; textStyle?: StyleProp<TextStyle> }`
  - `VellureBadge`: Pill badge (`borderRadius: 999`), clickable if `onPress` is passed.

### 5. `VellureChoiceList.tsx`
- `VellureChoice`: `{ id: string; label: string; detail?: string }`
- `VellureChoiceList({ options, selected, onSelect }: { options: readonly VellureChoice[]; selected: string; onSelect: (id: string) => void })`:
  - Accessible `radiogroup` with `radio` rows (`minHeight: 49`), `aria-checked`, checkmark indicator, and `tabular-nums` detail count/label.

### 6. `VellureInputField.tsx`
- `VellureInputFieldProps extends TextInputProps`: `{ label?: string; icon?: React.ReactNode; rightAction?: React.ReactNode; error?: string; helperText?: string; isReadOnly?: boolean; onPress?: () => void; containerStyle?: StyleProp<ViewStyle>; inputStyle?: StyleProp<TextStyle>; variant?: 'default' | 'card' | 'filled' | 'minimal' }`
  - `VellureInputField`: Labeled input field with read-only / pressable wrapper mode.
- `VellureSearchInputProps extends TextInputProps`: `{ onClear?: () => void; containerStyle?: StyleProp<ViewStyle>; size?: 'compact' | 'default' | 'large' }`
  - `VellureSearchInput`: Search input with focus ring, `returnKeyType="search"`, and clear `X` button.

### 7. `FormInput.tsx`
- Re-exports `VellureInputField`, `VellureSearchInput`, and their prop types.
- `FormInputProps extends VellureInputFieldProps`: `{ label: string; width?: string | number }`
- `FormInput`: Wraps `VellureInputField` with `variant="card"` and configurable `width`.

### 8. `FormDropdown.tsx`
- `FormDropdownProps`: `{ label: string; icon?: React.ReactNode; width?: string | number; value: string; options: string[]; onChange: (value: string) => void; placeholder?: string; searchable?: boolean; searchPlaceholder?: string }`
- `FormDropdown`: Renders `VellureFieldTrigger` + centered `Modal` sheet using `VellureSearchInput` (auto-enabled when `options.length >= 6` unless overridden) and `VellureChoiceList`.

### 9. `PrimaryButton.tsx`
- `PrimaryButtonProps` (internal): `{ title: string; onPress: () => void }`
- `PrimaryButton`: Full-width `VellureButton` (`variant="primary"`, NativeWind classes).

### 10. `SearchFilterButton.tsx`
- `SearchFilterButtonProps extends TouchableOpacityProps`: `{ title?: string }` (default `"SEARCH & FILTER"`)
- `SearchFilterButton`: Gold-beveled gradient SVG pill button.

### 11. `ConversationalAiInput.tsx`
- `AiSuggestion`: `{ id: string; title: string; prompt: string; eventType: string; city: string; guestCount: number; budgetMin: number; budgetMax: number; services: string[]; theme: string }`
- `QUICK_SUGGESTIONS: AiSuggestion[]` (6 Patiala-anchored presets from ₹1.5L to ₹25L)
- `AiSubmitPayload`: `{ prompt: string; eventType?: string; city?: string; guestCount?: number; budget?: number; budgetMin?: number; budgetMax?: number; theme?: string; services?: string[] }`
- `ConversationalAiInput({ initialText = "", currentCity = "Patiala", onSubmit, onCustomize, busy, isReply })`:
  - Renders optional `"Customize"` link button, multiline `VellureTextInput` (`maxLength={1000}`), and `"Send to planner"` solid button.

---

## Layout, Decoration & Artwork

### 12. `LuxuryLayout.tsx`
- `luxury`: `{ colors, serif: typography.serif, sans: typography.sans }`
- `LuxuryScreen({ children, scroll = true, contentStyle, decorated = true, backgroundColor = colors.cream })`:
  - `SafeAreaView` (`maxWidth: 620` centered content); wraps body in `FloralCanvas` when `decorated` is true (opt-out with `decorated={false}` on Atelier Home).
- `BrandWordmark({ compact = false })`: `"Vellure"` serif wordmark + `Sparkles`.
- `ScreenHeader({ title, subtitle, back = true, right })`: Back arrow (`router.back()`) or compact wordmark + centered serif title/subtitle.
- `NotificationButton()`: Bell icon with gold dot (`accessibilityLabel="Notifications"`).
- `SectionTitle({ title, action, onAction })`
- `LuxuryCard({ children, style })`
- `PrimaryPill({ label, onPress, icon, style })`
- `ProgressBar({ value, style })`: Clamps `value` 0–100.
- `SerifText({ children, style })`

### 13. `FloralCanvas.tsx`
- `FloralCanvas({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>)`:
  - Renders two corner rose SVG ornaments at `opacity: 0.23` inside a `View` with `pointerEvents="none"`, `accessibilityElementsHidden`, and `importantForAccessibility="no-hide-descendants"`.

### 14. `LuxuryArtwork.tsx`
- `VellureMark({ size = 64, color = colors.goldDark })`: Lotus-crest SVG mark.
- `AbstractWaves({ style })`: Layered gradient wave SVG (`viewBox="0 0 400 310"`).
- `VenueArchArtwork({ style })`: Archway & floral pillar SVG (`viewBox="0 0 400 250"`).
- `FloralCorner({ style, mirrored = false })`: Botanical leaf corner SVG (`viewBox="0 0 120 180"`).

---

## Modals & Pickers

### 15. `CalendarModal.tsx`
- `CalendarModalProps` (internal): `{ visible: boolean; currentDate?: string; onClose: () => void; onDateSelect: (dateString: string, formattedDate: string) => void }`
- `CalendarModal`: Wraps `react-native-calendars` `Calendar` (`minDate` = today ISO). Formats `formattedDate` with `en-GB` (`DD MMM YYYY`, e.g. `14 Feb 2027`).

### 16. `CityPickerModal.tsx`
- `CityEntry`: `{ city: string; state: string }`
- `CityPickerModalProps` (internal): `{ visible: boolean; onClose: () => void; onSelect: (city: string) => void; cities: CityEntry[] }`
- `CityPickerModal`: Bottom sheet modal grouping cities alphabetically by `state`, searchable by city or state via `VellureSearchInput`.

### 17. `CelebrationTypePickerModal.tsx`
- `CelebrationTypePickerModalProps`: `{ visible: boolean; onClose: () => void; onSelect: (celebrationType: string) => void; selectedType?: string; options?: readonly string[] }` (defaults to `EVENT_TYPE_OPTIONS`)
- `CelebrationTypePickerModal`: Bottom sheet with search, 7 `POPULAR_QUICK_PICKS`, 5 `CELEBRATION_CATEGORIES` (`Weddings & Nuptials`, `Milestones & Birthdays`, `Spiritual & Traditional`, `Parties & Social`, `Corporate & Formal`), and custom celebration entry fallback.

### 18. `ConfirmationModal.tsx`
- `ConfirmationModalIcon`: `'trash' | 'alert' | 'logout' | 'help' | 'info' | 'sparkles'`
- `ConfirmationModalProps`: `{ visible: boolean; title: string; message: string; confirmText?: string; cancelText?: string; isDestructive?: boolean; icon?: ConfirmationModalIcon; onConfirm: () => void; onClose: () => void }`
- `ConfirmationModal`: Centered dialog; invokes `onConfirm()` then `onClose()`.

---

## Media, Data Display & Feedback Cards

### 19. `ImageCollage.tsx`
- `CollageImage`: `{ uri: string; accessibilityLabel?: string }`
- `ImageCollageProps`: `{ images: CollageImage[]; onOpen: (index: number) => void; height?: number; roundedTopOnly?: boolean; style?: StyleProp<ViewStyle>; featuredBadgeText?: string; hideEmptyState?: boolean }`
- `ImageCollage`: Renders empty state (`"Photos coming soon"` unless `hideEmptyState`), 1-photo hero, 2-photo 50/50 split, 3-photo (1 left + 2 stacked right), or 4+ photo (1 left + 3 right with `+N photos` overlay).

### 20. `ImageGalleryViewer.tsx`
- `ImageGalleryViewerProps` (internal): `{ images: CollageImage[]; visible: boolean; initialIndex?: number; title?: string; onClose: () => void }`
- `ImageGalleryViewer`: Full-screen dark modal (`transparent={false}`) with horizontal paging `ScrollView`, `X of N` counter, previous/next `ChevronLeft`/`ChevronRight` buttons, and pagination dots.

### 21. `PriceDisplay.tsx`
- `VendorPriceType`: `'PER_PLATE' | 'PER_PERSON' | 'PER_DAY' | 'PER_EVENT' | 'PER_HOUR' | 'PER_ROOM' | 'PER_ITEM' | 'FIXED_PACKAGE' | 'STARTING_PRICE' | 'QUOTE_REQUIRED'`
- `PriceDisplayProps`: `{ price?: number | string; priceType?: VendorPriceType | string; size?: 'small' | 'medium' | 'large'; containerStyle?: StyleProp<ViewStyle>; textStyle?: StyleProp<TextStyle>; unitStyle?: StyleProp<TextStyle>; tone?: 'default' | 'inverse' }`
- `formatPriceUnit(priceType?: string): string`: Maps enum keys (plus `'FIXED' -> 'fixed price'`).
- `PriceDisplay`: Formats INR using `toLocaleString('en-IN')`; renders `"Custom Quote on Request"` if price missing/<=0 or `QUOTE_REQUIRED`, `"Starting from ₹..."` for `STARTING_PRICE`, or `₹... <unit>`.

### 22. `RatingDisplay.tsx`
- `RatingDisplayProps`: `{ rating?: number; reviewsCount?: number; size?: 'small' | 'medium' | 'large'; showCount?: boolean }`
- `RatingDisplay`: Renders gold star + `rating.toFixed(1)` + `(count)`, or `"New on Vellure"` badge when rating is null/<=0.

### 23. `VerifiedBadge.tsx`
- `VerificationStatus`: `'VERIFIED' | 'UNDER_REVIEW' | 'PENDING' | 'SUSPENDED'`
- `VerifiedBadgeProps`: `{ status?: VerificationStatus | string; isVerified?: boolean; showExplanationOnPress?: boolean; size?: 'small' | 'medium' }`
- `VerifiedBadge`: Shows `"Verified Partner"` or `"Under Review"` pill; tapping shows an `Alert.alert` verification explanation unless disabled.

### 24. `SectionHeader.tsx`
- `SectionHeader({ title, subtitle, badge, actionText = 'View All', onAction })`: Section heading with optional badge pill, subtitle, and `"View All"` chevron action.

### 25. `InfoCard.tsx`
- `InfoCard({ icon, label, value, onChangeText, keyboardType = 'default', isIconLoading = false, onIconPress, onCardPress, iconColor, isReadOnly = false })`: 48%-width card with icon button/badge, uppercase label, and read-only text or inline `VellureTextInput`.

### 26. `PackageCard.tsx`
- `PackageCardProps`: `{ pack: { id, title?, name?, tagline?, description?, category?, eventType?, city?, guestCount?, estimatedPrice?, priceLabel?, includedServices?, categories?, image?, tag? }; onPress?: () => void; onInquire?: () => void; variant?: 'compact' | 'full'; containerStyle?: StyleProp<ViewStyle> }`
- `PackageCard`: Formats `estimatedPrice` in `en-IN` INR; `'compact'` slices 3 service pills; `'full'` shows cover image, all pills, and `"Request Quotes for this Bundle"` CTA.

### 27. `InquiryCard.tsx`
- `InquiryCardProps`: `{ inquiry: EventInquiry; onPressTarget?: (inquiry: EventInquiry) => void; containerStyle?: StyleProp<ViewStyle>; ctaText?: string }`
- `formatInquiryStatus(status: string)`: Badge colors/labels for `'Quote Ready'`, `'Under Review'`, `'Confirmed'`, and default `'Inquiry Sent'`.
- `InquiryCard`: Displays inquiry header, date/guests/city/INR metrics, notes, ref ID, and target CTA.

### 28. `ActivityItemRow.tsx`
- `ActivityItemRowProps`: `{ title: string; subtitle: string; timeAgo?: string; dotColor?: string; showDivider?: boolean; containerStyle?: StyleProp<ViewStyle> }`
- `ActivityItemRow`: Timeline/activity row with colored dot and optional divider.

### 29. `MetricStatCard.tsx`
- `MetricStatCardProps`: `{ label: string; value: string | number; icon?: React.ReactNode; subtext?: string; variant?: 'dark' | 'light' | 'card' | 'gold'; containerStyle?: StyleProp<ViewStyle> }`
- `MetricStatCard`: Stat tile with 4 visual variants.

### 30. `EmptyStateCard.tsx`
- `EmptyStateCard({ icon, title, description, actionText, onAction })`: Centered card with icon circle and optional CTA.

### 31. `SkeletonLoader.tsx`
- `Skeleton({ width = '100%', height = 20, borderRadius = 12, style })`: Pulsing `Animated.View` shimmer (0.35–0.85 opacity, 750ms).
- `VendorCardSkeleton()`: Composite skeleton matching `VendorCard`.

### 32. `AuthShell.tsx` & `33. AuthFields.tsx`
- `AuthShell({ title, subtitle, children, footer, style })`: Shared auth screen layout with back button, `"Vellure"` wordmark, `VellureMark`, and `KeyboardAvoidingView`.
- `AuthField({ label, icon, ...props })`: Icon-prefixed `VellureTextInput` with label.
- `AuthSubmit({ label, onPress })`: `PrimaryPill` wrapper.
- `OrDivider()`: `"OR CONTINUE WITH"` horizontal rule.

### 34. `DetailExperience.tsx`
- `DetailExperience({ kind }: { kind: 'task' | 'guest' | 'booking' | 'payment' })`: Legacy static detail template used by `/task-detail` and `/guest-detail` (`/booking-detail` and `/payment-detail` now redirect to `/bookings`).
