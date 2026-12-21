import { useLocalSearchParams } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useBosses } from '../../hooks/useBosses';
import { useItems } from '../../hooks/useItems';
import Item from '../../components/Item';
import {
  getCollectedDropCount,
  getCompletionPercentage,
} from '../../domain/progress/selectors';
import usePlayerProgress from '../../hooks/usePlayerProgress';
import { colors, styles } from '../../theme';

export default function BossDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useBosses();
  const itemsQuery = useItems();
  const boss = query.data?.find((item) => item.id === id);
  const progress = usePlayerProgress();
  const entry = progress.playerProgress[id];

  if (query.isPending) return <Text style={styles.message}>Loading boss…</Text>;
  if (query.isError && !query.data)
    return <Text style={styles.message}>Couldn’t load bosses.</Text>;
  if (!boss) return <Text style={styles.message}>Boss not found.</Text>;

  const total = boss.dropIds.length;
  const collected = getCollectedDropCount(boss, progress.playerProgress);
  const completion = getCompletionPercentage(boss, progress.playerProgress);

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.screen}>
      <Text accessibilityRole="header" style={styles.heading}>
        {boss.name}
      </Text>
      {progress.storageError && (
        <Text style={styles.message}>{progress.storageError}</Text>
      )}
      <View style={[detail.row, detail.counter]}>
        <Text style={styles.text}>
          Kill count{' '}
          <Text style={detail.gold}>
            {progress.isReady ? (entry?.killCount ?? 0) : '–'}
          </Text>
        </Text>
        <Pressable
          accessibilityRole="button"
          disabled={!progress.isReady}
          onPress={() => progress.updateKillCount(id)}
          style={({ pressed }) => [detail.button, pressed && styles.pressed]}
        >
          <Text style={[styles.text, detail.gold]}>Add kill</Text>
        </Pressable>
      </View>
      {progress.isReady && total > 0 && (
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel="Collection log"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={collected}
          style={detail.collection}
        >
          <View style={detail.row}>
            <Text style={styles.text}>Collection log</Text>
            <Text style={[styles.text, collected === total && detail.complete]}>
              {collected}/{total}
            </Text>
          </View>
          <View style={detail.track}>
            <View
              style={{
                width: `${completion}%`,
                height: '100%',
                backgroundColor:
                  collected === total ? colors.collected : colors.gold,
              }}
            />
          </View>
        </View>
      )}
      {itemsQuery.isPending ? (
        <Text style={styles.message}>Loading items…</Text>
      ) : itemsQuery.isError && !itemsQuery.data ? (
        <Text style={styles.message}>Couldn’t load items.</Text>
      ) : (
        <FlatList
          data={itemsQuery.data?.filter((item) =>
            boss.dropIds.includes(item.id),
          )}
          renderItem={({ item }) => (
            <Item
              name={item.name}
              disabled={!progress.isReady}
              onPress={() => progress.updateDrops(id, item.id)}
              count={entry?.drops[item.id] ?? 0}
            />
          )}
          keyExtractor={(item) => `${item.id}`}
        />
      )}
    </SafeAreaView>
  );
}

const detail = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  counter: { marginBottom: 16 },
  collection: { gap: 6, marginBottom: 16 },
  complete: { color: colors.collected },
  track: {
    height: 10,
    backgroundColor: colors.input,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  gold: { color: colors.gold },
  button: {
    backgroundColor: colors.panel,
    borderColor: colors.gold,
    borderWidth: 1,
    borderRadius: 4,
    minHeight: 44,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
});
