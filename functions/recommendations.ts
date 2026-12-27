import type { APIGatewayProxyEvent } from 'aws-lambda';
import { jsonResponse, respondWith } from './http.ts';
import { toTitleSummary } from './titleSummary.ts';
import {
  fetchTmdb,
  type MediaType,
  type TmdbPage,
  type TmdbTitle,
} from './tmdb.ts';

const MAXIMUM_RECOMMENDATIONS = 12;

interface WatchProviders {
  results: Record<string, { flatrate?: { provider_id: number }[] } | undefined>;
}

interface Subscriptions {
  region: string;
  providerIds: Set<number>;
}

export const getMovieRecommendations = async (event: APIGatewayProxyEvent) => {
  const movieId = event.pathParameters?.movieId;
  return movieId
    ? respondWith(() => recommend('movie', movieId, subscriptionsIn(event)))
    : jsonResponse(400, { error: 'Missing movieId parameter' });
};

export const getTvRecommendations = async (event: APIGatewayProxyEvent) => {
  const seriesId = event.pathParameters?.seriesId;
  return seriesId
    ? respondWith(() => recommend('tv', seriesId, subscriptionsIn(event)))
    : jsonResponse(400, { error: 'Missing seriesId parameter' });
};

function subscriptionsIn({
  queryStringParameters,
}: APIGatewayProxyEvent): Subscriptions | undefined {
  const { region, providers } = queryStringParameters ?? {};
  return region && providers
    ? { region, providerIds: new Set(providers.split(',').map(Number)) }
    : undefined;
}

async function recommend(
  type: MediaType,
  id: string,
  subscriptions?: Subscriptions,
) {
  const { results } = await fetchTmdb<TmdbPage<TmdbTitle>>(
    `/${type}/${id}/recommendations`,
  );
  const titles = await Promise.all(
    results.map(async (title) => ({
      ...toTitleSummary(type, title),
      available: subscriptions
        ? await isOnSubscriptions(type, title.id, subscriptions)
        : false,
    })),
  );
  return availableFirst(titles).slice(0, MAXIMUM_RECOMMENDATIONS);
}

async function isOnSubscriptions(
  type: MediaType,
  id: number,
  { region, providerIds }: Subscriptions,
): Promise<boolean> {
  try {
    const { results } = await fetchTmdb<WatchProviders>(
      `/${type}/${id}/watch/providers`,
    );
    const offers = results[region]?.flatrate ?? [];
    return offers.some(({ provider_id }) => providerIds.has(provider_id));
  } catch {
    return false;
  }
}

function availableFirst<T extends { available: boolean }>(titles: T[]): T[] {
  return titles.toSorted(
    (one, other) => Number(other.available) - Number(one.available),
  );
}
