package com.teenguardian

import android.text.InputType
import android.util.Log
import android.view.accessibility.AccessibilityNodeInfo
import java.util.LinkedList
import java.util.Queue
import java.util.regex.Pattern

data class CaptureResult(
    val text: String,
    val imageUrls: List<String>,
    val sourceApp: String,
    val capturedAt: Long
)

object ContentCaptureEngine {
    private const val TAG = "ContentCaptureEngine"
    private const val THROTTLE_MS = 500L
    private var lastCaptureTime = 0L
    private val urlPattern = Pattern.compile("https?://[^\\s]+")

    private val systemPackagePrefixes = setOf(
        "com.android.systemui",
        "com.android.settings",
        "com.android.launcher",
        "com.google.android",
        "android"
    )

    private val targetPackages = mapOf(
        "com.ss.android.ugc.aweme" to "tiktok",
        "com.xingin.xhs" to "xiaohongshu",
        "com.sina.weibo" to "weibo",
        "com.instagram.android" to "instagram"
    )

    fun shouldCapture(packageName: String?): Boolean {
        if (packageName == null) return false
        return packageName in targetPackages
    }

    fun isSystemPackage(packageName: String?): Boolean {
        if (packageName == null) return true
        return systemPackagePrefixes.any { packageName.startsWith(it) }
    }

    fun capture(root: AccessibilityNodeInfo?, packageName: String?): CaptureResult? {
        if (root == null || packageName == null) return null
        if (isSystemPackage(packageName)) return null
        if (!shouldCapture(packageName)) return null

        val now = System.currentTimeMillis()
        if (now - lastCaptureTime < THROTTLE_MS) return null
        lastCaptureTime = now

        val textParts = mutableListOf<String>()
        val imageUrls = mutableListOf<String>()
        val queue: Queue<AccessibilityNodeInfo> = LinkedList()
        queue.add(root)

        while (queue.isNotEmpty()) {
            val node = queue.poll() ?: continue
            try {
                val className = node.className?.toString() ?: ""

                if (className.contains("TextView") || className.contains("EditText")) {
                    val inputType = node.inputType
                    val isPassword = (inputType and InputType.TYPE_TEXT_VARIATION_PASSWORD) != 0 ||
                        (inputType and InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD) != 0 ||
                        (inputType and InputType.TYPE_TEXT_VARIATION_WEB_PASSWORD) != 0

                    if (!isPassword) {
                        node.text?.toString()?.trim()?.takeIf { it.isNotEmpty() }?.let { text ->
                            textParts.add(text)
                            imageUrls.addAll(extractUrls(text))
                        }
                    }
                }

                if (className.contains("ImageView")) {
                    node.contentDescription?.toString()?.trim()?.takeIf { it.isNotEmpty() }?.let { desc ->
                        imageUrls.addAll(extractUrls(desc))
                    }
                }

                for (i in 0 until node.childCount) {
                    node.getChild(i)?.let { queue.add(it) }
                }
            } catch (e: Exception) {
                Log.w(TAG, "Error processing node: ${e.message}")
            }
        }

        val sourceApp = targetPackages[packageName] ?: "unknown"

        return CaptureResult(
            text = textParts.joinToString(" "),
            imageUrls = imageUrls.distinct(),
            sourceApp = sourceApp,
            capturedAt = now
        )
    }

    private fun extractUrls(text: String): List<String> {
        val matcher = urlPattern.matcher(text)
        val urls = mutableListOf<String>()
        while (matcher.find()) {
            urls.add(matcher.group())
        }
        return urls
    }

    fun recycleTree(root: AccessibilityNodeInfo?) {
        if (root == null) return
        val queue: Queue<AccessibilityNodeInfo> = LinkedList()
        queue.add(root)
        while (queue.isNotEmpty()) {
            val node = queue.poll() ?: continue
            for (i in 0 until node.childCount) {
                node.getChild(i)?.let { queue.add(it) }
            }
            node.recycle()
        }
    }
}
