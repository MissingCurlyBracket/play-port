import { expect } from 'chai';
import TitleApi from './TitleApi';

describe('TitleApi recommendations', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.com');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('requests recommendations for the selected services and returns them', async () => {
    const recommendations = [{ id: 1, available: true }];
    const fetchStub = vi.fn().mockResolvedValue(Response.json(recommendations));
    vi.stubGlobal('fetch', fetchStub);

    const result = await new TitleApi().getRecommendations({
      type: 'movie',
      id: 603,
      region: 'RO',
      providers: '8,337',
    });

    expect(fetchStub.mock.calls).to.deep.equal([
      [
        'https://api.example.com/movie/603/recommendations?region=RO&providers=8%2C337',
      ],
    ]);
    expect(result).to.deep.equal(recommendations);
  });

  it('throws when recommendations cannot be loaded', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          new Response(null, { status: 500, statusText: 'Server Error' }),
        ),
    );

    const error = await new TitleApi()
      .getRecommendations({ type: 'tv', id: 1396 })
      .catch((reason: Error) => reason);

    expect(error).to.be.instanceOf(Error);
    expect((error as Error).message).to.equal(
      'Error fetching recommendations: Server Error',
    );
  });
});
