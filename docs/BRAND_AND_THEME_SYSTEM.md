# DALMA Brand and Theme System

## Brand direction

DALMA is a premium AI creative and intelligence platform. The brand should feel modern, confident, clear and creative—not crowded.

- Primary emblem: the DALMA ribbon-style **D** with the pixel-square accents.
- Remove the play-triangle from inside the D emblem. The emblem must remain recognizable without a media-play symbol.
- Wordmark: DALMA.
- Brand line: **CREATE • EDIT • LEARN • GROW**
- Supporting tagline: **YOUR AI CREATIVE PARTNER**

## Brand palette

| Token | Hex | Intended use |
|---|---|---|
| Deep Blue | `#145BFF` | Primary brand/action foundation |
| Electric Blue | `#087BFF` | Gradients, selected states and emphasis |
| Cyan | `#08D9E8` | AI activity, highlights and focus |
| Purple | `#762BFF` | Creative accents and gradient endpoint |
| Gold | `#F2C14E` | Premium highlights and rewards |
| Cream | `#F7F4EC` | Light theme canvas |
| Dark Navy | `#070B1C` | Dark theme canvas |
| Near Black | `#03050D` | Dark surfaces |
| Maroon | `#6F183D` | Cinematic/video-only accent |
| Error Red | `#D92D3A` | Errors and destructive warnings only |

Use a restrained cyan → blue → purple gradient for the emblem and selected creative surfaces. Gold must remain an accent, not a competing primary color.

## Dark theme

- App background: Dark Navy `#070B1C`.
- Elevated surfaces: `#10172B` and `#151E36`.
- Primary text: `#F7F8FC`.
- Secondary text: `#AAB5CC`.
- Primary actions: Deep/Electric Blue.
- AI-active and focus indicators: Cyan.
- Creative highlights: Purple.
- Borders: low-contrast blue-gray; avoid excessive neon glow.
- Maroon is reserved for cinematic/video contexts.

## Light theme

- App background: Cream `#F7F4EC`.
- Cards/surfaces: `#FFFFFF`.
- Primary text: `#10172B`.
- Secondary text: `#596579`.
- Primary actions: Deep Blue.
- AI-active and focus indicators: Cyan with sufficient contrast.
- Creative highlights: Purple.
- Borders: soft neutral `#E5E7EB`.
- Gold is used sparingly for premium/reward states.

## Theme behavior

- Provide System, Light and Dark options.
- Persist the user's explicit choice locally on the client.
- System follows the operating-system appearance until the user chooses Light or Dark.
- Apply the same semantic color tokens across chat, creative studio, video, library, business, wallet and settings.
- Never communicate status by color alone; pair status colors with labels/icons.
- Maintain accessible text contrast, visible keyboard focus and readable disabled states.
- Avoid hard-coded colors inside individual screens; use semantic theme tokens.

## Flutter implementation map

Recommended files:
- `mobile/lib/core/theme/dalma_colors.dart`
- `mobile/lib/core/theme/dalma_theme.dart`
- `mobile/lib/core/theme/theme_controller.dart`

The implementation should expose a shared `ThemeMode` setting and light/dark `ThemeData` definitions. Do not claim theme implementation is complete until the Flutter app shell exists and both themes are rendered and checked on representative screens.

## Asset handling

Keep the approved master logo as a clean transparent vector (SVG) where possible, plus PNG exports for app icon and platform-specific launch assets. The logo asset should be reviewed for clean edges and correct spelling before it is treated as production-ready. Do not use a poster/mockup as the app's logo file.
