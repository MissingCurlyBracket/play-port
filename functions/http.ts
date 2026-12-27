import { TmdbError } from './tmdb.ts';

export const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Credentials': true,
  'Content-Type': 'application/json',
};

export function jsonResponse(statusCode: number, body: unknown) {
  return { statusCode, headers, body: JSON.stringify(body) };
}

export async function respondWith(load: () => Promise<unknown>) {
  try {
    return jsonResponse(200, await load());
  } catch (error) {
    if (error instanceof TmdbError) {
      return jsonResponse(error.statusCode, { error: error.message });
    }
    return jsonResponse(500, { error: 'Internal server error' });
  }
}
