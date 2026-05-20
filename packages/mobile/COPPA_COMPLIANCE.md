# COPPA Compliance Documentation

**App Name**: Teen Content Guardian (青少年内容守护者)
**Last Updated**: May 10, 2026

## 1. Target Audience

| Category | Detail |
|----------|--------|
| Age range | 13-17 years old |
| Platform | Android |
| Geographic scope | Global (primary: China, US) |
| App category | Safety / Parental Controls |

Teen Content Guardian is designed for teenage users and their parents. The app's core purpose is to protect minors from harmful online content.

## 2. Data Collection Practices

We collect **no personal information** from children:

| Data type | Collected | Purpose |
|-----------|-----------|---------|
| Name | No | N/A |
| Email address | No | N/A |
| Phone number | No | N/A |
| Physical address | No | N/A |
| Device ID | No | N/A |
| Location data | No | N/A |
| Photos / camera | No | N/A |
| Microphone / audio | No | N/A |
| Contacts | No | N/A |
| Persistent identifiers | No | N/A |
| On-screen text content | Yes* | Safety analysis only |

*On-screen text is processed ephemerally in memory and immediately discarded after analysis. It is never stored to disk or transmitted with any user-identifying information.

## 3. Behavioral Advertising

- **No behavioral advertising**: Teen Content Guardian does not display any advertisements.
- **No profiling**: We do not build user profiles for marketing or advertising purposes.
- **No data sharing with advertisers**: We do not share any data with advertising networks or data brokers.

## 4. Social Features

- **No social features**: The app does not include comments, direct messaging, public profiles, forums, friend lists, or any user-to-user communication features.
- **No public content**: Users cannot post or share content within the app.

## 5. Parental Consent Mechanism

Teen Content Guardian implements parental consent through the following mechanisms:

1. **First-launch consent screen**: Upon first launch, the app displays a privacy and safety notice. Parental acknowledgment is required before use.
2. **Parent notification on first intercept**: When the app detects its first piece of harmful content, a notification is sent to the parent's device. This serves as an implicit consent mechanism — the parent is made aware of the app's active monitoring.
3. **Settings access**: Parents can configure sensitivity levels, review history, and disable notifications at any time through the app settings (accessible via a PIN or parent gate in production).

## 6. Data Retention and Deletion

| Data type | Retention period | Deletion method |
|-----------|-----------------|-----------------|
| Captured text content | Session only (seconds) | Automatically discarded from memory |
| Intercept history | Session only | Cleared on app close |
| App preferences (local) | Until uninstall | Cleared on uninstall |
| FCM push token | Until disabled | Removed when notifications are turned off |

Since we collect no persistent personal information, there is no stored data to delete upon parent request. Uninstalling the app removes all locally stored preferences.

## 7. Compliance with Applicable Laws

### United States — COPPA
- We provide clear notice of our data practices in this document and the in-app privacy notice.
- We obtain parental consent through the notification mechanism described above.
- We do not condition a child's participation on disclosing more information than is reasonably necessary.
- We maintain reasonable procedures to protect the confidentiality and security of any information collected.

### China — PIPL (个人信息保护法)
- We comply with PIPL requirements for processing minors' personal information.
- We provide transparent notice in Chinese (see privacy-policy.md).
- We obtain parent consent for data processing activities.
- Minimal data collection principle is strictly followed.

### EU — GDPR / UK — DPA 2018
- The app does not target EU users specifically but is compliant with GDPR principles:
  - Data minimization
  - Purpose limitation
  - Storage limitation
  - Integrity and confidentiality
- No user account or consent management is needed since no personal data is collected.

## 8. Contact Information

For privacy-related inquiries:
- Email: privacy@teenguardian.app
- Data Protection Officer: dpo@teenguardian.app

## 9. Changes to This Document

We will update this document as needed to reflect changes in our data practices or applicable regulations. Material changes will be communicated through the app.
