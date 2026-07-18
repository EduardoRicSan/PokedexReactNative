import { PokemonDetailResponseDTO } from '../../dto/PokemonDetailDTO';
import { PokemonListResponseDTO } from '../../dto/PokemonListDTO';

export interface IPokemonRemoteDataSource {
  fetchPokemonList(limit: number, offset: number): Promise<PokemonListResponseDTO>;
  fetchPokemonDetail(idOrName: string): Promise<PokemonDetailResponseDTO>;
}
