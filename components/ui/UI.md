# UI Primitives & Shared Controls (`components/ui/`)

Reference for shared UI primitives and components in `components/ui/`.

> **Rule**: Reuse `VellureControls` (`VellureButton`, `VellureTextInput`, `VellureSwitch`, `VellureCheckbox`, `VellureFieldTrigger`), `VellureInputField`, `FormDropdown`, `CalendarModal`, `LuxuryLayout`, and `FloralCanvas` instead of creating raw controls per screen.

---

## Barrel Export (`components/ui/index.ts`)

Re-exports everything from:
`VellureControls`, `VellureText`, `VellureCard`, `VellureBadge`, `PriceDisplay`, `RatingDisplay`, `VerifiedBadge`, `SectionHeader`, `InfoCard`, `PackageCard`, `InquiryCard`, `MetricStatCard`, `EmptyStateCard`.

---

## Core Interactive Controls

### 1. `VellureControls.tsx`
Low-level interactive primitives and accessibility wrappers. All customer controls share the global web focus treatment: no external focus outline or underline; focused input wrappers highlight their existing border with the shared muted Atelier token, preserving thickness. Borderless keyboard controls use mild brightness feedback. Native behavior, selected/checked/error states and intentional control borders are preserved; do not introduce per-screen external focus rings.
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
  - `VellureSearchInput`: Search input with focused icon and existing border state (no additional outer ring), `returnKeyType="search"`, and clear `X` button.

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
  - Approved Petal prompt: rounded Atelier panel, multiline VellureTextInput (maxLength 1000), Customize and Start planning / Send reply buttons. Existing accessible label "Send to planner", busy/disabled behavior, initialText and AiSubmitPayload are retained. The Plan route restores the resolved brief to the composer after success; clarification and structured venue choices remain active.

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
- `CityPickerModal`: Fold modal grouping backend catalogue cities by `state`, searchable by city or state via `VellureSearchInput`.

### 17. `CelebrationTypePickerModal.tsx`
- `CelebrationTypePickerModalProps`: `{ visible: boolean; onClose: () => void; onSelect: (celebrationType: string) => void; selectedType?: string; options?: readonly string[] }` (defaults to `EVENT_TYPE_OPTIONS`)
- `CelebrationTypePickerModal`: Searchable grouped modal populated from backend active celebrations, without custom entry.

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

### Shared date and city selection (mandatory for structured fields)
- `VellureDateField.tsx`: controlled `label, value, onChange, containerStyle, allowClear` wrapper around `VellureInputField` and existing `CalendarModal`. A single read-only accessible button opens the calendar from the whole field (including icon and text); it never opens a keyboard or nests a separate icon button. Displays DD/MM/YYYY, accepts legacy day-first/ISO values, emits valid YYYY-MM-DD on selection, and optional clear is inside the calendar. Calendar opens to the selected date and allows selecting today's date when initially empty.
- `VellureCityField.tsx`: controlled `label, value, onChange(city, state), containerStyle` wrapper over the existing Home `CityPickerModal` with backend city catalogue. Search is only a filter; select a listed city and matching state. The wrapper does not mutate global preferences or persist a form. The parent owns commit/save.
- Reuse these components for structured event dates and supported city/location selections. Free text belongs only in genuinely free-form copy, address, search or AI chat. Keep city/date column minimum width zero and stack on narrow viewports. Focus feedback must be a subtle existing-border color change (no extra outline, underline, ring, border width change or inserted icon-only button).

**Fold city picker (approved):** CityPickerModal is one centered, smoothly animated Atelier card with collapsible state groups, selected city indicator, and search that only filters known cities (all matching groups shown). No custom city can be added. VellureCityField passes its current value. VellureSearchInput supports opt-in compact Atelier appearance. VellureThemeField uses the approved Storyboard gallery with backend options and No preference; selection is optional and never arbitrary text.

