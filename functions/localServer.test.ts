import { expect } from 'chai';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { afterEach, describe, it } from 'vitest';
import { createLocalServer, type Handlers } from './localServer.ts';

describe('local API server', () => {
  let server: Server;

  afterEach(() => {
    server.close();
  });

  it('passes path and query parameters to the matching handler and returns its response', async () => {
    const providers = [{ provider_id: 8 }];
    const received: unknown[] = [];
    const url = await startServerWith({
      getMovieProviders: async (event) => {
        received.push([event.pathParameters, event.queryStringParameters]);
        return {
          statusCode: 201,
          headers: { 'Access-Control-Allow-Origin': '*' },
          body: JSON.stringify(providers),
        };
      },
    });

    const response = await fetch(`${url}/movie/42/providers?region=RO`);

    expect(received).to.deep.equal([[{ movieId: '42' }, { region: 'RO' }]]);
    expect(response.status).to.equal(201);
    expect(response.headers.get('Access-Control-Allow-Origin')).to.equal('*');
    expect(await response.json()).to.deep.equal(providers);
  });

  it('responds with 404 when no route matches the path', async () => {
    const url = await startServerWith({});

    const response = await fetch(`${url}/unknown`);

    expect(response.status).to.equal(404);
  });

  async function startServerWith(overrides: Partial<Handlers>) {
    server = createLocalServer({ ...unusedHandlers, ...overrides });
    await new Promise<void>((resolve) => server.listen(0, resolve));
    return `http://localhost:${(server.address() as AddressInfo).port}`;
  }
});

const unexpectedCall = async () => {
  throw new Error('Unexpected handler call');
};

const unusedHandlers: Handlers = {
  search: unexpectedCall,
  getMovieProviders: unexpectedCall,
  getTvProviders: unexpectedCall,
  getRegions: unexpectedCall,
  getAvailableProviders: unexpectedCall,
  getTrending: unexpectedCall,
  getMovieDetails: unexpectedCall,
  getTvDetails: unexpectedCall,
  getMovieRecommendations: unexpectedCall,
  getTvRecommendations: unexpectedCall,
  discoverMovies: unexpectedCall,
  discoverTvShows: unexpectedCall,
};
