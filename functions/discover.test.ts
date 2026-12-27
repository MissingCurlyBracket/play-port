import { expect } from 'chai';
import { afterEach, describe, it, vi } from 'vitest';
import { discoverMovies, discoverTvShows } from './discover.ts';
import { anEvent, stubTmdb } from './testSupport.ts';

describe('discover endpoints', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('asks TMDB for well-rated movies on any of the selected subscriptions', async () => {
    const requestedUrls = stubTmdb(() => emptyPage());

    await discoverMovies(
      anEvent({
        queryStringParameters: {
          region: 'RO',
          providers: '8,337',
          genre: '35',
          rating: '7',
          runtime: '120',
          page: '2',
        },
      }),
    );

    expect(requestedUrls.map((url) => url.pathname)).to.deep.equal([
      '/3/discover/movie',
    ]);
    expect(Object.fromEntries(requestedUrls[0].searchParams)).to.deep.equal({
      page: '2',
      watch_region: 'RO',
      with_watch_monetization_types: 'flatrate',
      with_watch_providers: '8|337',
      with_genres: '35',
      'vote_average.gte': '7',
      'vote_count.gte': '100',
      'with_runtime.lte': '120',
    });
  });

  it('asks TMDB for the first unfiltered page when no parameters are given', async () => {
    const requestedUrls = stubTmdb(() => emptyPage());

    await discoverTvShows(anEvent());

    expect(requestedUrls.map(String)).to.deep.equal([
      'https://api.themoviedb.org/3/discover/tv?page=1',
    ]);
  });

  it('returns client-ready movies and the number of the next page', async () => {
    stubTmdb(() =>
      Response.json({
        page: 1,
        total_pages: 2,
        results: [
          {
            id: 603,
            title: 'The Matrix',
            overview: 'A hacker learns the truth.',
            release_date: '1999-03-31',
            poster_path: '/matrix.jpg',
            vote_average: 8.24,
          },
        ],
      }),
    );

    const response = await discoverMovies(anEvent());

    expect(response.statusCode).to.equal(200);
    expect(JSON.parse(response.body)).to.deep.equal({
      titles: [
        {
          id: 603,
          title: 'The Matrix',
          overview: 'A hacker learns the truth.',
          release_date: '1999',
          media_type: 'movie',
          poster_url: 'https://image.tmdb.org/t/p/w500/matrix.jpg',
          rating: 8.2,
        },
      ],
      next_page: 2,
    });
  });

  it('returns TV shows with blanks for missing details and no next page at the end', async () => {
    stubTmdb(() =>
      Response.json({
        page: 3,
        total_pages: 3,
        results: [{ id: 1396, name: 'Breaking Bad' }],
      }),
    );

    const response = await discoverTvShows(anEvent());

    expect(JSON.parse(response.body)).to.deep.equal({
      titles: [
        {
          id: 1396,
          title: 'Breaking Bad',
          overview: '',
          release_date: '',
          media_type: 'tv',
          poster_url: '',
          rating: 0,
        },
      ],
      next_page: null,
    });
  });

  it('stops paging at the last page TMDB serves', async () => {
    stubTmdb(() => Response.json({ page: 500, total_pages: 900, results: [] }));

    const response = await discoverMovies(anEvent());

    expect(JSON.parse(response.body).next_page).to.equal(null);
  });

  it('passes on the status and message of a TMDB error', async () => {
    const message = 'Too many requests';
    stubTmdb(() => new Response(message, { status: 429 }));

    const response = await discoverMovies(anEvent());

    expect(response.statusCode).to.equal(429);
    expect(JSON.parse(response.body)).to.deep.equal({ error: message });
  });

  it('responds with 500 when TMDB is unreachable', async () => {
    stubTmdb(() => {
      throw new TypeError('fetch failed');
    });

    const response = await discoverMovies(anEvent());

    expect(response.statusCode).to.equal(500);
    expect(JSON.parse(response.body)).to.deep.equal({
      error: 'Internal server error',
    });
  });
});

const emptyPage = () => Response.json({ page: 1, total_pages: 1, results: [] });
