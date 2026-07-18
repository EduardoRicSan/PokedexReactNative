import { useLocalSearchParams, useNavigation } from 'expo-router';
import React, { useLayoutEffect } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ErrorView } from '../components/ErrorView';
import { LoadingView } from '../components/LoadingView';
import { PokemonTypeBadge } from '../components/PokemonTypeBadge';
import { StatBar } from '../components/StatBar';
import { usePokemonDetail } from '../hooks/usePokemonDetail';
import { colors, getTypeColor } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

export function PokemonDetailScreen(): React.JSX.Element {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const { state, retry } = usePokemonDetail(id ?? '');

  useLayoutEffect(() => {
    if (state.status === 'success') {
      navigation.setOptions({ title: state.data.name });
    }
  }, [navigation, state]);

  if (state.status === 'loading' || state.status === 'idle') {
    return <LoadingView message="Loading details…" />;
  }

  if (state.status === 'error') {
    return <ErrorView error={state.error} onRetry={retry} />;
  }

  // `AsyncState<T>` is shared with the list screen's hook, so it still
  // includes an `'empty'` member (no `data` field) even though a
  // single-item detail fetch never actually produces it. Narrowing
  // explicitly to `'success'` -- rather than assuming everything past
  // the guards above has `.data` -- is what makes that safe for the
  // compiler, not just for us.
  if (state.status !== 'success') {
    return <LoadingView message="Loading details…" />;
  }

  const pokemon = state.data;
  const headerColor = getTypeColor(pokemon.types[0] ?? 'unknown');

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.header, { backgroundColor: headerColor }]}>
          <Text style={styles.id}>#{String(pokemon.id).padStart(3, '0')}</Text>
          <Image
            source={{ uri: pokemon.imageUrl }}
            style={styles.image}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
            accessibilityLabel={pokemon.name}
          />
        </View>

        <View style={styles.body}>
          <Text style={styles.name}>{pokemon.name}</Text>

          <View style={styles.badgeRow}>
            {pokemon.types.map((type) => (
              <PokemonTypeBadge key={type} type={type} />
            ))}
          </View>

          <View style={styles.metricsRow}>
            <Metric label="Height" value={`${pokemon.heightInMeters.toFixed(1)} m`} />
            <Metric label="Weight" value={`${pokemon.weightInKilograms.toFixed(1)} kg`} />
            <Metric label="Base XP" value={String(pokemon.baseExperience)} />
          </View>

          <Section title="Abilities">
            <View style={styles.abilityWrap}>
              {pokemon.abilities.map((ability) => (
                <View key={ability.name} style={styles.abilityChip}>
                  <Text style={styles.abilityText}>
                    {ability.name}
                    {ability.isHidden ? ' (Hidden)' : ''}
                  </Text>
                </View>
              ))}
            </View>
          </Section>

          <Section title="Base Stats">
            {pokemon.stats.map((stat) => (
              <StatBar key={stat.name} stat={stat} color={headerColor} />
            ))}
          </Section>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Metric({ label, value }: { label: string; value: string }): React.JSX.Element {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }): React.JSX.Element {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surface },
  scrollContent: { flexGrow: 1 },
  header: {
    alignItems: 'center',
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  id: { ...typography.subheading, color: colors.textOnDark, alignSelf: 'flex-end', marginRight: spacing.md },
  image: { width: 180, height: 180, marginTop: spacing.sm },
  body: { padding: spacing.lg },
  name: { ...typography.title, color: colors.textPrimary, marginBottom: spacing.sm },
  badgeRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  metric: { alignItems: 'center', flex: 1 },
  metricValue: { ...typography.subheading, color: colors.textPrimary },
  metricLabel: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs / 2 },
  section: { marginBottom: spacing.lg },
  sectionTitle: { ...typography.heading, color: colors.textPrimary, marginBottom: spacing.sm },
  abilityWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  abilityChip: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  abilityText: { ...typography.caption, color: colors.textPrimary },
});
