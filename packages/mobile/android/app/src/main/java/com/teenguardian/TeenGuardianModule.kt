package com.teenguardian

import android.content.Context
import android.content.Intent
import android.provider.Settings
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule

class TeenGuardianModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext), ContentCaptureListener {

    init {
        TeenGuardianAccessibilityService.contentCaptureListener = this
    }

    override fun getName(): String = "TeenGuardian"

    override fun getConstants(): Map<String, Any> {
        return mapOf("SERVICE_NAME" to TeenGuardianAccessibilityService::class.java.name)
    }

    @ReactMethod
    fun isAccessibilityEnabled(promise: Promise) {
        try {
            val enabledServices = Settings.Secure.getString(
                reactApplicationContext.contentResolver,
                Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
            )
            val serviceName = TeenGuardianAccessibilityService::class.java.canonicalName
            promise.resolve(enabledServices?.contains(serviceName) == true)
        } catch (e: Exception) {
            promise.reject("ERROR", e.message)
        }
    }

    @ReactMethod
    fun openAccessibilitySettings(promise: Promise) {
        try {
            val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            reactApplicationContext.startActivity(intent)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("ERROR", e.message)
        }
    }

    @ReactMethod
    fun addListener(eventName: String) {
        // Required for RN NativeEventEmitter
    }

    @ReactMethod
    fun removeListeners(count: Int) {
        // Required for RN NativeEventEmitter
    }

    override fun onContentCaptured(result: CaptureResult) {
        val map = Arguments.createMap().apply {
            putString("text", result.text)
            putArray("imageUrls", Arguments.createArray().apply {
                result.imageUrls.forEach { pushString(it) }
            })
            putString("sourceApp", result.sourceApp)
            putDouble("capturedAt", result.capturedAt.toDouble())
        }

        reactApplicationContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit("onContentCaptured", map)
    }
}
