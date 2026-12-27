import { expect } from 'chai';
import DiscoverApi from './DiscoverApi';

describe('DiscoverApi', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.com');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('requests the page with every chosen filter and returns it', async () => {
    const page = { titles: [], next_page: 3 };
    const fetchStub = vi.fn().mockResolvedValue(Response.json(page));
    vi.stubGlobal('fetch', fetchStub);

    const result = await new DiscoverApi().discover({
      filters: { type: 'movie', genre: 35, rating: 7, runtime: 120 },
      page: 2,
      region: 'RO',
      providers: '8,337',
    });

    expect(fetchStub.mock.calls).to.deep.equal([
      [
        'https://api.example.com/discover/movie?page=2&genre=35&rating=7&runtime=120&region=RO&providers=8%2C337',
      ],
    ]);
    expect(result).to.deep.equal(page);
  });

  it('leaves out filters that are not set', async () => {
    const fetchStub = vi
      .fn()
      .mockResolvedValue(Response.json({ titles: [], next_page: null }));
    vi.stubGlobal('fetch', fetchStub);

    await new DiscoverApi().discover({ filters: { type: 'tv' }, page: 1 });

    expect(fetchStub.mock.calls).to.deep.equal([
      ['https://api.example.com/discover/tv?page=1'],
    ]);
  });

  it('throws when the response is not ok', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          new Response(null, { status: 500, statusText: 'Server Error' }),
        ),
    );

    const error = await new DiscoverApi()
      .discover({ filters: { type: 'tv' }, page: 1 })
      .catch((reason: Error) => reason);

    expect(error).to.be.instanceOf(Error);
    expect((error as Error).message).to.equal(
      'Error finding titles: Server Error',
    );
  });
});
