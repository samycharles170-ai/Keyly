package com.keyly.keyboard

import android.Manifest
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.view.inputmethod.InputMethodManager
import android.webkit.JavascriptInterface
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import org.json.JSONObject

/**
 * Pont natif Android pour Keyly.
 * Compatible avec Capacitor (@CapacitorPlugin) et WebView classique (@JavascriptInterface window.KeylyNative).
 */
@CapacitorPlugin(name = "KeylyKeyboard")
class KeylyKeyboardPlugin : Plugin() {

    companion object {
        const val PREFS_NAME = "keyly_keyboard_prefs"
        const val KEY_CONFIG_JSON = "config_json"
        const val ACTION_CONFIG_UPDATED = "com.keyly.keyboard.CONFIG_UPDATED"
        private const val REQ_PERMISSIONS = 4201
    }

    private fun readSystemStatus(): JSONObject {
        val ctx = context
        val imm = ctx.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
        val imeClass = KeylyInputMethodService::class.java.name
        val pkgName = ctx.packageName

        val enabled = imm.enabledInputMethodList.any { info ->
            info.packageName == pkgName || info.serviceName == imeClass
        }

        val defaultIme = Settings.Secure.getString(
            ctx.contentResolver,
            Settings.Secure.DEFAULT_INPUT_METHOD
        ) ?: ""
        val selected = defaultIme.contains(pkgName) || defaultIme.contains("KeylyInputMethodService")

        val mediaPerm = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            Manifest.permission.READ_MEDIA_IMAGES
        } else {
            Manifest.permission.READ_EXTERNAL_STORAGE
        }
        val hasMedia = ContextCompat.checkSelfPermission(ctx, mediaPerm) == PackageManager.PERMISSION_GRANTED

        return JSONObject().apply {
            put("platform", "android")
            put("isNativeHost", true)
            put("isEnabledInSystem", enabled)
            put("isSelectedAsDefault", selected)
            put("hasFullAccessOrMedia", hasMedia)
        }
    }

    private fun requestRuntimePermissions(act: Activity): JSONObject {
        val perms = mutableListOf(Manifest.permission.RECORD_AUDIO)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            perms.add(Manifest.permission.READ_MEDIA_IMAGES)
        } else {
            perms.add(Manifest.permission.READ_EXTERNAL_STORAGE)
        }

        val missing = perms.filter {
            ContextCompat.checkSelfPermission(act, it) != PackageManager.PERMISSION_GRANTED
        }

        if (missing.isNotEmpty()) {
            ActivityCompat.requestPermissions(act, missing.toTypedArray(), REQ_PERMISSIONS)
        }

        return JSONObject().apply {
            put("isNativeHost", true)
            put("mediaGranted", missing.isEmpty())
            put(
                "audioGranted",
                ContextCompat.checkSelfPermission(act, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED
            )
        }
    }

    @PluginMethod
    fun getStatus(call: PluginCall) {
        val status = readSystemStatus()
        call.resolve(JSObject.fromJSONObject(status))
    }

    @PluginMethod
    override fun requestPermissions(call: PluginCall) {
        val act = activity
        if (act == null) {
            call.reject("Activity unavailable")
            return
        }
        val res = requestRuntimePermissions(act)
        call.resolve(JSObject.fromJSONObject(res))
    }

    @PluginMethod
    fun openInputMethodSettings(call: PluginCall) {
        val intent = Intent(Settings.ACTION_INPUT_METHOD_SETTINGS).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
        call.resolve(JSObject().put("opened", true))
    }

    @PluginMethod
    fun showInputMethodPicker(call: PluginCall) {
        val act = activity
        if (act == null) {
            call.reject("Activity unavailable")
            return
        }
        act.runOnUiThread {
            val imm = context.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
            imm.showInputMethodPicker()
            call.resolve(JSObject().put("opened", true))
        }
    }

    @PluginMethod
    fun saveConfig(call: PluginCall) {
        val json = call.getString("configJson") ?: "{}"
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_CONFIG_JSON, json)
            .apply()
        val intent = Intent(ACTION_CONFIG_UPDATED).apply {
            setPackage(context.packageName)
        }
        context.sendBroadcast(intent)
        call.resolve()
    }

    @PluginMethod
    fun openExternalUrl(call: PluginCall) {
        val url = call.getString("url")?.trim()
        if (url.isNullOrEmpty()) {
            call.reject("URL manquante")
            return
        }
        try {
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url)).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
            call.resolve(JSObject().put("opened", true))
        } catch (e: Exception) {
            call.reject("Impossible d'ouvrir le lien: ${e.message}")
        }
    }

    /**
     * Interface WebView directe : webView.addJavascriptInterface(WebBridge(activity), "KeylyNative")
     */
    class WebBridge(private val activity: Activity) {
        @JavascriptInterface
        fun getStatus(): String {
            val imm = activity.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
            val pkg = activity.packageName
            val enabled = imm.enabledInputMethodList.any { it.packageName == pkg }
            val defaultIme = Settings.Secure.getString(
                activity.contentResolver,
                Settings.Secure.DEFAULT_INPUT_METHOD
            ) ?: ""
            val selected = defaultIme.contains(pkg)
            val mediaPerm = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                Manifest.permission.READ_MEDIA_IMAGES
            } else {
                Manifest.permission.READ_EXTERNAL_STORAGE
            }
            val hasMedia = ContextCompat.checkSelfPermission(activity, mediaPerm) == PackageManager.PERMISSION_GRANTED
            return JSONObject().apply {
                put("platform", "android")
                put("isNativeHost", true)
                put("isEnabledInSystem", enabled)
                put("isSelectedAsDefault", selected)
                put("hasFullAccessOrMedia", hasMedia)
            }.toString()
        }

        @JavascriptInterface
        fun requestPermissions(): String {
            val perms = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                arrayOf(Manifest.permission.READ_MEDIA_IMAGES, Manifest.permission.RECORD_AUDIO)
            } else {
                arrayOf(Manifest.permission.READ_EXTERNAL_STORAGE, Manifest.permission.RECORD_AUDIO)
            }
            ActivityCompat.requestPermissions(activity, perms, REQ_PERMISSIONS)
            val mediaPerm = perms[0]
            val mediaGranted = ContextCompat.checkSelfPermission(activity, mediaPerm) == PackageManager.PERMISSION_GRANTED
            val audioGranted = ContextCompat.checkSelfPermission(activity, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED
            return JSONObject()
                .put("isNativeHost", true)
                .put("mediaGranted", mediaGranted)
                .put("audioGranted", audioGranted)
                .toString()
        }

        @JavascriptInterface
        fun openInputMethodSettings(): Boolean {
            val intent = Intent(Settings.ACTION_INPUT_METHOD_SETTINGS).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            activity.startActivity(intent)
            return true
        }

        @JavascriptInterface
        fun showInputMethodPicker(): Boolean {
            activity.runOnUiThread {
                val imm = activity.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
                imm.showInputMethodPicker()
            }
            return true
        }

        @JavascriptInterface
        fun saveConfig(configJson: String) {
            activity.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                .edit()
                .putString(KEY_CONFIG_JSON, configJson)
                .apply()
            val intent = Intent(ACTION_CONFIG_UPDATED).apply {
                setPackage(activity.packageName)
            }
            activity.sendBroadcast(intent)
        }
    }
}
