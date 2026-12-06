package com.keyly.keyboard

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.inputmethodservice.InputMethodService
import android.os.Build
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.inputmethod.EditorInfo
import android.widget.Button
import android.widget.LinearLayout
import org.json.JSONObject

/**
 * Service clavier système réel Android (IME) pour Keyly.
 * Lit la configuration enregistrée par l'application (thème, disposition, arrondis) et saisit dans toutes les apps.
 */
class KeylyInputMethodService : InputMethodService() {

    private var rootLayout: LinearLayout? = null
    private var isUpper = true
    private var layoutMode = "keyly-azerty"
    private var boardRadiusDp = 18f
    private var keyRadiusDp = 6f
    private var isDark = false

    private val configReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            loadConfigFromPrefs()
            rebuildKeyboard()
        }
    }

    override fun onCreate() {
        super.onCreate()
        loadConfigFromPrefs()
        val filter = IntentFilter(KeylyKeyboardPlugin.ACTION_CONFIG_UPDATED)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(configReceiver, filter, Context.RECEIVER_NOT_EXPORTED)
        } else {
            registerReceiver(configReceiver, filter)
        }
    }

    override fun onDestroy() {
        unregisterReceiver(configReceiver)
        super.onDestroy()
    }

    override fun onCreateInputView(): View {
        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
        }
        rootLayout = container
        rebuildKeyboard()
        return container
    }

    override fun onStartInputView(info: EditorInfo?, restarting: Boolean) {
        super.onStartInputView(info, restarting)
        loadConfigFromPrefs()
        rebuildKeyboard()
    }

    private fun loadConfigFromPrefs() {
        val raw = getSharedPreferences(KeylyKeyboardPlugin.PREFS_NAME, Context.MODE_PRIVATE)
            .getString(KeylyKeyboardPlugin.KEY_CONFIG_JSON, null) ?: return
        try {
            val json = JSONObject(raw)
            layoutMode = json.optString("layout", "keyly-azerty")
            val themeId = json.optString("themeId", "classique-clair")
            isDark = themeId == "samsung-noir" || themeId == "noir-mat"
            val style = json.optJSONObject("styleConfig")
            if (style != null) {
                boardRadiusDp = style.optDouble("boardRadius", 18.0).toFloat()
                keyRadiusDp = style.optDouble("keyRadius", 6.0).toFloat()
            }
        } catch (_: Exception) {
        }
    }

    private fun dp(value: Float): Int =
        TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value, resources.displayMetrics).toInt()

    private fun rebuildKeyboard() {
        val root = rootLayout ?: return
        root.removeAllViews()
        root.setPadding(dp(6f), dp(8f), dp(6f), dp(10f))
        root.setBackgroundColor(if (isDark) Color.parseColor("#000000") else Color.parseColor("#D1D3D9"))

        val rows = if (layoutMode == "keyly-qwerty") {
            listOf(
                listOf("q", "w", "e", "r", "t", "y", "u", "i", "o", "p"),
                listOf("a", "s", "d", "f", "g", "h", "j", "k", "l"),
                listOf("SHIFT", "z", "x", "c", "v", "b", "n", "m", "DEL")
            )
        } else {
            listOf(
                listOf("a", "z", "e", "r", "t", "y", "u", "i", "o", "p"),
                listOf("q", "s", "d", "f", "g", "h", "j", "k", "l", "m"),
                listOf("SHIFT", "w", "x", "c", "v", "b", "n", "DEL")
            )
        }

        rows.forEach { row ->
            val rowView = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply { bottomMargin = dp(6f) }
            }
            row.forEach { key ->
                rowView.addView(createKeyButton(key))
            }
            root.addView(rowView)
        }

        val bottomRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER
        }
        bottomRow.addView(createKeyButton(",", weight = 1.2f, action = true))
        bottomRow.addView(createKeyButton("SPACE", weight = 5.5f, action = false))
        bottomRow.addView(createKeyButton(".", weight = 1.2f, action = true))
        bottomRow.addView(createKeyButton("SEND", weight = 2.0f, action = true))
        root.addView(bottomRow)
    }

    private fun createKeyButton(code: String, weight: Float = 1f, action: Boolean = false): Button {
        val isAction = action || code == "SHIFT" || code == "DEL" || code == "SEND"
        val bg = GradientDrawable().apply {
            cornerRadius = dp(keyRadiusDp).toFloat()
            setColor(
                when {
                    code == "SEND" -> Color.parseColor("#007AFF")
                    isAction -> Color.parseColor(if (isDark) "#19191B" else "#ADB3BC")
                    else -> Color.parseColor(if (isDark) "#2C2C2E" else "#FFFFFF")
                }
            )
        }

        val label = when (code) {
            "SHIFT" -> "Maj"
            "DEL" -> "⌫"
            "SPACE" -> if (layoutMode == "keyly-qwerty") "English" else "Français (FR)"
            "SEND" -> "↵"
            else -> if (isUpper && code.length == 1) code.uppercase() else code
        }

        return Button(this).apply {
            text = label
            isAllCaps = false
            background = bg
            setTextColor(
                if (code == "SEND" || isDark) Color.WHITE else Color.BLACK
            )
            setPadding(0, 0, 0, 0)
            layoutParams = LinearLayout.LayoutParams(0, dp(44f), weight).apply {
                marginStart = dp(2.5f)
                marginEnd = dp(2.5f)
            }
            setOnClickListener {
                val ic = currentInputConnection ?: return@setOnClickListener
                when (code) {
                    "SHIFT" -> {
                        isUpper = !isUpper
                        rebuildKeyboard()
                    }
                    "DEL" -> ic.deleteSurroundingText(1, 0)
                    "SPACE" -> ic.commitText(" ", 1)
                    "SEND" -> sendDefaultEditorAction(true)
                    else -> {
                        val out = if (isUpper) code.uppercase() else code
                        ic.commitText(out, 1)
                        if (isUpper) {
                            isUpper = false
                            rebuildKeyboard()
                        }
                    }
                }
            }
        }
    }
}
