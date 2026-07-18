import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

interface EmptyViewProps {
  readonly message?: string;
}

export function EmptyView({ message = 'No Pokémon found.' }: EmptyViewProps): React.JSX.Element {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji} accessibilityElementsHidden>
        🔍
      </Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emoji: { fontSize: 36, marginBottom: spacing.sm },
  message: { ...typography.body, color: colors.textSecondary },
});
