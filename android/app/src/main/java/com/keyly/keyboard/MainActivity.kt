package com.keyly.keyboard

import android.graphics.Color
import android.os.Bundle
import androidx.core.view.WindowCompat
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(KeylyKeyboardPlugin::class.java)
        super.onCreate(savedInstanceState)

        // Configure clean white status & navigation bars with dark icons
        window.statusBarColor = Color.WHITE
        window.navigationBarColor = Color.WHITE
        WindowCompat.getInsetsController(window, window.decorView).apply {
            isAppearanceLightStatusBars = true
            isAppearanceLightNavigationBars = true
        }

        // Expose direct WebView fallback interface alongside Capacitor plugin
        bridge?.webView?.addJavascriptInterface(
            KeylyKeyboardPlugin.WebBridge(this),
            "KeylyNative"
        )
    }
}
