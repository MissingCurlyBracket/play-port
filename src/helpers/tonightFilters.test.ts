import { expect } from 'chai';
import { parseTonightFilters } from './tonightFilters';

describe('parseTonightFilters', () => {
  it('defaults to movies without filters', () => {
    expect(parseTonightFilters({})).to.deep.equal({ type: 'movie' });
  });

  it('keeps every filter offered for movies', () => {
    const search = { type: 'movie', genre: 35, rating: 7, runtime: 120 };

    expect(parseTonightFilters(search)).to.deep.equal(search);
  });

  it('drops the runtime for TV shows', () => {
    expect(
      parseTonightFilters({ type: 'tv', genre: 18, runtime: 120 }),
    ).to.deep.equal({ type: 'tv', genre: 18 });
  });

  it('drops a genre that only exists for the other type', () => {
    const horrorMovies = 27;

    expect(
      parseTonightFilters({ type: 'tv', genre: horrorMovies }),
    ).to.deep.equal({ type: 'tv' });
  });

  it('drops values that are not offered', () => {
    expect(
      parseTonightFilters({
        type: 'podcast',
        genre: 'funny',
        rating: 99,
        runtime: -1,
      }),
    ).to.deep.equal({ type: 'movie' });
  });
});
