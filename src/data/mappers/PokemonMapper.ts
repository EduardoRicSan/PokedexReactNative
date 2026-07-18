import { Pokemon } from '../../domain/entities/Pokemon';
import { PokemonAbility, PokemonDetail, PokemonStat, PokemonTypeName } from '../../domain/entities/PokemonDetail';
import { POKE_SPRITE_BASE_URL } from '../../core/constants/api';
import { PokemonDetailResponseDTO } from '../dto/PokemonDetailDTO';
import { PokemonListItemDTO } from '../dto/PokemonListDTO';

const MAX_STAT_VALUE = 255; // PokéAPI's practical ceiling for base stats.

/**
 * Sole translation seam between "PokéAPI's JSON" and "this app's domain
 * model". Every unit here is a pure function: same DTO in, same entity
 * out, nothing else touched -- which is what makes it trivial to unit
 * test without mocking HTTP or storage (see `__tests__/data/mappers`).
 */
export class PokemonMapper {
  static toEntityFromListItem(dto: PokemonListItemDTO): Pokemon {
    const id = PokemonMapper.extractIdFromUrl(dto.url);
    return {
      id,
      name: PokemonMapper.capitalize(dto.name),
      imageUrl: `${POKE_SPRITE_BASE_URL}/${id}.png`,
    };
  }

  static toDetailEntity(dto: PokemonDetailResponseDTO): PokemonDetail {
    const imageUrl =
      dto.sprites.other?.['official-artwork']?.front_default ??
      dto.sprites.front_default ??
      `${POKE_SPRITE_BASE_URL}/${dto.id}.png`;

    return {
      id: dto.id,
      name: PokemonMapper.capitalize(dto.name),
      imageUrl,
      types: dto.types
        .slice()
        .sort((a, b) => a.slot - b.slot)
        .map((slot) => slot.type.name as PokemonTypeName),
      abilities: dto.abilities.map(PokemonMapper.toAbility),
      stats: dto.stats.map(PokemonMapper.toStat),
      heightInMeters: dto.height / 10,
      weightInKilograms: dto.weight / 10,
      baseExperience: dto.base_experience ?? 0,
    };
  }

  private static toAbility(dto: PokemonDetailResponseDTO['abilities'][number]): PokemonAbility {
    return {
      name: PokemonMapper.humanize(dto.ability.name),
      isHidden: dto.is_hidden,
    };
  }

  private static toStat(dto: PokemonDetailResponseDTO['stats'][number]): PokemonStat {
    return {
      name: PokemonMapper.humanize(dto.stat.name),
      baseValue: dto.base_stat,
      percentage: Math.min(100, Math.round((dto.base_stat / MAX_STAT_VALUE) * 100)),
    };
  }

  /** "https://pokeapi.co/api/v2/pokemon/25/" -> 25 */
  private static extractIdFromUrl(url: string): number {
    const segments = url.split('/').filter(Boolean);
    const id = Number(segments[segments.length - 1]);
    return Number.isFinite(id) ? id : 0;
  }

  private static capitalize(value: string): string {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  /** "special-attack" -> "Special Attack" */
  private static humanize(value: string): string {
    return value
      .split('-')
      .map(PokemonMapper.capitalize)
      .join(' ');
  }
}