## API-driven structured field standard
- CityPickerModal queries GET /catalog/cities each opening, groups returned city/state, searches only returned options, and passes city/state to parent. Empty search cannot create a city. VellureCityField is the reusable form trigger; Home header and vendor filter can use the same modal.
- VellureDateField uses CalendarModal for full-field tap, accepts valid ISO, day-first and existing long English invitation dates. It displays DD/MM/YYYY and emits ISO dates. Calendar does not accept text input.
- VellureCelebrationField wraps CelebrationTypePickerModal, fetching active backend celebration names/groups at open. No custom category creation from search. Use it for Plan, package, enquiry and other event forms.
- VellureThemeField opens VellureThemeGallery; styles are fetched on every open from backend with id/name/description/details/images [{url,title,caption}]. Storyboard is the approved four-photo mobile layout (ThemeImageComposition contact); other designs remain review-only at local /theme-gallery-preview. Caption rows have stable heights and number, actual image title and detail. Typography, spacing, safe area and controls are mobile-first. The outer carousel keeps adjacent slides mounted and prefetches images before one continuous 280ms slide. Arrows and horizontal swipe loop; no autoplay. Tap on any current photo opens ThemeImageLightbox, which loops only photos within current theme and returns without modifying selection. Cancel and Close preserve form state, Select commits and No preference clears optional theme.
- CatalogueState is shared loading/error/retry/empty state. No hardcoded business catalogue fallback. Frontend API base can be configured with EXPO_PUBLIC_CATALOG_API_URL; local web QA uses port 4100, Nest API is /api/v1/catalog. Backend is admin-managed; customer is read-only.

VellureCelebrationField emits (label, categoryId). VellureThemeField requires the selected category ID; GET /catalog/styles?categoryId=... is filtered on the backend. Unknown/inactive celebration returns empty. Changing celebration clears old theme. Development comparison is the only unfiltered gallery preview.

FloralCanvas accepts optional coverage="page": extension of the existing noninteractive rose watermark, distributed across the full viewport using shared palette; default corner layout is unchanged. Decorative layer never intercepts touch or accessibility.

ConversationalAiInput supports explicit template tokens and reuses CalendarModal, CityPickerModal, VellureThemeGallery, VenueChoices and PlannerServiceChoices for structured fields. Free-form chat still works. Do not send unresolved template placeholders to planner.

VellureIconPill is the approved fit-content selectable category/action pill with icon, shared Atelier border, text, selected state and accessibility. Reuse it in similar compact option rows; independent business data must still come from backend.
Page coverage is purposefully anchored at exposed top and bottom corners with lighter mid-page decoration; never a dense repeating pattern.

CelebrationTypePickerModal and VellureCelebrationField reuse VellureCelebrationPill and celebrationIcons. iconKey and all group/id/name records come from API; the icon registry only maps approved visual assets and never manufactures category choices. Religious / Hindu, Sikh, Muslim or Christian group paths render as subgroups. Search filters the active catalogue, not user-entered categories.

CelebrationTraditionFilter renders distinct backend metadata labels; filter state is session-only. All traditions shows every record. A selected tradition includes matching tagged records and explicit universal records (empty traditions array); missing migration metadata is never guessed. The filter is shared by Home and the catalogue picker; all choices can be restored immediately.

VellureCelebrationGroups renders all catalogue group roots in one shared primary heading style (including Religious & Spiritual) and nested faith subgroups as smaller secondary headings, with a subtle indentation rule. Reuse in Home discovery, shared picker and profile interests; never flatten faith groups into independent primary headings.

Haldi uses an original bowl-and-paste icon; Sikh Kirtan uses a distinct book-and-music icon. Keep retired icon assets for historical records, but the customer sees only active API choices.

Tradition pills share Om, Khanda, crescent/star and cross icons (All uses neutral globe). Controlled filter mode supports multi-event drafts without changing the user's session discovery preference. Clear prompt is one-tap, clears text/template tokens/style/service draft but never deletes a saved/generated plan.

Christian tradition and First Communion use one shared Latin cross (longer lower stem, upper crossbar), not Lucide's equal-armed medical symbol. Sacred symbols should be recognizable and paired with clear labels.

Icon pills use a fixed 18×18 frame with a 16-point default icon and centered baseline. Tradition glyphs are optically normalized (Om restored to the approved 18-point scale, Khanda enlarged to 21 points, Latin cross unchanged); avoid different apparent weights or oversized sacred symbols.
