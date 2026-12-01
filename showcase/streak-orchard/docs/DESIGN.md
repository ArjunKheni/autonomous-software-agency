# Design: Streak Orchard

*Roles: `des-formula-selector`, `des-ui-design-lead`, `des-ui-designer`, `des-accessibility-auditor`, `des-contrast-and-token-verifier`.*

## Formulas (chosen by the agency's selector from the app's category and keywords)
`python3 -c "from orchestrator import design; ..."` returned **Playful Progress** (primary) and **Calm and Breathing Space** (secondary).

| Principle borrowed | Where it shows up |
|---|---|
| Tiny daily wins, ethical engagement | one big check button per habit; no guilt copy, no streak-loss warnings |
| Chunky, tactile controls | 52dp round check button with a springy pop |
| Celebrate gently, fail softly | a missed day just lets the tree rest; "Quiet numbers. No pressure." |
| Slow, soft, spacious | warm sunrise sky and rolling hills behind the orchard, generous spacing |
| One clear action per screen | a single "+" on Today; nothing else competes |

Principles only: no brand colours, fonts, logos or screens are copied.

## Tokens
| Token | Light | Dark |
|---|---|---|
| background | `#FFFFFF` | `#131F24` |
| surface | `#F7F7F7` | `#1F2C34` |
| text | `#3C3C3C` | `#F1F7FB` |
| muted text | `#5E5E5E` | `#A6B5BD` |
| primary | `#58CC02` | `#58CC02` |
| on-primary | `#10290A` | `#10290A` |
| secondary (text accents) | `#2F7D00` | `#7EE02F` |
| orchard sky | `#FFF1E6` to `#FFFAF5` | `#1B1A2E` to `#2E2C52` |

Four tree species: apple (green, red fruit), blueberry (blue), pear (amber), plum (violet).

## Contrast: measured with the agency's `wcag-check` skill
| Pair | Ratio | AA text |
|---|---:|---|
| text on background, light | 11.03 | pass |
| text on surface, light | 10.30 | pass |
| muted on surface, light | 6.05 | pass |
| secondary on surface, light | 4.83 | pass |
| on-primary on primary (both modes) | 7.48 | pass |
| text on background, dark | 15.56 | pass |
| muted on surface, dark | 6.79 | pass |
| secondary on surface, dark | 8.58 | pass |

## Screens and states
- **Today**: date, headline, orchard card, habit cards. Empty state "Nothing planted yet" with a button.
- **Orchard**: large orchard plus each habit's species, stage and days to the next stage.
- **Progress**: three quiet totals and a 5-week heat map per habit.
- **Plant a habit** dialog: name (40 max) and a species picker.

## Motion
Spring pop on check-in; slow canopy sway (3.4 s ease in-out); no flashing. The sway is ambient and small.

## Accessibility
44dp+ targets (check button 52dp); contentDescription, role and state on every control; the orchard has a spoken summary ("Your orchard with 3 trees"); colour is never the only signal (check mark, "Done today" state, text streaks); both themes follow the system.

## Hand-off
```
DONE: tokens, screens, states, accessibility notes; all pairs pass AA
ARTIFACTS: docs/DESIGN.md, app/src/main/java/.../ui/Theme.kt
RISKS: the orchard is code-drawn, so very large font scales should be checked on device
NEXT OWNER: mob-cross-platform-lead (implementation)
```
