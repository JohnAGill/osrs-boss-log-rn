import { useLocalSearchParams } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useBosses } from '../../data/useBosses';
import { useItems } from '../../data/useItems';
import Item from '../../components/Item';
import usePlayerProgress from '../../data/usePlayerProgress';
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

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.screen}>
      <Text accessibilityRole="header" style={styles.heading}>
        {boss.name}
      </Text>
      {progress.storageError && (
        <Text style={styles.message}>{progress.storageError}</Text>
      )}
      <View style={detail.counter}>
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
      {itemsQuery.isPending ? (
        <Text style={styles.message}>Loading items…</Text>
      ) : itemsQuery.isError && !itemsQuery.data ? (
        <Text style={styles.message}>Couldn’t load items.</Text>
      ) : (
        <FlatList
          data={itemsQuery.data?.filter((item) =>
            boss.dropIds.includes(Number(item.id)),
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
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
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
