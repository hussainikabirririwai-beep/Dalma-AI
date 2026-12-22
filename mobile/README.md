# DALMA Mobile

Flutter application foundation for Android and iOS.

## Included

- Shared semantic DALMA color tokens.
- Material 3 light and dark themes.
- System, Light and Dark appearance selection.
- Persisted appearance preference using `shared_preferences`.
- DALMA D/ribbon/pixel brand mark (no play-triangle symbol).
- Initial app shell, theme selector and phone-verification screens.
- Backend OTP request and verification API calls; no client-side mock verification.

## Brand notes

The app uses Deep Blue, Cyan and Purple as its primary brand accents. Light mode uses a Cream canvas and white surfaces. Dark mode uses a Dark Navy canvas and elevated navy surfaces. Gold is reserved for premium/reward accents; Maroon is reserved for cinematic/video contexts; Error Red is reserved for errors.

## Authentication foundation

The entry screen offers Create account, Log in and Recover account routes. Each opens the phone verification UI and calls the NestJS OTP API.

The API base URL is configurable at build time with `DALMA_API_BASE_URL`. The default `http://10.0.2.2:3000/api/v1` is intended for an Android emulator. Set an appropriate reachable HTTPS URL for iOS simulators, physical devices and deployed builds.

Termii provider integration and server-side OTP lifecycle code are implemented and covered by mocked contract tests. Real SMS delivery and verification remain disabled until a non-production Termii account, approved Sender ID and secure credentials are configured. A verified phone number is not yet exchanged for a user session; account/session creation is a later authentication milestone.

## Validation

GitHub Actions runs Flutter dependency installation, static analysis, widget tests and an Android debug build. Appearance preference persistence and the DALMA logo's accessibility label are covered by tests. The Android and iOS scaffolds currently use the placeholder application/bundle identifier `com.example.dalma`; replace it with DALMA's final unique identifier before store submission. The iOS native project scaffold is generated separately; an iOS build still requires macOS/Xcode CI.

The current home screen is a foundation placeholder, not the completed DALMA product UI.
