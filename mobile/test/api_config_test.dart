import 'package:dalma/core/network/api_config.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('uses the production DALMA API by default', () {
    expect(
      dalmaApiBaseUrl,
      'https://dalma-backend.vercel.app/api/v1',
    );
  });
}
