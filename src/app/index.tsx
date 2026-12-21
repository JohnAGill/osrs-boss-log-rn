import { Text, FlatList } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Item from '../components/Item';
import { useBosses } from '../hooks/useBosses';
import usePlayerProgress from '../hooks/usePlayerProgress';
import { styles } from '../theme';

export default function BossList() {
  const query = useBosses();
  const { playerProgress, storageError } = usePlayerProgress();
  const router = useRouter();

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
        <FlatList
          data={query.data}
          renderItem={({ item }) => (
            <Item
              name={item.name}
              killCount={playerProgress[item.id]?.killCount}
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
      )}
    </SafeAreaView>
  );
}
