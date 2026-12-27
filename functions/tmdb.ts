export type MediaType = 'movie' | 'tv';

export interface TmdbPage<T> {
  page: number;
  total_pages: number;
  results: T[];
}

export interface TmdbTitle {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  vote_average?: number;
}

export class TmdbError extends Error {
  readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

export async function fetchTmdb<T>(
  path: string,
  parameters: Record<string, string> = {},
): Promise<T> {
  const url = new URL(`https://api.themoviedb.org/3${path}`);
  url.search = new URLSearchParams(parameters).toString();

  const response = await fetch(url.toString(), {
    headers: {
      accept: 'application/json',
      Authorization: `Bearer ${process.env.TMDB_READ_ACCESS_TOKEN}`,
    },
  });
  if (!response.ok) {
    throw new TmdbError(response.status, await response.text());
  }
  return (await response.json()) as T;
}
