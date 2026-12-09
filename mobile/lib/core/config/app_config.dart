import 'package:flutter/foundation.dart';

/// Configuration centrale de l'application.
///
/// En mode debug, l'app pointe par défaut vers le backend local. Les builds
/// de release utilisent le backend de production.
///
/// Pour un téléphone physique, surcharger l'adresse au lancement :
///   flutter run --dart-define=API_BASE_URL=http://192.168.1.10:4000/api/v1
///
/// Adresses locales selon l'environnement :
/// - Web (Chrome, Edge...) : http://localhost:4000/api/v1 (même machine que
///   le backend, pas d'émulateur entre les deux).
/// - Émulateur Android : http://10.0.2.2:4000/api/v1 (10.0.2.2 pointe vers
///   le "localhost" de la machine hôte).
/// - Appareil physique (téléphone réel) : "localhost" et "10.0.2.2" ne
///   fonctionnent PAS — il faut l'adresse IP locale de la machine qui fait
///   tourner le backend (ex: http://192.168.1.10:4000/api/v1), et le
///   téléphone doit être sur le même réseau Wi-Fi.
class AppConfig {
  AppConfig._();

  static const String _override = String.fromEnvironment('API_BASE_URL');
  static const String _productionApiBaseUrl =
      'https://gestion-commerciale-backend.onrender.com/api/v1';
  static const String _localApiBaseUrl = 'http://localhost:4000/api/v1';
  static const String _androidEmulatorApiBaseUrl =
      'http://10.0.2.2:4000/api/v1';

  static String get apiBaseUrl {
    if (_override.isNotEmpty) return _override;
    if (kDebugMode) {
      if (kIsWeb) return _localApiBaseUrl;
      if (defaultTargetPlatform == TargetPlatform.android) {
        return _androidEmulatorApiBaseUrl;
      }
      // iOS physique, macOS, Linux, Windows : localhost n'est pas joignable
      // depuis un vrai appareil sans override --dart-define=API_BASE_URL.
      // On retombe sur la production pour éviter une app silencieusement cassée.
      return _productionApiBaseUrl;
    }
    return _productionApiBaseUrl;
  }

  // URL publique du frontend web de production (§ cahier des charges
  // "Système de notification de mise à jour", décidé en conversation) —
  // sert uniquement à construire le lien vers /telecharger ouvert dans le
  // navigateur externe du téléphone (jamais un appel API, juste une page à
  // afficher). Même mécanisme de surcharge que API_BASE_URL ci-dessus :
  //   flutter run --dart-define=FRONTEND_URL=http://192.168.1.10:5173
  static const String _frontendUrlOverride =
      String.fromEnvironment('FRONTEND_URL');
  static const String _productionFrontendUrl = 'https://gcguinee224.com';

  static String get frontendUrl {
    if (_frontendUrlOverride.isNotEmpty) return _frontendUrlOverride;
    return _productionFrontendUrl;
  }
}
