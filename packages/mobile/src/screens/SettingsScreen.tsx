import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, Switch, Alert, StyleSheet, Platform, Linking } from 'react-native';
import { useAppContext } from '../context/AppContext';
import { TeenGuardianNative } from '../native';
import { colors, spacing, typography, radii, shadows } from '../theme';

const SENSITIVITY_LABELS = ['宽松', '宽松', '宽松', '标准', '标准', '标准', '标准', '严格', '严格', '严格', '严格'];

const SettingsScreen: React.FC = () => {
  const { state, setSensitivity, setNotificationsEnabled } = useAppContext();
  const [sliderValue, setSliderValue] = useState(state.sensitivity);
  const [notifEnabled, setNotifEnabled] = useState(state.notificationsEnabled);

  useEffect(() => {
    setSliderValue(state.sensitivity);
    setNotifEnabled(state.notificationsEnabled);
  }, [state.sensitivity, state.notificationsEnabled]);

  const handleSensitivityChange = useCallback(
    (stepIndex: number) => {
      const value = stepIndex / 10;
      setSliderValue(value);
    },
    [],
  );

  const applySensitivity = useCallback(() => {
    setSensitivity(sliderValue);
  }, [sliderValue, setSensitivity]);

  const handleNotificationToggle = useCallback(
    (value: boolean) => {
      setNotifEnabled(value);
      setNotificationsEnabled(value);
    },
    [setNotificationsEnabled],
  );

  const handleOpenPrivacy = useCallback(() => {
    Linking.openURL('https://teenguardian.app/privacy');
  }, []);

  const openAccessibility = useCallback(async () => {
    try {
      await TeenGuardianNative.openAccessibilitySettings();
    } catch {
      Alert.alert(
        '提示',
        '请前往 设置 > 无障碍 > 已安装的服务 中手动开启',
        [{ text: '知道了' }],
      );
    }
  }, []);

  const currentLabel = SENSITIVITY_LABELS[Math.round(sliderValue * 10)] || '标准';

  return (
    <View style={styles.container}>
      {/* Sensitivity Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>内容检测敏感度</Text>
        <View style={styles.card}>
          <View style={styles.sliderHeader}>
            <Text style={styles.sliderValue}>{sliderValue.toFixed(1)}</Text>
            <Text style={[styles.sliderLabel, { color: colors.primary }]}>
              {currentLabel}
            </Text>
          </View>

          {/* Custom step-based slider using TouchableOpacity buttons */}
          <View style={styles.sliderTrack}>
            {Array.from({ length: 11 }, (_, i) => (
              <React.Fragment key={i}>
                <View
                  style={[
                    styles.sliderStep,
                    i <= Math.round(sliderValue * 10)
                      ? styles.sliderStepActive
                      : styles.sliderStepInactive,
                  ]}
                >
                  <TouchableStep
                    step={i}
                    current={sliderValue}
                    onPress={handleSensitivityChange}
                  />
                </View>
              </React.Fragment>
            ))}
          </View>

          <View style={styles.sliderLabels}>
            <Text style={styles.labelText}>0.0</Text>
            <Text style={styles.labelText}>0.5</Text>
            <Text style={styles.labelText}>1.0</Text>
          </View>

          <TouchableStepApply
            label={`应用 (${sliderValue.toFixed(1)})`}
            onPress={applySensitivity}
          />
        </View>
      </View>

      {/* Notifications Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>通知设置</Text>
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>推送通知</Text>
              <Text style={styles.settingDescription}>
                当检测到负面内容时通知家长
              </Text>
            </View>
            <Switch
              value={notifEnabled}
              onValueChange={handleNotificationToggle}
              trackColor={{ false: colors.borderLight, true: colors.primaryMuted }}
              thumbColor={notifEnabled ? colors.primary : colors.textMuted}
              ios_backgroundColor={colors.borderLight}
            />
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>隐私与合规</Text>
        <View style={styles.card}>
          <View
            style={styles.privacyRow}
            onTouchEnd={handleOpenPrivacy}
            onStartShouldSetResponder={() => true}
          >
            <Text style={styles.settingLabel}>隐私政策</Text>
            <Text style={styles.chevron}>查看 {'>'}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.privacyRow}>
            <Text style={styles.settingLabel}>无障碍服务状态</Text>
            <View style={styles.statusBadge}>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: state.serviceRunning
                      ? colors.dotActive
                      : colors.dotInactive,
                  },
                ]}
              />
              <Text style={styles.statusText}>
                {state.serviceRunning ? '运行中' : '未启用'}
              </Text>
            </View>
          </View>
          {state.serviceRunning && (
            <TouchableStepApply
              label="前往无障碍设置"
              onPress={openAccessibility}
            />
          )}
          <View style={styles.divider} />
          <View style={styles.privacyRow}>
            <Text style={styles.settingLabel}>今日分析</Text>
            <Text style={styles.usageText}>
              {state.interceptCount} 条内容，未存储任何数据
            </Text>
          </View>
        </View>
      </View>

      {/* Accessibility Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>无障碍服务</Text>
        <View style={styles.card}>
          <Text style={styles.settingDescription}>
            守护服务需要无障碍权限来监测屏幕内容。我们会保护您的隐私，所有数据处理均在本地完成。
          </Text>
          <TouchableStepApply
            label="启用无障碍服务"
            onPress={openAccessibility}
          />
        </View>
      </View>
    </View>
  );
};

// Step button (split into component to avoid inline function in loop)
interface StepProps {
  step: number;
  current: number;
  onPress: (step: number) => void;
}

const TouchableStep: React.FC<StepProps> = React.memo(({ step, current, onPress }) => {
  const isActive = step <= Math.round(current * 10);

  return (
    <View
      style={[styles.stepTouchable]}
      onTouchEnd={() => onPress(step)}
      onStartShouldSetResponder={() => true}
    >
      <View
        style={[
          styles.stepInner,
          isActive ? styles.stepInnerActive : styles.stepInnerInactive,
        ]}
      />
    </View>
  );
});

interface ApplyProps {
  label: string;
  onPress: () => void;
}

const TouchableStepApply: React.FC<ApplyProps> = ({ label, onPress }) => (
  <View
    style={styles.applyButton}
    onTouchEnd={onPress}
    onStartShouldSetResponder={() => true}
  >
    <Text style={styles.applyButtonText}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
  },
  section: {
    marginBottom: spacing.xxl,
  },
  sectionTitle: {
    ...typography.label,
    color: colors.primary,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  // Slider
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  sliderValue: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  sliderLabel: {
    ...typography.h3,
  },
  sliderTrack: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 40,
    marginBottom: spacing.xs,
  },
  sliderStep: {
    flex: 1,
    height: 8,
    borderRadius: radii.full,
    marginHorizontal: 1,
    overflow: 'hidden',
  },
  sliderStepActive: {
    backgroundColor: colors.primary,
  },
  sliderStepInactive: {
    backgroundColor: colors.borderLight,
  },
  stepTouchable: {
    flex: 1,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepInner: {
    width: '100%',
    height: 8,
    borderRadius: radii.full,
  },
  stepInnerActive: {
    backgroundColor: colors.primary,
  },
  stepInnerInactive: {
    backgroundColor: colors.borderLight,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  labelText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  applyButton: {
    backgroundColor: colors.primaryMuted,
    paddingVertical: spacing.sm,
    borderRadius: radii.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  applyButtonText: {
    ...typography.label,
    color: colors.primary,
  },
  // Settings rows
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingInfo: {
    flex: 1,
    marginRight: spacing.lg,
  },
  settingLabel: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  settingDescription: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  privacyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  chevron: {
    ...typography.bodySmall,
    color: colors.primary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.xs,
  },
  statusText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  usageText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    flex: 1,
    textAlign: 'right',
    marginLeft: spacing.lg,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
});

export default SettingsScreen;
