import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:gestion_commerciale_mobile/core/auth/quick_unlock_service.dart';

void main() {
  // Required so MethodChannel is available without a running app
  TestWidgetsFlutterBinding.ensureInitialized();

  // Stub the local_auth MethodChannel to simulate an unsupported device
  // (no biometric hardware in the test environment).
  const channel = MethodChannel('plugins.flutter.io/local_auth');

  setUp(() {
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
        .setMockMethodCallHandler(channel, (MethodCall call) async {
      switch (call.method) {
        case 'isDeviceSupported':
          return false;
        case 'authenticate':
          return false;
        default:
          return null;
      }
    });
  });

  tearDown(() {
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
        .setMockMethodCallHandler(channel, null);
  });

  group('QuickUnlockService', () {
    test('isDeviceSupported returns a bool (never throws)', () async {
      const service = QuickUnlockService();
      final result = await service.isDeviceSupported();
      expect(result, isA<bool>());
    });

    test('authenticate returns a bool (never throws)', () async {
      const service = QuickUnlockService();
      final result = await service.authenticate('Test reason');
      expect(result, isA<bool>());
    });

    test('isDeviceSupported returns false when device has no biometrics', () async {
      const service = QuickUnlockService();
      final result = await service.isDeviceSupported();
      expect(result, isFalse);
    });

    test('authenticate returns false when device has no biometrics', () async {
      const service = QuickUnlockService();
      final result = await service.authenticate('Test');
      expect(result, isFalse);
    });
  });
}
