import { useCallback, useEffect, useState } from 'react';

import { container } from '../../core/di/container';
import { PokemonDetail } from '../../domain/entities/PokemonDetail';
import { AsyncState } from './AsyncState';

interface UsePokemonDetailResult {
  readonly state: AsyncState<PokemonDetail>;
  readonly retry: () => void;
}

export function usePokemonDetail(idOrName: string): UsePokemonDetailResult {
  const [state, setState] = useState<AsyncState<PokemonDetail>>({ status: 'idle' });

  const load = useCallback(async () => {
    setState({ status: 'loading' });
    const result = await container.getPokemonDetailUseCase.execute(idOrName);

    if (!result.ok) {
      setState({ status: 'error', error: result.error });
      return;
    }

    setState({ status: 'success', data: result.value });
  }, [idOrName]);

  useEffect(() => {
    load();
  }, [load]);

  return { state, retry: load };
}
