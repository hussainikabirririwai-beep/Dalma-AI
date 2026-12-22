# DALMA Mobile

Flutter application foundation for Android and iOS.

## Included

- Shared semantic DALMA color tokens.
- Material 3 light and dark themes.
- System, Light and Dark appearance selection.
- Persisted appearance preference using `shared_preferences`.
- Initial DALMA app shell and theme selector.

## Brand notes

The app uses Deep Blue, Cyan and Purple as its primary brand accents. Light mode uses a Cream canvas and white surfaces. Dark mode uses a Dark Navy canvas and elevated navy surfaces. Gold is reserved for premium/reward accents; Maroon is reserved for cinematic/video contexts; Error Red is reserved for errors.

## Validation

GitHub Actions runs `flutter pub get` and `flutter analyze` for changes under `mobile/`. The theme should be visually checked on Android and iOS before release. The current home screen is a foundation placeholder, not the completed DALMA product UI.
