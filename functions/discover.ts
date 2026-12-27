import type { APIGatewayProxyEvent } from 'aws-lambda';
import { respondWith } from './http.ts';
import { toTitleSummary } from './titleSummary.ts';
import {
  fetchTmdb,
  type MediaType,
  type TmdbPage,
  type TmdbTitle,
} from './tmdb.ts';

const LAST_PAGE_TMDB_SERVES = 500;
const MINIMUM_VOTES_FOR_A_RELIABLE_RATING = '100';

type Query = NonNullable<APIGatewayProxyEvent['queryStringParameters']>;

export const discoverMovies = (event: APIGatewayProxyEvent) =>
  respondWith(() => discover('movie', event.queryStringParameters ?? {}));

export const discoverTvShows = (event: APIGatewayProxyEvent) =>
  respondWith(() => discover('tv', event.queryStringParameters ?? {}));

async function discover(type: MediaType, query: Query) {
  const { page, total_pages, results } = await fetchTmdb<TmdbPage<TmdbTitle>>(
    `/discover/${type}`,
    toDiscoverParameters(query),
  );
  const lastPage = Math.min(total_pages, LAST_PAGE_TMDB_SERVES);

  return {
    titles: results.map((title) => toTitleSummary(type, title)),
    next_page: page < lastPage ? page + 1 : null,
  };
}

function toDiscoverParameters({
  page,
  region,
  providers,
  genre,
  rating,
  runtime,
}: Query): Record<string, string> {
  return {
    page: page ?? '1',
    ...(region && {
      watch_region: region,
      with_watch_monetization_types: 'flatrate',
    }),
    ...(region &&
      providers && { with_watch_providers: providers.replaceAll(',', '|') }),
    ...(genre && { with_genres: genre }),
    ...(rating && {
      'vote_average.gte': rating,
      'vote_count.gte': MINIMUM_VOTES_FOR_A_RELIABLE_RATING,
    }),
    ...(runtime && { 'with_runtime.lte': runtime }),
  };
}
