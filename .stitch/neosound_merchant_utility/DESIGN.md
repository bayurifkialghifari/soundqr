---
name: NeoSound Merchant Utility
colors:
  surface: '#f8f9fa'
  surface-dim: '#d9dadb'
  surface-bright: '#f8f9fa'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f4f5'
  surface-container: '#edeeef'
  surface-container-high: '#e7e8e9'
  surface-container-highest: '#e1e3e4'
  on-surface: '#191c1d'
  on-surface-variant: '#45464c'
  inverse-surface: '#2e3132'
  inverse-on-surface: '#f0f1f2'
  outline: '#76777d'
  outline-variant: '#c6c6cd'
  surface-tint: '#575e70'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#141b2b'
  on-primary-container: '#7d8497'
  inverse-primary: '#c0c6db'
  secondary: '#546500'
  on-secondary: '#ffffff'
  secondary-container: '#ccf21a'
  on-secondary-container: '#596c00'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#002113'
  on-tertiary-container: '#009668'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dce2f7'
  primary-fixed-dim: '#c0c6db'
  on-primary-fixed: '#141b2b'
  on-primary-fixed-variant: '#404758'
  secondary-fixed: '#ccf21a'
  secondary-fixed-dim: '#b2d400'
  on-secondary-fixed: '#181e00'
  on-secondary-fixed-variant: '#3f4c00'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
  background: '#f8f9fa'
  on-background: '#191c1d'
  surface-variant: '#e1e3e4'
typography:
  headline-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 36px
    fontWeight: '800'
    lineHeight: 44px
    letterSpacing: -0.03em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  amount-display:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '800'
    lineHeight: 40px
    letterSpacing: -0.02em
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '500'
    lineHeight: 24px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
  label-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 18px
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '700'
    lineHeight: 14px
    letterSpacing: 0.04em
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  gutter: 1rem
  margin: 1.25rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.25rem
  space-xl: 1.75rem
---

## Brand & Style
The design system establishes a high-performance merchant utility and ambient auditory bridge for QRIS payment announcements. Blending modern neobank sophistication with utilitarian reliability, the interface is engineered for bustling retail environments where instant cognitive clarity and auditory confirmation are mission-critical.

