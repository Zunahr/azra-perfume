---
name: "AZRA — Quiet Botanical Exhibition"
description: "Editorial minimalism and muted botanical environments for an independent niche fragrance house."
---

## Overview

AZRA is an independent niche fragrance house presented as a quiet, art-directed digital exhibition rather than a conventional online store. The design system balances generous gallery whitespace, expressive serif typography, and restrained muted botanical environments so the studio bottle photography remains the primary focal point.

- **Brand Personality:** Quiet, thoughtful, understated, confident.
- **Target Audience:** Fragrance collectors and discerning shoppers in Bangladesh and internationally, browsing in English or Bangla.
- **Design Style:** Artistic minimalism and editorial luxury — asymmetric compositions, pure studio photography with full bottle visibility (`object-fit: contain`), and subtle tonal transitions between muted botanical environments.

### Do's and Don'ts
- **Do** preserve complete bottle visibility (`object-fit: contain`) with natural aspect ratios; never crop caps, bases, or labels.
- **Do** keep product copy concise and factual; never invent scent notes, ingredients, longevity claims, or reviews.
- **Do** support full English and Bangla switching with appropriate line height and zero clipping.
- **Don't** add decorative botanical illustrations, leaf graphics, random geometric ornaments, or promotional discount badges.
- **Don't** use bright saturated colors, black-and-gold clichés, or `backdrop-blur` glassmorphism.

## Colors

The palette is built on a muted botanical foundation: warm ivory, muted olive, muted sage, warm stone, dusty rose, soft sand, and subtle charcoal.

- **Primary (`#424837`):** Deep muted olive used for primary actions, active states, and key emphasis.
- **Secondary (`#785651`):** Muted dusty rose-umber used for curated highlights and secondary accents.
- **Environment Surfaces:** Dedicated muted gallery backdrops for each fragrance and section (`env-ivory`, `env-olive`, `env-stone`, `env-rose`, `env-sage`, `env-sand`, `env-charcoal`).

```yaml
colors:
  env-ivory: "#F7F4EE"
  env-olive: "#EAECE4"
  env-stone: "#EDE7DE"
  env-rose: "#F2E5E2"
  env-sage: "#E4EAE4"
  env-sand: "#F3ECE0"
  env-charcoal: "#2B2A27"
  on-env-charcoal: "#F7F0E5"
  light:
    primary: "#424837"
    on-primary: "#FFFFFF"
    primary-container: "#5A604E"
    on-primary-container: "#D4DAC4"
    secondary: "#785651"
    on-secondary: "#FFFFFF"
    secondary-container: "#FDD0C8"
    on-secondary-container: "#795751"
    tertiary: "#404937"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#57614D"
    on-tertiary-container: "#D1DBC3"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F7F4EE"
    on-background: "#1E1B15"
    surface: "#F7F4EE"
    surface-dim: "#E0D9CE"
    surface-bright: "#FFF8F0"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FAF3E7"
    surface-container: "#F4EDE2"
    surface-container-high: "#EFE7DC"
    surface-container-highest: "#E9E2D7"
    on-surface: "#1E1B15"
    surface-variant: "#E3E3D9"
    on-surface-variant: "#464840"
    outline: "#76786F"
    outline-variant: "#C7C7BD"
    inverse-surface: "#333029"
    inverse-on-surface: "#F7F0E5"
    inverse-primary: "#C3C9B3"
  dark:
    primary: "#C3C9B3"
    on-primary: "#2D3223"
    primary-container: "#5A604E"
    on-primary-container: "#D4DAC4"
    secondary: "#E9BCB5"
    on-secondary: "#452925"
    secondary-container: "#61413C"
    on-secondary-container: "#D9AEA8"
    tertiary: "#C0CAB2"
    on-tertiary: "#2A3322"
    tertiary-container: "#57614D"
    on-tertiary-container: "#D1DBC3"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#16130D"
    on-background: "#E9E2D7"
    surface: "#16130D"
    surface-dim: "#16130D"
    surface-bright: "#3C3931"
    surface-container-lowest: "#100E08"
    surface-container-low: "#1E1B15"
    surface-container: "#221F19"
    surface-container-high: "#2D2A23"
    surface-container-highest: "#38342D"
    on-surface: "#E9E2D7"
    surface-variant: "#464840"
    on-surface-variant: "#C7C7BD"
    outline: "#909188"
    outline-variant: "#464840"
    inverse-surface: "#E9E2D7"
    inverse-on-surface: "#333029"
    inverse-primary: "#5B614F"
```

## Typography

