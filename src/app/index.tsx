import { useState } from 'react';
import { FlatList, Text, TextInput } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Item from '../components/Item';
import {
  getCompletionPercentage,
  getVisibleBosses,
} from '../domain/progress/selectors';
import { useBosses } from '../hooks/useBosses';
import usePlayerProgress from '../hooks/usePlayerProgress';
import { colors, styles } from '../theme';

export default function BossList() {
  const query = useBosses();
  const { playerProgress, isReady, storageError } = usePlayerProgress();
  const router = useRouter();
  const [search, setSearch] = useState('');

  const visibleBosses = getVisibleBosses(query.data ?? [], search);

  return (
    <SafeAreaView style={styles.screen}>
      <Text accessibilityRole="header" style={styles.heading}>
        Boss Log
      </Text>
      {storageError && <Text style={styles.message}>{storageError}</Text>}
      {query.isPending ? (
        <Text style={styles.message}>Loading bosses…</Text>
      ) : query.isError && !query.data ? (
        <Text style={styles.message}>Couldn’t load bosses.</Text>
      ) : (
        <>
          <TextInput
            style={styles.searchInput}
            placeholder="Search bosses"
            placeholderTextColor={colors.muted}
            selectionColor={colors.gold}
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
            autoCapitalize="none"
            accessibilityLabel="Search bosses"
          />
          <FlatList
            data={visibleBosses}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text style={styles.message}>No bosses found.</Text>
            }
            renderItem={({ item }) => (
              <Item
                name={item.name}
                killCount={playerProgress[item.id]?.killCount}
                completion={
                  isReady && item.dropIds.length > 0
                    ? getCompletionPercentage(item, playerProgress)
                    : undefined
                }
                onPress={() => {
                  void Haptics.selectionAsync();
                  router.push({
                    pathname: '/boss/[id]',
                    params: { id: item.id },
                  });
                }}
              />
            )}
            keyExtractor={(item) => item.id}
          />
        </>
      )}
    </SafeAreaView>
  );
}
