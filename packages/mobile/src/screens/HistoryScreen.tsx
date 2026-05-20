import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { useAppContext } from '../context/AppContext';
import type { InterceptionEvent, ContentSource } from '@teen-content-guardian/shared';
import { colors, spacing, typography, radii, shadows } from '../theme';

const SOURCE_LABELS: Record<string, string> = {
  tiktok: 'TikTok',
  xiaohongshu: '小红书',
  weibo: '微博',
  instagram: 'Instagram',
  unknown: '未知',
};

const SOURCE_EMOJI: Record<string, string> = {
  tiktok: '🎵',
  xiaohongshu: '📕',
  weibo: '🐦',
  instagram: '📷',
  unknown: '📱',
};

function formatTime(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function truncate(str: string, maxLen = 60): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen) + '...';
}

interface HistoryItemProps {
  event: InterceptionEvent;
}

const HistoryItem: React.FC<HistoryItemProps> = React.memo(({ event }) => {
  const sourceLabel = SOURCE_LABELS[event.contentItem.source] || event.contentItem.sourceApp;
  const sourceEmoji = SOURCE_EMOJI[event.contentItem.source] || '📱';

  return (
    <View style={styles.item}>
      <View style={styles.itemHeader}>
        <View style={styles.sourceRow}>
          <Text style={styles.sourceEmoji}>{sourceEmoji}</Text>
          <View>
            <Text style={styles.sourceName}>{sourceLabel}</Text>
            <Text style={styles.itemTime}>{formatTime(event.timestamp)}</Text>
          </View>
        </View>
        <View style={styles.itemBadge}>
          <Text style={styles.itemBadgeText}>
            {Math.round(event.decision.averageDangerScore * 100)}%
          </Text>
        </View>
      </View>

      <Text style={styles.contentSummary}>
        {truncate(event.contentItem.text, 80)}
      </Text>

      <View style={styles.quoteBlock}>
        <Text style={styles.quoteIcon}>💬</Text>
        <Text style={styles.quoteItemText}>"{truncate(event.quote.text, 50)}"</Text>
      </View>
    </View>
  );
});

const EmptyState: React.FC = () => (
  <View style={styles.emptyState}>
    <Text style={styles.emptyEmoji}>🛡️</Text>
    <Text style={styles.emptyTitle}>暂无拦截记录</Text>
    <Text style={styles.emptySubtitle}>一切安好 🙏</Text>
  </View>
);

const HistoryScreen: React.FC = () => {
  const { state } = useAppContext();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    // Stub: in Task 15 this will fetch from real pipeline
    await new Promise((r) => setTimeout(r, 600));
    setRefreshing(false);
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: InterceptionEvent }) => <HistoryItem event={item} />,
    [],
  );

  const keyExtractor = useCallback(
    (item: InterceptionEvent) => item.id,
    [],
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={state.history}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListEmptyComponent={EmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
            progressBackgroundColor={colors.surface}
          />
        }
        contentContainerStyle={state.history.length === 0 ? styles.listEmpty : styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  listEmpty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  separator: {
    height: spacing.sm,
  },
  // Item
  item: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xs,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sourceEmoji: {
    fontSize: 24,
    marginRight: spacing.sm,
  },
  sourceName: {
    ...typography.label,
    color: colors.textPrimary,
  },
  itemTime: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  itemBadge: {
    backgroundColor: colors.primaryMuted,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  itemBadgeText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  contentSummary: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: spacing.sm,
  },
  quoteBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: radii.sm,
    padding: spacing.sm,
  },
  quoteIcon: {
    fontSize: 14,
    marginRight: spacing.xs,
  },
  quoteItemText: {
    ...typography.bodySmall,
    color: colors.primary,
    flex: 1,
  },
  // Empty
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxxl * 2,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    ...typography.h2,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    ...typography.body,
    color: colors.textMuted,
  },
});

export default HistoryScreen;
