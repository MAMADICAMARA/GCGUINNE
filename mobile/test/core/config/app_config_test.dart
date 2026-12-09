import 'package:flutter_test/flutter_test.dart';
import 'package:gestion_commerciale_mobile/core/config/app_config.dart';

void main() {
  group('AppConfig', () {
    test('apiBaseUrl is non-empty string', () {
      expect(AppConfig.apiBaseUrl, isNotEmpty);
    });

    test('apiBaseUrl starts with http', () {
      expect(AppConfig.apiBaseUrl, startsWith('http'));
    });

    test('frontendUrl is non-empty string', () {
      expect(AppConfig.frontendUrl, isNotEmpty);
    });

    test('frontendUrl starts with http', () {
      expect(AppConfig.frontendUrl, startsWith('http'));
    });

    // Structural invariant: in release mode (no kDebugMode, no override),
    // the URL should point to the production host.
    // We can verify the production constant indirectly via apiBaseUrl in test
    // mode (kDebugMode=true in flutter_test → returns local URL, never null).
    test('apiBaseUrl does not contain spaces', () {
      expect(AppConfig.apiBaseUrl, isNot(contains(' ')));
    });

    test('frontendUrl does not contain spaces', () {
      expect(AppConfig.frontendUrl, isNot(contains(' ')));
    });
  });
}
