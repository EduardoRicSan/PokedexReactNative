import { AppError } from '../errors/AppError';
import { IPokemonRepository } from '../repositories/IPokemonRepository';
import { Pokemon } from '../entities/Pokemon';
import { Result } from '../../core/utils/Result';

/**
 * Encapsulates the single business rule for "load a page of the Pokédex":
 * request a bounded, valid page from the repository.
 *
 * It is a thin wrapper today, and that's fine -- its value is architectural,
 * not computational. It gives the list screen one narrow, testable
 * entry point (Single Responsibility Principle) instead of a hook calling
 * the repository directly, so tomorrow's rule ("never request more than
 * 100 at a time", "sort favorites first") has an obvious, isolated home
 * that doesn't ripple into the UI layer.
 */
export class GetPokemonListUseCase {
  constructor(private readonly repository: IPokemonRepository) {}

  execute(limit: number, offset: number): Promise<Result<Pokemon[], AppError>> {
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const safeOffset = Math.max(offset, 0);
    return this.repository.getPokemonList(safeLimit, safeOffset);
  }
}
