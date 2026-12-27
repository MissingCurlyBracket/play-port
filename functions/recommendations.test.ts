import { expect } from 'chai';
import { afterEach, describe, it, vi } from 'vitest';
import {
  getMovieRecommendations,
  getTvRecommendations,
} from './recommendations.ts';
import { anEvent, stubTmdb } from './testSupport.ts';

describe('recommendation endpoints', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('puts titles on the selected subscriptions first, keeping TMDB order otherwise', async () => {
    const [rentOnly, onNetflix, unavailable, onDisney] = [1, 2, 3, 4];
    stubTmdb(({ pathname }) => {
      const offers: Record<string, unknown> = {
        [`/3/movie/${rentOnly}/watch/providers`]: {
          rent: [{ provider_id: 8 }],
        },
        [`/3/movie/${onNetflix}/watch/providers`]: {
          flatrate: [{ provider_id: 8 }],
        },
        [`/3/movie/${onDisney}/watch/providers`]: {
          flatrate: [{ provider_id: 337 }],
        },
      };
      return pathname === '/3/movie/603/recommendations'
        ? recommending(rentOnly, onNetflix, unavailable, onDisney)
        : Response.json({ results: { RO: offers[pathname] } });
    });

    const response = await getMovieRecommendations(
      anEvent({
        pathParameters: { movieId: '603' },
        queryStringParameters: { region: 'RO', providers: '8,337' },
      }),
    );

    expect(response.statusCode).to.equal(200);
    expect(availabilityById(response.body)).to.deep.equal([
      [onNetflix, true],
      [onDisney, true],
      [rentOnly, false],
      [unavailable, false],
    ]);
  });

  it('returns TV recommendations without checking availability when no services are selected', async () => {
    const requestedUrls = stubTmdb(() => recommending(60059));

    const response = await getTvRecommendations(
      anEvent({ pathParameters: { seriesId: '1396' } }),
    );

    expect(requestedUrls.map((url) => url.pathname)).to.deep.equal([
      '/3/tv/1396/recommendations',
    ]);
    expect(JSON.parse(response.body)).to.deep.equal([
      {
        id: 60059,
        title: 'Title 60059',
        overview: '',
        release_date: '',
        media_type: 'tv',
        poster_url: '',
        rating: 0,
        available: false,
      },
    ]);
  });

  it('treats a title as unavailable when its availability check fails', async () => {
    const recommended = 7;
    stubTmdb(({ pathname }) =>
      pathname.endsWith('/recommendations')
        ? recommending(recommended)
        : new Response('Too many requests', { status: 429 }),
    );

    const response = await getMovieRecommendations(
      anEvent({
        pathParameters: { movieId: '603' },
        queryStringParameters: { region: 'RO', providers: '8' },
      }),
    );

    expect(availabilityById(response.body)).to.deep.equal([
      [recommended, false],
    ]);
  });

  it('returns at most twelve titles', async () => {
    stubTmdb(() =>
      recommending(...Array.from({ length: 20 }, (_, index) => index + 1)),
    );

    const response = await getMovieRecommendations(
      anEvent({ pathParameters: { movieId: '603' } }),
    );

    expect(JSON.parse(response.body)).to.have.length(12);
  });

  it('responds with 400 when the title id is missing', async () => {
    const response = await getMovieRecommendations(anEvent());

    expect(response.statusCode).to.equal(400);
    expect(JSON.parse(response.body)).to.deep.equal({
      error: 'Missing movieId parameter',
    });
  });
});

function recommending(...ids: number[]) {
  return Response.json({
    page: 1,
    total_pages: 1,
    results: ids.map((id) => ({ id, title: `Title ${id}` })),
  });
}

function availabilityById(body: string) {
  const titles: { id: number; available: boolean }[] = JSON.parse(body);
  return titles.map(({ id, available }) => [id, available]);
}
