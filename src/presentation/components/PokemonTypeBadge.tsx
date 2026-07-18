import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PokemonTypeName } from '../../domain/entities/PokemonDetail';
import { colors, getTypeColor } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

interface PokemonTypeBadgeProps {
  readonly type: PokemonTypeName | string;
}

function PokemonTypeBadgeComponent({ type }: PokemonTypeBadgeProps): React.JSX.Element {
  const backgroundColor = getTypeColor(type);

  return (
    <View
      style={[styles.badge, { backgroundColor }]}
      accessibilityRole="text"
      accessibilityLabel={`Type: ${type}`}
    >
      <Text style={styles.label}>{type}</Text>
    </View>
  );
}

export const PokemonTypeBadge = React.memo(PokemonTypeBadgeComponent);

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: radius.pill,
  },
  label: {
    ...typography.label,
    color: colors.textOnDark,
  },
});
