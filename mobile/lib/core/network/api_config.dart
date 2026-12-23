/// Base URL for the DALMA API.
///
/// Production is the safe default for installed builds. Local development can
/// override this with --dart-define=DALMA_API_BASE_URL=http://10.0.2.2:3000/api/v1.
const dalmaApiBaseUrl = String.fromEnvironment(
  'DALMA_API_BASE_URL',
  defaultValue: 'https://dalma-backend.vercel.app/api/v1',
);
