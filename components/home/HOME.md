# Home Discovery Components (`components/home/`)

Complete reference for `components/home/HomeDiscovery.tsx`.

---

## `HomeDiscovery.tsx`

Atelier editorial home sections using `atelierColors` (`constants/theme.ts`) and six bundled local photographs under `assets/images/atelier/` (`venue.jpg`, `wedding.jpg`, `birthday.jpg`, `religious.jpg`, `anniversary.jpg`, `decor.jpg`). Zero external image URLs.

- **Shared Prop Type** (internal): `HomeDiscoveryProps = { onPlan: (prompt?: string) => void }`
- **Internal Constants**:
  - `occasions: Occasion[]`:
    1. `'Wedding'` (`'Mehndi to reception'`, prompt `'I want to plan a wedding'`, `wedding.jpg`)
    2. `'Birthday'` (`'Milestones & parties'`, prompt `'I want to plan a birthday party'`, `birthday.jpg`)
    3. `'Religious events'` (`'Havan & Ramayan Path'`, prompt `'I want to plan a religious event'`, `religious.jpg`)
    4. `'Anniversary'` (`'A celebration for two'`, prompt `'I want to plan an anniversary celebration'`, `anniversary.jpg`)

### Exported Components

1. **`HomePlanningHero({ onPlan }: HomeDiscoveryProps)`**
   - Two-column editorial card (`venue.jpg` pinned right at `44%` width, copy column at `56%`).
   - Renders `"YOUR CELEBRATION"`, `"Make every moment yours."` (shrinks to `21px` when `width <= 340`), `"Beautiful beginnings, thoughtfully planned."`, and `"Plan with AI"` CTA (`onPress={() => onPlan()}`).
2. **`HomeOccasions({ onPlan }: HomeDiscoveryProps)`**
   - 2×2 grid (`49%` width cards) of the 4 `occasions` plus `"See all"` button opening `CelebrationTypePickerModal`.
   - Selecting any card or picker option invokes `onPlan(prompt)` to pre-fill the editable composer in `/(tabs)/budget` without auto-submitting.
3. **`HomeWeddingSpotlight({ onPlan }: HomeDiscoveryProps)`**
   - Compact banner (`decor.jpg`, `"WEDDING SPOTLIGHT"`, `"Mehndi & Sangeet"`, `"Plan both functions in one place."`) calling `onPlan('I want to plan a wedding with a mehndi and ladies sangeet')`.

Religious & Cultural traditions is an optional session-only discovery filter: all by default, choices derive from active backend celebration tradition metadata. Filtered Home displays all matching (and universal) categories using shared icon pills; See all and Customize pickers share the filter and can reset to All. No personal faith is inferred, written to profile, or sent to an external service. Existing featured editorial photos remain for the default view.
