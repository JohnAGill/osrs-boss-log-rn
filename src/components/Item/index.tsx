import { StyleSheet, Text, Pressable } from 'react-native';
import { colors, styles } from '../../theme';

type ItemProps = {
  name: string;
  onPress: () => void;
  count?: number;
  killCount?: number;
  completion?: number;
  disabled?: boolean;
};

export default function Item({
  name,
  onPress,
  count,
  killCount,
  completion,
  disabled,
}: ItemProps) {
  const isDrop = count !== undefined;
  const quantity = count ?? killCount;
  const percent = completion === undefined ? undefined : Math.round(completion);
  const collection = percent === undefined ? '' : `, ${percent}% collected`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityValue={{
        text: isDrop
          ? `${count} collected`
          : `${killCount ?? 0} kills${collection}`,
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
      {percent !== undefined && (
        <Text
          style={[
            styles.text,
            row.percent,
            completion === 100 && row.collected,
          ]}
        >
          {percent}%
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
  percent: {
    color: colors.muted,
    fontSize: 20,
    minWidth: 40,
    textAlign: 'right',
  },
  collected: { color: colors.collected },
  action: { fontSize: 22, color: colors.muted },
});
