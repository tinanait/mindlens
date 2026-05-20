# Accessibility Service Disclosure

**App Name**: Teen Content Guardian (青少年内容守护者)
**Last Updated**: May 10, 2026

## Why We Need AccessibilityService

Teen Content Guardian uses Android's AccessibilityService to monitor screen content for the safety of teenage users. We read text displayed on screen when using social media apps to detect harmful content such as cyberbullying, violence, self-harm references, and explicit material.

The service runs passively in the background and only activates when the user is actively browsing content that may be unsafe for minors.

## What We Do

- Read on-screen text content to analyze for safety risks
- Present real-time warnings when harmful content is detected
- Provide parents with summarized notifications of detected incidents

## What We Do NOT Do

- We do **NOT** simulate clicks, taps, or any user interactions
- We do **NOT** modify or manipulate other applications
- We do **NOT** collect passwords, payment information, or credentials
- We do **NOT** record screen video or capture screenshots for storage
- We do **NOT** transmit personal identification information
- We do **NOT** serve advertisements or track user behavior for marketing

## User Control

- **Opt-in only**: AccessibilityService is disabled by default. Users must explicitly grant this permission through Android's system settings.
- **Revocable**: Users can disable the AccessibilityService at any time via Settings > Accessibility > Installed Apps.
- **No lock-in**: Disabling the service does not affect other functionality of the app.

## How It Works

1. When the user enables AccessibilityService, Teen Content Guardian monitors the active window for text content.
2. Text content is analyzed locally first using a local pre-screener.
3. If the local pre-screener flags content as potentially harmful, anonymized text is sent to an AI analysis service (OpenAI or Anthropic) for further evaluation.
4. Based on the analysis result, an interception overlay may be shown to the user.
5. Raw content is never stored persistently and is discarded immediately after analysis.

## Compliance Statement

This app uses AccessibilityService solely for user-aid purposes as defined by Google Play policies. The service helps protect minors from harmful online content and does not collect or store personal data. Our use of AccessibilityService is transparent, user-controlled, and limited to the specific safety monitoring purpose described above.
