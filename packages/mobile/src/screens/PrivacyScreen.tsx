import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  BackHandler,
  ScrollView,
  Linking,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, spacing, typography, radii } from '../theme';

const PRIVACY_ACCEPTED_KEY = '@teen_guardian/privacy_accepted';

interface PrivacyScreenProps {
  onAccepted: () => void;
}

const PrivacyScreen: React.FC<PrivacyScreenProps> = ({ onAccepted }) => {
  const handleAccept = useCallback(async () => {
    await AsyncStorage.setItem(PRIVACY_ACCEPTED_KEY, 'true');
    onAccepted();
  }, [onAccepted]);

  const handleDecline = useCallback(() => {
    BackHandler.exitApp();
  }, []);

  const handleViewFullPolicy = useCallback(() => {
    Linking.openURL('https://teenguardian.app/privacy');
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.icon}>🛡️</Text>
          <Text style={styles.title}>隐私与安全说明</Text>
          <Text style={styles.subtitle}>
            在使用本应用前，请了解以下重要信息
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.pointRow}>
            <View style={styles.dot} />
            <Text style={styles.pointText}>
              本应用<Text style={styles.highlight}>不会收集</Text>您的姓名、邮箱、电话、位置等任何个人信息
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.pointRow}>
            <View style={styles.dot} />
            <Text style={styles.pointText}>
              屏幕内容仅用于即时安全分析，处理完毕后<Text style={styles.highlight}>立即删除</Text>，不会保存或上传
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.pointRow}>
            <View style={styles.dot} />
            <Text style={styles.pointText}>
              AI 分析时内容已<Text style={styles.highlight}>匿名化</Text>，不附带任何身份信息
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.pointRow}>
            <View style={styles.dot} />
            <Text style={styles.pointText}>
              您可<Text style={styles.highlight}>随时禁用</Text>监测功能，无需注册账号
            </Text>
          </View>
        </View>

        <View
          style={styles.linkButton}
          onTouchEnd={handleViewFullPolicy}
          onStartShouldSetResponder={() => true}
        >
          <Text style={styles.linkButtonText}>查看完整隐私政策</Text>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        <View
          style={styles.acceptButton}
          onTouchEnd={handleAccept}
          onStartShouldSetResponder={() => true}
        >
          <Text style={styles.acceptButtonText}>同意并继续</Text>
        </View>
        <View
          style={styles.declineButton}
          onTouchEnd={handleDecline}
          onStartShouldSetResponder={() => true}
        >
          <Text style={styles.declineButtonText}>不同意</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  icon: {
    fontSize: 48,
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  pointRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginTop: 7,
    marginRight: spacing.md,
    flexShrink: 0,
  },
  pointText: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
    lineHeight: 22,
  },
  highlight: {
    color: colors.primary,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 20,
  },
  linkButton: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  linkButtonText: {
    ...typography.body,
    color: colors.primary,
    textDecorationLine: 'underline',
  },
  bottomActions: {
    paddingHorizontal: spacing.xl,
    paddingBottom: Platform.OS === 'ios' ? 40 : spacing.xl,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  acceptButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  acceptButtonText: {
    ...typography.h3,
    color: '#0D0D0D',
    fontWeight: '700',
  },
  declineButton: {
    borderRadius: radii.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  declineButtonText: {
    ...typography.body,
    color: colors.textMuted,
  },
});

export default PrivacyScreen;