The visual style embraces modern minimalism with hyper-refined tactile elements:
- Ultra-clean canvas layering using warm, breathable off-white backdrops (#F8F9FA) paired with floating pure white modular surface cards (#FFFFFF).
- High-visibility tactile accents powered by high-voltage neon lime (#D2F824), used strategically for active real-time status monitors, soundwave indicators, and key operational confirmations.
- Deep, assertive carbon typography (#111827) and crisp structural dividers that project security, financial accuracy, and contemporary European fintech polish.
- Generous, organic corner curves (pill and capsule profiles) that feel friendly, soft, and distinctly modern.

## Colors
The color palette creates crisp foreground contrast over an airy, muted base. Primary actions and foundational layouts leverage the authoritative weight of near-black carbon, accented by luminous electric lime for immediate live-state feedback.

- **Primary (`#111827`)**: Deep carbon ink used for high-emphasis typography, primary pill buttons, selected navigation states, and primary card accents.
- **Secondary (`#D2F824`)**: Vibrant neon lime accent. Dedicated to high-attention states: live TTS audio playback waveforms, active Bluetooth soundbox connections, and real-time payment success highlights.
- **Tertiary (`#10B981`)**: Financial green. Reserved strictly for positive QRIS payment deltas, confirmed settlement badges, and verified webhook indicators.
- **Neutral (`#F8F9FA`)**: Canvas base tone. Delivers warm off-white contrast against pure white cards (`#FFFFFF`) without the clinical glare of pure gray.
- **Muted Border (`#F0F2F5`)**: Structural edge separator that provides hairline definition across cards and nested utility rows.
- **Subtle Text (`#6B7280` / `#9CA3AF`)**: Balanced mid-tone slate for secondary metadata, timestamps, and payment network IDs.

## Typography
Plus Jakarta Sans is utilized uniformly across all roles to ensure geometric balance, modern rounded terminals, and clear character distinction. 

- **Numerical Hierarchy**: Dynamic QRIS transaction amounts and settlement tallies utilize `amount-display` and `headline-xl` with tight character spacing (`-0.02em` to `-0.03em`) for instant legibility in high-pace retail environments.
- **Section Headers**: `headline-md` and `headline-sm` deliver compact, punchy card labels and section anchors.
- **System Labels**: `label-md` and `label-sm` govern status pills, device connectivity chips (e.g., "BT CONNECTED", "TTS READY"), and meta tags with slightly opened letter spacing for high-density comprehension.

## Layout & Spacing
The layout adheres to a single-column, thumb-driven mobile flow designed specifically for handheld merchant operational efficiency:

- **Grid & Safe Margins**: Standard horizontal outer padding of `1.25rem` (20px) ensures cards sit comfortably within modern edge-to-edge mobile viewports.
- **Component Breathing Room**: Vertical cadence utilizes `space-md` (16px) between cohesive card modules and `space-xl` (28px) between independent merchant sections (e.g., Live Soundbox Status vs. Recent Transactions).
- **Nested Density**: Dense utility groupings within transaction cards and device configuration lists adhere to `space-sm` (8px) and `space-md` (16px) internal padding, preserving a clean neobank look without unnecessary bulk.

## Elevation & Depth
The system avoids harsh drop shadows in favor of a calm, pillowy, multi-tiered ambient lighting model:

- **Base Layer (Level 0)**: The off-white background canvas (`#F8F9FA`).
- **Primary Card Surface (Level 1)**: Pure white containers (`#FFFFFF`) with a delicate hairline border (`1px solid #F0F2F5`) and an ultra-soft, diffused shadow: `0 4px 20px -2px rgba(17, 24, 39, 0.04)`.
- **Floating Modals & Active Soundbox Hubs (Level 2)**: Elevated operational surfaces, soundbox volume sheets, and quick-action sheets use `0 12px 32px -4px rgba(17, 24, 39, 0.08)`.
- **Interactive Focus States**: Buttons and actionable rows depress subtly on touch with a scale transform down to `0.98`, enhancing tactile feedback.

## Shapes
The design system enforces a pillowy, highly organic geometry characteristic of contemporary fintech interfaces:

- **Major Surfaces & Cards**: Styled with an expressive `24px` to `28px` corner radius, creating friendly structural segments.
- **Action Buttons & Chips**: Fully pill-shaped (`rounded-full` / `9999px`) for buttons, status indicators, and notification categories.
- **Nested List Rows & Sub-cards**: Rounded at `16px` to harmonize smoothly within the larger parent container radius.
- **Device Avatar & TTS Icons**: Encased in smooth rounded rectangles (`14px` - `16px`) or perfect circles.

## Components

### Buttons
- **Primary Action**: Solid `#111827` fill, white typography (`#FFFFFF`), full pill shape (`rounded-full`), `48px` minimum height, tactile press feedback (`scale: 0.98`).
- **Accent Utility**: Solid vibrant lime `#D2F824` fill with dark `#111827` text, used for primary audio triggers ("Test TTS Voice", "Pair Soundbox").
- **Secondary / Ghost**: Pure white background with hairline border `#F0F2F5` and dark text `#111827`.

### Soundbox Status & TTS Indicators
- **Connection Pill**: High-contrast indicator featuring a dynamic pulsing dot (solid lime `#D2F824` or emerald `#10B981` when bridge is active).
- **TTS Audio Visualizer**: A 4-bar animated soundwave widget nested in a pill container with a `#111827` background and glowing `#D2F824` frequency bars.

### Transaction & Notification Cards
- Modular pure white cards (`#FFFFFF`) containing transaction time, bank/e-wallet source icon, customer masked ID, and formatted QRIS settlement amount (`amount-display` or `headline-md`).
- Quick-action swipe states for manual voice replay of any incoming transaction.

### Toggle Switches & Utility Controls
- **Toggle Track**: `52px` wide by `32px` tall, filled with `#E5E7EB` in off-state and deep `#111827` or vivid `#D2F824` when armed.
- **Toggle Knob**: Crisp pure white circle with soft ambient elevation, smoothly translating 20px horizontally.

### Bottom Navigation Bar
- Floating rounded bar or seamless frosted surface with minimal line icons (`24px`). Active tab indicated by a solid dark carbon pill backplate or vibrant dot indicator.