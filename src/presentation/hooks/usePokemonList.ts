import { useCallback, useEffect, useRef, useState } from 'react';

import { container } from '../../core/di/container';
import { DEFAULT_PAGE_SIZE } from '../../core/constants/api';
import { Pokemon } from '../../domain/entities/Pokemon';
import { AsyncState } from './AsyncState';

interface UsePokemonListResult {
  readonly state: AsyncState<Pokemon[]>;
  readonly isFetchingNextPage: boolean;
  readonly hasNextPage: boolean;
  readonly refresh: () => void;
  readonly loadNextPage: () => void;
}

/**
 * Owns every piece of state the list screen needs and nothing more
 * (Single Responsibility): pagination bookkeeping, pull-to-refresh, and
 * translating a `Result<Pokemon[], AppError>` into the `AsyncState` the
 * screen renders from. The screen itself stays a "dumb" view.
 *
 * Depends only on `GetPokemonListUseCase` (through the composition
 * root), never on the repository or any data-layer type -- swapping how
 * pagination is fetched underneath would never require touching this
 * hook's public surface.
 */
export function usePokemonList(pageSize: number = DEFAULT_PAGE_SIZE): UsePokemonListResult {
  const [state, setState] = useState<AsyncState<Pokemon[]>>({ status: 'idle' });
  const [isFetchingNextPage, setIsFetchingNextPage] = useState(false);
  const [hasNextPage, setHasNextPage] = useState(true);

  const offsetRef = useRef(0);
  const itemsRef = useRef<Pokemon[]>([]);
  const isRequestInFlightRef = useRef(false);

  const fetchPage = useCallback(
    async (offset: number, mode: 'initial' | 'refresh' | 'append') => {
      if (isRequestInFlightRef.current) {
        return;
      }
      isRequestInFlightRef.current = true;

      if (mode === 'append') {
        setIsFetchingNextPage(true);
      } else {
        setState((previous) =>
          previous.status === 'success' && mode === 'refresh'
            ? { status: 'refreshing', data: previous.data }
            : { status: 'loading' },
        );
      }

      const result = await container.getPokemonListUseCase.execute(pageSize, offset);

      if (!result.ok) {
        isRequestInFlightRef.current = false;
        setIsFetchingNextPage(false);
        setState({ status: 'error', error: result.error });
        return;
      }

      const nextItems = mode === 'append' ? [...itemsRef.current, ...result.value] : result.value;
      itemsRef.current = nextItems;
      offsetRef.current = offset + pageSize;
      setHasNextPage(result.value.length === pageSize);

      isRequestInFlightRef.current = false;
      setIsFetchingNextPage(false);
      setState(nextItems.length === 0 ? { status: 'empty' } : { status: 'success', data: nextItems });
    },
    [pageSize],
  );

  useEffect(() => {
    fetchPage(0, 'initial');
    // Intentionally runs once on mount; `fetchPage` is stable per `pageSize`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refresh = useCallback(() => {
    offsetRef.current = 0;
    fetchPage(0, 'refresh');
  }, [fetchPage]);

  const loadNextPage = useCallback(() => {
    if (!hasNextPage || isFetchingNextPage || state.status === 'loading') {
      return;
    }
    fetchPage(offsetRef.current, 'append');
  }, [fetchPage, hasNextPage, isFetchingNextPage, state.status]);

  return { state, isFetchingNextPage, hasNextPage, refresh, loadNextPage };
}
