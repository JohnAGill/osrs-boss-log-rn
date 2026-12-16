import { StyleSheet } from 'react-native';

export const colors = {
  background: '#29241f',
  panel: '#443b30',
  border: '#685841',
  gold: '#ffbf46',
  text: '#f0dfbe',
  muted: '#c1ac89',
  collected: '#add77b',
};

const text = {
  fontFamily: 'Jersey',
  fontSize: 23,
  color: colors.text,
  textShadowColor: '#160f09',
  textShadowOffset: { width: 1, height: 1 },
};

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    paddingHorizontal: 14,
  },
  text,
  heading: {
    ...text,
    fontSize: 38,
    color: colors.gold,
    textAlign: 'center',
    marginVertical: 16,
  },
  message: { ...text, fontSize: 20, textAlign: 'center', padding: 16 },
  pressed: { backgroundColor: '#584831' },
});
