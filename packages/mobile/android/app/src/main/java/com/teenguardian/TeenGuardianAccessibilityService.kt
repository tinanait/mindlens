package com.teenguardian

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.AccessibilityServiceInfo
import android.util.Log
import android.view.accessibility.AccessibilityEvent

interface ContentCaptureListener {
    fun onContentCaptured(result: CaptureResult)
}

class TeenGuardianAccessibilityService : AccessibilityService() {
    companion object {
        private const val TAG = "TeenGuardianA11y"
        var isRunning = false
            private set
        var contentCaptureListener: ContentCaptureListener? = null
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        isRunning = true
        Log.d(TAG, "AccessibilityService connected")

        val info = AccessibilityServiceInfo().apply {
            eventTypes = AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED or
                         AccessibilityEvent.TYPE_VIEW_TEXT_CHANGED or
                         AccessibilityEvent.TYPE_VIEW_SCROLLED
            feedbackType = AccessibilityServiceInfo.FEEDBACK_GENERIC
            notificationTimeout = 500
        }
        serviceInfo = info
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null) return

        val eventType = event.eventType
        if (eventType != AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED &&
            eventType != AccessibilityEvent.TYPE_VIEW_TEXT_CHANGED) {
            return
        }

        val packageName = event.packageName?.toString()
        if (!ContentCaptureEngine.shouldCapture(packageName)) return

        val root = rootInActiveWindow ?: event.source ?: return
        val result = ContentCaptureEngine.capture(root, packageName)
        if (result != null) {
            contentCaptureListener?.onContentCaptured(result)
        }
        ContentCaptureEngine.recycleTree(root)
    }

    override fun onInterrupt() {
        Log.d(TAG, "AccessibilityService interrupted")
        isRunning = false
    }

    override fun onDestroy() {
        super.onDestroy()
        isRunning = false
        contentCaptureListener = null
        Log.d(TAG, "AccessibilityService destroyed")
    }
}