**Gelasio** is used as the expressive serif for the AZRA wordmark, hero titles, section headings, and fragrance names. **Commissioner** is used as the clean humanist sans-serif for navigation, product descriptions, prices, and interactive controls. **Source Code Pro** is used for numeric indices and SKU/selection counters. Screens also load **Noto Serif Bengali** and **Hind Siliguri** for crisp Bangla rendering.

```yaml
typography:
  display-lg:
    fontFamily: "Gelasio"
    fontSize: 72px
    fontWeight: 500
    lineHeight: 76px
    letterSpacing: -1.5px
  display-lg-mobile:
    fontFamily: "Gelasio"
    fontSize: 32px
    fontWeight: 500
    lineHeight: 38px
    letterSpacing: -0.5px
  display-md:
    fontFamily: "Gelasio"
    fontSize: 48px
    fontWeight: 400
    lineHeight: 54px
    letterSpacing: -0.75px
  display-md-mobile:
    fontFamily: "Gelasio"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Gelasio"
    fontSize: 36px
    fontWeight: 400
    lineHeight: 42px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Gelasio"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 30px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Gelasio"
    fontSize: 24px
    fontWeight: 500
    lineHeight: 30px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Commissioner"
    fontSize: 20px
    fontWeight: 500
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Commissioner"
    fontSize: 18px
    fontWeight: 500
    lineHeight: 24px
    letterSpacing: 0.1px
  body-lg:
    fontFamily: "Commissioner"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Commissioner"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Commissioner"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.25px
  label-md:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.5px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.5px
```

## Layout & Spacing

Desktop uses an asymmetric 12-column editorial grid (`max-width: 1440px`, `48px` outer margins, `32px` gutters) with generous vertical section rhythm (`96px`–`128px`). Mobile (`360px`–`390px`) collapses to a single-column flow with `20px` outer margins and `24px` vertical card spacing, ensuring zero horizontal overflow and touch-friendly controls.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  section-lg: 96px
  page-margin: 24px
```

## Elevation & Depth

Depth is achieved through **tonal environment transitions** and **natural studio lighting** rather than heavy drop shadows or borders. Subtle ambient shadows (`0 20px 50px rgba(30, 27, 21, 0.06)`) anchor floating overlays and quick-view modals. Hairline dividers use `outline-variant` at low opacity.

## Shapes

Sharp architectural edges paired with gentle tactile softness on interactive controls. Product photography frames remain clean and unrounded (`none` / `sm`) to preserve studio gallery framing, while buttons and selection pills use subtle `sm` (`4px`) or `full` (`9999px`) radii.

```yaml
rounded:
  none: 0px
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Desktop delivers an immersive exhibition pace with scroll-triggered reveals, subtle parallax layers, and smooth studio-photo crossfades on hover. Mobile adapts to shorter, touch-friendly transitions and normal scrolling. All motion honors `prefers-reduced-motion` and animates only `transform` and `opacity`.

```yaml
motion:
  state-change:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  image-swap:
    duration: 420ms
    delay: 0ms
    timingFunction: cubic-bezier(0.25, 0.1, 0.25, 1)
  surface-enter:
    duration: 360ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Quiet, confident, understated. No exclamation marks, no hype, no fabricated claims.
- **Capitalisation:** Sentence case for descriptions and FAQs; uppercase `AZRA` for the wordmark; title case for fragrance names.
- **Pricing & Currency:** Always formatted as `Tk 399`, `Tk 749`, `Tk 1,049`, `Tk 1,649` with `tabular-nums`. Always note that delivery charges are extra.
- **Ordering:** Clear WhatsApp order actions that prepare the exact selection message for the customer to send.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Accordion** → `@components/accordion.html` — `accordion-single`, `accordion-group`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`

## Multi-Bottle Studio Compositions

- **10-Bottle Hero Arrangement:** All five fragrances in both 6ml and 10ml sizes are presented together as five paired studio groups in an asymmetric, staggered two-row gallery on desktop (and a staggered two-column arrangement on mobile), preserving full bottle visibility and generous negative space.
- **Dual-Size Pair Views:** Each fragrance card and initial Quick View state leads with its combined 6ml + 10ml studio composition (`*-comparison.jpg`) with subtle `6ml` and `10ml` labels beneath the bottles, while preserving all individual 6ml, 10ml, and original studio photographs for size selection and detail inspection.
- **Curated & Dynamic Combo Compositions:** `Oud Duo`, `Rose & Oud`, and `All 5` display coordinated multi-bottle studio compositions of their included fragrances, and `Pick Any 2` / `Pick Any 3` dynamically compose the selected bottles in their chosen sizes.

