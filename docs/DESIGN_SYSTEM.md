# KALYPS Pro Design System

Status: IN PROGRESS

## Direction

KALYPS uses an original “Dark Signal Intelligence” visual direction: dark financial-terminal surfaces, precise typography, restrained cyan/violet signals, and evidence-first information hierarchy. Competitive products are references for quality and interaction expectations only; their identity and layouts are not copied.

## Initial tokens

| Purpose | Token |
| --- | --- |
| Background | `#07090D` |
| Deep surface | `#0B1018` |
| Elevated surface | `#111824` |
| Secondary surface | `#17212D` |
| Primary text | `#E9F0F7` |
| Secondary text | `#8B9AAA` |
| Muted text | `#718192` |
| Signal cyan | `#48E5FF` |
| Electric blue | `#557BFF` |
| Intelligence violet | `#9B78FF` |
| Positive | `#45D6A0` |
| Warning | `#FFB454` |
| Critical | `#FF5C75` |

Use color with text and shape; never rely on color alone for risk or status. Use tabular numerals and a monospaced face for identifiers and numeric metadata. Respect reduced-motion preferences.

The current token values and responsive styles are implemented in `src/styles.css`; muted text `#718192` measures 4.99:1 against the primary background `#07090D`. Several dense secondary labels still need a full WCAG contrast and typography pass.

## Foundation tokens

The stylesheet also defines spacing (`--space-1` through `--space-6`), radius, motion, elevation, and z-index tokens. Responsive breakpoints are currently 600px, 900px, 1150px, and 1500px; small-screen layout supports a 320px viewport. Typography and spacing adoption is incomplete, so the interface is not yet a fully standardized component system.
