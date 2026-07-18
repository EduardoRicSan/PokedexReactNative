import { PokemonMapper } from '../../../src/data/mappers/PokemonMapper';
import { PokemonDetailResponseDTO } from '../../../src/data/dto/PokemonDetailDTO';
import { PokemonListItemDTO } from '../../../src/data/dto/PokemonListDTO';

describe('PokemonMapper.toEntityFromListItem', () => {
  it('extracts the numeric id from the trailing URL segment and capitalizes the name', () => {
    const dto: PokemonListItemDTO = { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' };

    const entity = PokemonMapper.toEntityFromListItem(dto);

    expect(entity.id).toBe(1);
    expect(entity.name).toBe('Bulbasaur');
    expect(entity.imageUrl).toContain('/1.png');
  });
});

describe('PokemonMapper.toDetailEntity', () => {
  const baseDto: PokemonDetailResponseDTO = {
    id: 25,
    name: 'pikachu',
    height: 4,
    weight: 60,
    base_experience: 112,
    sprites: {
      front_default: 'https://example.com/front.png',
      other: { 'official-artwork': { front_default: 'https://example.com/artwork.png' } },
    },
    types: [
      { slot: 1, type: { name: 'electric' } },
    ],
    abilities: [
      { is_hidden: false, ability: { name: 'static' } },
      { is_hidden: true, ability: { name: 'lightning-rod' } },
    ],
    stats: [{ base_stat: 35, stat: { name: 'hp' } }],
  };

  it('converts decimetres/hectograms to metres/kilograms', () => {
    const entity = PokemonMapper.toDetailEntity(baseDto);

    expect(entity.heightInMeters).toBeCloseTo(0.4);
    expect(entity.weightInKilograms).toBeCloseTo(6);
  });

  it('prefers the official artwork sprite when available', () => {
    const entity = PokemonMapper.toDetailEntity(baseDto);
    expect(entity.imageUrl).toBe('https://example.com/artwork.png');
  });

  it('falls back to the base sprite id URL when no sprite is present', () => {
    const dtoWithoutSprites: PokemonDetailResponseDTO = {
      ...baseDto,
      sprites: { front_default: null },
    };

    const entity = PokemonMapper.toDetailEntity(dtoWithoutSprites);
    expect(entity.imageUrl).toContain('/25.png');
  });

  it('humanizes hyphenated ability and stat names', () => {
    const entity = PokemonMapper.toDetailEntity(baseDto);

    expect(entity.abilities.map((a) => a.name)).toEqual(['Static', 'Lightning Rod']);
    // Non-null assertion is safe here: `noUncheckedIndexedAccess` treats every
    // array index as possibly out of bounds, but this index is backed by the
    // fixed `baseDto.abilities` fixture above, which always has 2 entries.
    expect(entity.abilities[1]!.isHidden).toBe(true);
  });

  it('caps stat percentage at 100', () => {
    const dtoWithHighStat: PokemonDetailResponseDTO = {
      ...baseDto,
      stats: [{ base_stat: 999, stat: { name: 'attack' } }],
    };

    const entity = PokemonMapper.toDetailEntity(dtoWithHighStat);
    expect(entity.stats[0]!.percentage).toBe(100);
  });
});
