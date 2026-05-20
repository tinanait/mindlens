import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAppContext } from '../context/AppContext';
import { colors, spacing, typography, radii, shadows } from '../theme';

const HomeScreen: React.FC = () => {
  const { state, setServiceRunning } = useAppContext();
  const { serviceRunning, interceptCount, lastQuote } = state;

  const toggleService = () => {
    setServiceRunning(!serviceRunning);
  };

  return (
    <View style={styles.container}>
      {/* Service Status Card */}
      <View style={styles.statusCard}>
        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: serviceRunning ? colors.dotActive : colors.dotInactive },
            ]}
          />
          <Text style={styles.statusText}>
            {serviceRunning ? '守护服务运行中' : '服务未启用'}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.serviceButton,
            { backgroundColor: serviceRunning ? colors.danger : colors.primary },
          ]}
          onPress={toggleService}
          activeOpacity={0.7}
        >
          <Text style={styles.serviceButtonText}>
            {serviceRunning ? '停止守护' : '开启守护'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Intercept Count Card */}
      <View style={styles.countCard}>
        <Text style={styles.countLabel}>今日已拦截</Text>
        <Text style={styles.countNumber}>{interceptCount}</Text>
        <Text style={styles.countUnit}>次</Text>
      </View>

      {/* Last Quote Card */}
      <View style={styles.quoteCard}>
        <Text style={styles.quoteSectionTitle}>最近金句</Text>
        {lastQuote ? (
          <>
            <Text style={styles.quoteText}>"{lastQuote.text}"</Text>
            <Text style={styles.quoteAuthor}>— {lastQuote.author}</Text>
          </>
        ) : (
          <Text style={styles.quoteEmpty}>暂无拦截记录，一切安好</Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
  },
  // Status card
  statusCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: radii.full,
    marginRight: spacing.sm,
  },
  statusText: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  serviceButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.sm,
  },
  serviceButtonText: {
    ...typography.label,
    color: colors.textPrimary,
  },
  // Count card
  countCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.xxl,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    ...shadows.card,
  },
  countLabel: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  countNumber: {
    fontSize: 48,
    fontWeight: '700',
    color: colors.primary,
  },
  countUnit: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  // Quote card
  quoteCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  quoteSectionTitle: {
    ...typography.label,
    color: colors.primary,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  quoteText: {
    ...typography.h3,
    color: colors.textPrimary,
    lineHeight: 26,
    marginBottom: spacing.sm,
  },
  quoteAuthor: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'right',
  },
  quoteEmpty: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
});

export default HomeScreen;
