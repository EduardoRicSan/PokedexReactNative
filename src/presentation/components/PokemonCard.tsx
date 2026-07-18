import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Pokemon } from '../../domain/entities/Pokemon';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

interface PokemonCardProps {
  readonly pokemon: Pokemon;
  readonly onPress: (pokemon: Pokemon) => void;
}

/**
 * Wrapped in `React.memo` (bonus: "memoization ... reduction of
 * unnecessary renders") since this is the item renderer for a
 * potentially long, frequently-scrolling `FlatList` -- without it, every
 * parent re-render (e.g. a pull-to-refresh state change) would re-render
 * all currently-mounted rows even though their own props never changed.
 */
function PokemonCardComponent({ pokemon, onPress }: PokemonCardProps): React.JSX.Element {
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  return (
    <Pressable
      onPress={() => onPress(pokemon)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      accessibilityRole="button"
      accessibilityLabel={`View details for ${pokemon.name}`}
    >
      <View style={styles.imageWrapper}>
        {!isImageLoaded && <View style={styles.imagePlaceholder} />}
        <Image
          source={{ uri: pokemon.imageUrl }}
          style={styles.image}
          resizeMode="contain"
          onLoad={() => setIsImageLoaded(true)}
          accessibilityIgnoresInvertColors
        />
      </View>
      <Text style={styles.id}>#{String(pokemon.id).padStart(3, '0')}</Text>
      <Text style={styles.name} numberOfLines={1}>
        {pokemon.name}
      </Text>
    </Pressable>
  );
}

export const PokemonCard = React.memo(PokemonCardComponent, (prev, next) => prev.pokemon.id === next.pokemon.id);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.sm,
    margin: spacing.xs,
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  cardPressed: { opacity: 0.7, transform: [{ scale: 0.98 }] },
  imageWrapper: {
    width: 88,
    height: 88,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholder: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
  },
  image: { width: 88, height: 88 },
  id: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs },
  name: { ...typography.subheading, color: colors.textPrimary },
});
