import { useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyView } from '../components/EmptyView';
import { ErrorView } from '../components/ErrorView';
import { ListSkeleton } from '../components/ListSkeleton';
import { PokemonCard } from '../components/PokemonCard';
import { Pokemon } from '../../domain/entities/Pokemon';
import { usePokemonList } from '../hooks/usePokemonList';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

const NUM_COLUMNS = 2;

/**
 * Presentation-only component: all data-fetching, pagination and caching
 * concerns live in `usePokemonList`. This screen's only job is mapping
 * `AsyncState` to the right visual (skeleton / error / empty / list),
 * which keeps it trivial to read and to snapshot-test.
 */
export function PokemonListScreen(): React.JSX.Element {
  const router = useRouter();
  const { state, isFetchingNextPage, refresh, loadNextPage } = usePokemonList();

  const handleSelect = useCallback(
    (pokemon: Pokemon) => {
      router.push(`/pokemon/${pokemon.id}`);
    },
    [router],
  );

  const renderItem = useCallback(
    ({ item }: { item: Pokemon }) => <PokemonCard pokemon={item} onPress={handleSelect} />,
    [handleSelect],
  );

  const keyExtractor = useCallback((item: Pokemon) => String(item.id), []);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Pokédex</Text>
        <Text style={styles.subtitle}>Discover the first generation</Text>
      </View>

      {state.status === 'loading' || state.status === 'idle' ? (
        <ListSkeleton />
      ) : state.status === 'error' ? (
        <ErrorView error={state.error} onRetry={refresh} />
      ) : state.status === 'empty' ? (
        <EmptyView message="No Pokémon available right now." />
      ) : (
        <FlatList
          data={state.data}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          numColumns={NUM_COLUMNS}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={state.status === 'refreshing'}
              onRefresh={refresh}
              tintColor={colors.accent}
            />
          }
          onEndReached={loadNextPage}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPage ? <ActivityIndicator style={styles.footerLoader} color={colors.accent} /> : null
          }
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={7}
          removeClippedSubviews
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  title: { ...typography.title, color: colors.textPrimary },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs / 2 },
  listContent: { paddingHorizontal: spacing.xs, paddingBottom: spacing.xl },
  footerLoader: { marginVertical: spacing.md },
});
