import Foundation
import UIKit
import Photos
import Capacitor

/**
 * Pont natif iOS pour Keyly.
 * Ouvre les réglages système iOS, demande l'accès galerie/accès complet et synchronise la config via App Group.
 */
@objc(KeylyKeyboardPlugin)
public class KeylyKeyboardPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "KeylyKeyboardPlugin"
    public let jsName = "KeylyKeyboard"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getStatus", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "requestPermissions", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openInputMethodSettings", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "showInputMethodPicker", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "saveConfig", returnType: CAPPluginReturnPromise),
    ]

    static let appGroupId = "group.com.keyly.keyboard"
    static let configKey = "keyly_config_json"

    @objc func getStatus(_ call: CAPPluginCall) {
        let defaults = UserDefaults.standard
        let activeKeyboards = defaults.stringArray(forKey: "AppleKeyboards") ?? []
        let bundlePrefix = Bundle.main.bundleIdentifier ?? "com.keyly.keyboard"
        let isEnabled = activeKeyboards.contains { $0.hasPrefix(bundlePrefix) }

        let photoStatus = PHPhotoLibrary.authorizationStatus(for: .readWrite)
        let hasMedia = photoStatus == .authorized || photoStatus == .limited

        call.resolve([
            "platform": "ios",
            "isNativeHost": true,
            "isEnabledInSystem": isEnabled,
            "isSelectedAsDefault": isEnabled,
            "hasFullAccessOrMedia": hasMedia,
        ])
    }

    @objc func requestPermissions(_ call: CAPPluginCall) {
        PHPhotoLibrary.requestAuthorization(for: .readWrite) { status in
            let granted = status == .authorized || status == .limited
            call.resolve([
                "isNativeHost": true,
                "mediaGranted": granted,
                "audioGranted": true,
            ])
        }
    }

    @objc func openInputMethodSettings(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let url = URL(string: UIApplication.openSettingsURLString) else {
                call.resolve(["opened": false])
                return
            }
            UIApplication.shared.open(url, options: [:]) { success in
                call.resolve(["opened": success])
            }
        }
    }

    @objc func showInputMethodPicker(_ call: CAPPluginCall) {
        // Sur iOS, le changement de clavier système passe par le bouton Globe du clavier ou Réglages > Clavier
        openInputMethodSettings(call)
    }

    @objc func saveConfig(_ call: CAPPluginCall) {
        let json = call.getString("configJson") ?? "{}"
        if let shared = UserDefaults(suiteName: KeylyKeyboardPlugin.appGroupId) {
            shared.set(json, forKey: KeylyKeyboardPlugin.configKey)
        }
        call.resolve()
    }
}
