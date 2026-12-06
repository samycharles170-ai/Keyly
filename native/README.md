# Packaging Natif Keyly (Android APK & iOS IPA)

Un navigateur web ou une PWA ne peut pas remplacer le clavier système d'Android ou d'iOS pour des raisons de sécurité du système d'exploitation. Les fichiers de ce dossier contiennent le **vrai pont système et les vrais services clavier natifs** prêts à être compilés avec Capacitor / Android Studio / Xcode.

## 1. Compiler pour Android (APK)
1. Construire le frontend :
   ```bash
   npm install
   npm run build
   ```
2. Initialiser Capacitor Android :
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/android
   npx cap init Keyly com.keyly.keyboard --web-dir dist
   npx cap add android
   ```
3. Copier les fichiers du dossier `native/android/app/src/main/` dans `android/app/src/main/` :
   - `java/com/keyly/keyboard/KeylyKeyboardPlugin.kt`
   - `java/com/keyly/keyboard/KeylyInputMethodService.kt`
   - `res/xml/method.xml`
   - Fusionner les permissions et le `<service>` de `AndroidManifest.xml`.
4. Enregistrer `KeylyKeyboardPlugin::class.java` dans `MainActivity.kt` (`registerPlugin(KeylyKeyboardPlugin::class.java)`), puis lancer :
   ```bash
   npx cap open android
   ```
   L'application ouvrira alors **vraiment** les réglages clavier Android (`Settings.ACTION_INPUT_METHOD_SETTINGS`), la boîte système **Sélectionner le clavier** (`InputMethodManager.showInputMethodPicker()`), et demandera les autorisations Android natives.

## 2. Compiler pour iOS (Xcode)
1. Ajouter la plateforme iOS :
   ```bash
   npm install @capacitor/ios
   npx cap add ios
   ```
2. Dans Xcode, ajouter une cible **Custom Keyboard Extension** et copier `native/ios/KeyboardViewController.swift` et `native/ios/Info.plist` dans l'extension.
3. Ajouter `native/ios/KeylyKeyboardPlugin.swift` à la cible principale et activer l'**App Group** `group.com.keyly.keyboard` sur les deux cibles.
