import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PokemonStat } from '../../domain/entities/PokemonDetail';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

interface StatBarProps {
  readonly stat: PokemonStat;
  readonly color: string;
}

function StatBarComponent({ stat, color }: StatBarProps): React.JSX.Element {
  return (
    <View
      style={styles.row}
      accessibilityRole="text"
      accessibilityLabel={`${stat.name}: ${stat.baseValue}`}
    >
      <Text style={styles.label} numberOfLines={1}>
        {stat.name}
      </Text>
      <Text style={styles.value}>{stat.baseValue}</Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${stat.percentage}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

export const StatBar = React.memo(StatBarComponent);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    width: 96,
  },
  value: {
    ...typography.caption,
    color: colors.textPrimary,
    width: 32,
    textAlign: 'right',
    marginRight: spacing.sm,
  },
  track: {
    flex: 1,
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
  },
});
