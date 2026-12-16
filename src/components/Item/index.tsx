import { StyleSheet, Text, Pressable } from 'react-native';
import { colors, styles } from '../../theme';

type ItemProps = {
  name: string;
  onPress: () => void;
  count?: number;
  killCount?: number;
  disabled?: boolean;
};

export default function Item({
  name,
  onPress,
  count,
  killCount,
  disabled,
}: ItemProps) {
  const isDrop = count !== undefined;
  const quantity = count ?? killCount;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityValue={{
        text: isDrop ? `${count} collected` : `${killCount ?? 0} kills`,
      }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [row.container, pressed && styles.pressed]}
    >
      <Text style={[styles.text, row.name]}>{name}</Text>
      {!!quantity && (
        <Text style={[styles.text, row.quantity, isDrop && row.collected]}>
          {isDrop ? `×${quantity}` : `KC ${quantity}`}
        </Text>
      )}
      <Text style={row.action}>{isDrop ? '+' : '›'}</Text>
    </Pressable>
  );
}

const row = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 4,
    minHeight: 56,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 6,
    gap: 12,
  },
  name: { flex: 1 },
  quantity: { color: colors.gold, fontSize: 20 },
  collected: { color: colors.collected },
  action: { fontSize: 22, color: colors.muted },
});
