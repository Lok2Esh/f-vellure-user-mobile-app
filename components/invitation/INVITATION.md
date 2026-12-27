# Invitation Canvas Components (`components/invitation/`)

Complete reference for `components/invitation/InvitationCanvas.tsx`.

---

## `InvitationCanvas.tsx`

Renders an `InvitationDraft` (`services/invitationGenerator.ts`) on a `340×510` virtual SVG coordinate system with mathematically isolated text-safe zones (`0` overlap).

- **Props** (`InvitationCanvasProps`, internal):
  - `draft: InvitationDraft`
  - `showSafeZoneOverlay?: boolean` (default `false`; draws dashed debug box + `"SAFE ZONE: 0 OVERLAPS"` badge)
- **Visual Structure**:
  - Outer card (`height: 510`, `borderRadius: 22`) styled by `draft.palette` (`background`, `border`, `primary`, `accent`, `soft`, `ink`).
  - `InvitationArtwork` (internal): SVG layer (`viewBox="0 0 340 510"`, `zIndex: 1`) drawing outer/inner inset borders, one of 5 layout headers (`royal-arch`, `botanical-frame`, `festive-garland`, `regal-monogram`, `modern-orbit`), and `BottomMotifSeal` at `cy = 472` (`lotus`, `peacock`, `lamps`, `rings`, `marigold`, `mandala`, or celestial stars).
  - `textSafeContainer` (`zIndex: 2`, `top: 50, bottom: 58, left: 28, right: 28`): Renders `VellureMark`, `hostLine`, `headline`, hairline diamond divider, `names` (`primaryName` & `secondaryName` with `&` or single honoree), `invitationLine`, `blessingLine`, details capsule (`dateLine`, `timeLine`, `venueLine`, `cityLine`), and `closingLine`.

Invitation editor date now comes from shared VellureDateField (CalendarModal), converted to existing long English display format; city/state uses VellureCityField. Invitation-specific supported template types and creative copy are a distinct generation capability, not arbitrary marketplace categories.
