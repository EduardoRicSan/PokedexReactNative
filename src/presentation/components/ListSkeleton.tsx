import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';

interface ListSkeletonProps {
  readonly count?: number;
}

/**
 * Lightweight shimmering placeholder grid shown while the first page of
 * Pokémon is loading, instead of a blocking full-screen spinner -- it
 * communicates "content is arriving, here's roughly its shape" and feels
 * considerably faster on typical mobile network latency. Built with
 * `Animated` (core React Native), no `react-native-reanimated` or
 * skeleton-loader package required.
 */
export function ListSkeleton({ count = 6 }: ListSkeletonProps): React.JSX.Element {
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <View style={styles.grid} accessibilityLabel="Loading Pokémon" accessibilityRole="progressbar">
      {Array.from({ length: count }).map((_, index) => (
        <Animated.View key={index} style={[styles.card, { opacity }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: spacing.sm,
  },
  card: {
    flexBasis: '46%',
    height: 140,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    margin: spacing.xs,
  },
});
