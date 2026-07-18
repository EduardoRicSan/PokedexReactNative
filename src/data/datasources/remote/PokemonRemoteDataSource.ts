import { IHttpClient } from '../../../core/network/IHttpClient';
import { POKE_API_BASE_URL } from '../../../core/constants/api';
import { PokemonDetailResponseDTO } from '../../dto/PokemonDetailDTO';
import { PokemonListResponseDTO } from '../../dto/PokemonListDTO';
import { IPokemonRemoteDataSource } from './IPokemonRemoteDataSource';

/**
 * Only piece of the app that knows PokéAPI's actual URLs. Everything
 * above this class (repository, use cases, UI) is oblivious to the fact
 * that "PokéAPI" is even the data source, which is what "avoid coupling
 * the visual layer to the network implementation" means in practice.
 */
export class PokemonRemoteDataSource implements IPokemonRemoteDataSource {
  constructor(private readonly httpClient: IHttpClient) {}

  fetchPokemonList(limit: number, offset: number): Promise<PokemonListResponseDTO> {
    const url = `${POKE_API_BASE_URL}/pokemon?limit=${limit}&offset=${offset}`;
    return this.httpClient.get<PokemonListResponseDTO>(url);
  }

  fetchPokemonDetail(idOrName: string): Promise<PokemonDetailResponseDTO> {
    const url = `${POKE_API_BASE_URL}/pokemon/${encodeURIComponent(idOrName)}`;
    return this.httpClient.get<PokemonDetailResponseDTO>(url);
  }
}
