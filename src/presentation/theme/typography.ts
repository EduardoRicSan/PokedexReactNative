import { TextStyle } from 'react-native';

/**
 * Typography scale built purely on the system font (no custom font
 * loading/`expo-font` dependency needed) -- keeps first paint fast and
 * avoids a flash-of-unstyled-text on slower devices.
 */
export const typography: Record<string, TextStyle> = {
  title: { fontSize: 28, fontWeight: '800', letterSpacing: 0.2 },
  heading: { fontSize: 20, fontWeight: '700' },
  subheading: { fontSize: 16, fontWeight: '600' },
  body: { fontSize: 15, fontWeight: '400' },
  caption: { fontSize: 13, fontWeight: '500' },
  label: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' },
};
