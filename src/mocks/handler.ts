import { http, HttpResponse, delay } from 'msw';

const SKELETON_DEMO_DELAY_MS = 2000;
import type { SearchResult } from '../api/SearchApi.ts';
import type {
  Provider,
  Recommendation,
  TitleDetails,
} from '../api/TitleApi.ts';
import type { TrendingMovie } from '../api/TrendingApi.ts';
import type { DiscoverPage } from '../api/DiscoverApi.ts';

const mockSearchResults: SearchResult[] = [
  {
    id: 120982,
    title: 'Alan Partridge: Alpha Papa',
    overview:
      'To save his job, a famous radio DJ gets caught in a siege at his station and has to work with the police to diffuse the situation. However, things take a turn for the worse when the siege becomes a national media event. Alan sees this as an opportunity to revitalize his career and regain his status as a beloved broadcaster. But as the tension mounts and the police presence grows, Alan must decide between his own ego and the safety of the hostages. Will he become the hero he always dreamt of being, or will his antics lead to disaster? The situation spirals out of control with hilarious and dangerous consequences.',
    media_type: 'movie',
    release_date: '2013',
    poster_url: 'https://placehold.co/500x750/1a1430/c9beec?text=Alpha+Papa',
  },
  {
    id: 46583,
    title: 'Alan Partridge: Why, When, Where, How and Whom?',
    overview: 'A look back at the life of Alan Partridge.',
    media_type: 'movie',
    release_date: '2017',
    poster_url: 'https://placehold.co/500x750/1a1430/c9beec?text=Alan+P',
  },
  {
    id: 35370,
    title: 'Alan Davies: As Yet Untitled',
    overview:
      'Alan Davies acts as host to four guests from the world of comedy and entertainment. The guests are all unprepared and have no idea what is going to happen.',
    media_type: 'tv',
    release_date: '2014',
    poster_url: 'https://placehold.co/500x750/1a1430/c9beec?text=Untitled',
  },
];

const mockProviders: Provider[] = [
  {
    provider_id: 8,
    provider_name: 'Netflix',
    logo_url: 'https://placehold.co/128x128/e50914/ffffff?text=N',
  },
  {
    provider_id: 337,
    provider_name: 'Disney Plus',
    logo_url: 'https://placehold.co/128x128/0a2540/ffffff?text=D%2B',
  },
  {
    provider_id: 9,
    provider_name: 'Prime Video',
    logo_url: 'https://placehold.co/128x128/00a8e1/ffffff?text=P',
  },
];

const mockRegions = [
  { code: 'US', name: 'United States' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'CA', name: 'Canada' },
  { code: 'RO', name: 'Romania' },
];

const mockTrending: TrendingMovie[] = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  title: `Featured Movie ${i + 1}`,
  backdrop_url: `https://placehold.co/1280x720/0f0a1f/8c72d0?text=Backdrop+${i + 1}`,
  poster_url: `https://placehold.co/500x750/1a1430/c9beec?text=Featured+${i + 1}`,
}));

const mockTitleDetails: TitleDetails = {
  id: 120982,
  title: 'Alan Partridge: Alpha Papa',
  overview:
    'To save his job, a famous radio DJ gets caught in a siege at his station and has to work with the police to diffuse the situation. When fellow DJ Pat Farrell is sacked by the new corporate overlords of North Norfolk Digital, he returns to the station armed and demanding to be put back on air, sparking a tense hostage stand-off that the local press, the national news, and an opportunistic Alan Partridge all rush to exploit. Wedged between the gunman, the police negotiator, and a horde of cameras gathered outside, Alan finds himself reluctantly elevated from late-night also-ran to crisis spokesperson, and discovers that staying alive may require him to become, briefly, a slightly better person than he has ever been before.',
  release_date: '2013',
  media_type: 'movie',
  backdrop_url:
    'https://placehold.co/1280x720/0f0a1f/8c72d0?text=Title+Backdrop',
  poster_url: 'https://placehold.co/500x750/1a1430/c9beec?text=Alpha+Papa',
  imdb_id: 'tt2378281',
  imdb_rating: '6.6',
  genre: 'Comedy, Crime, Thriller',
  director: 'Declan Lowney',
  actors: [
    'Steve Coogan',
    'Colm Meaney',
    'Felicity Montagu',
    'Anna Maxwell Martin',
  ],
};

export const handlers = [
  http.get('*/search', async ({ request }) => {
    console.log('MSW intercepted: ', request.url);
    const url = new URL(request.url);
    const name = url.searchParams.get('name');

    if (!name) {
      return HttpResponse.json([]);
    }

    await delay(SKELETON_DEMO_DELAY_MS);
    return HttpResponse.json(mockSearchResults);
  }),

  http.get('*/trending', ({ request }) => {
    console.log('MSW intercepted: ', request.url);
    return HttpResponse.json(mockTrending);
  }),

  http.get('*/discover/:type', ({ request, params }) => {
    console.log('MSW intercepted: ', request.url);
    const type = params.type as 'movie' | 'tv';
    const page = Number(new URL(request.url).searchParams.get('page'));
    const mockPage: DiscoverPage = {
      titles: Array.from({ length: 20 }, (_, i) => {
        const number = (page - 1) * 20 + i + 1;
        return {
          id: 120981 + number,
          title: `Mock ${type === 'movie' ? 'Movie' : 'Show'} ${number}`,
          overview: 'A mock title that matches your filters.',
          release_date: '2024',
          media_type: type,
          poster_url: `https://placehold.co/500x750/1a1430/c9beec?text=Pick+${number}`,
          rating: 7.5,
        };
      }),
      next_page: page < 2 ? page + 1 : null,
    };
    return HttpResponse.json(mockPage);
  }),

  http.get('*/movie/:id/providers', async ({ request, params }) => {
    console.log('MSW intercepted: ', request.url);
    const url = new URL(request.url);
    const region = url.searchParams.get('region');

    await delay(SKELETON_DEMO_DELAY_MS);
    if (region) {
      const isOdd = Number(params.id) % 2 === 1;
      return HttpResponse.json(isOdd ? [] : [mockProviders[0]]);
    }

    return HttpResponse.json(mockProviders);
  }),

  http.get('*/tv/:id/providers', async ({ request, params }) => {
    console.log('MSW intercepted: ', request.url);
    const url = new URL(request.url);
    const region = url.searchParams.get('region');

    await delay(SKELETON_DEMO_DELAY_MS);
    if (region) {
      const isOdd = Number(params.id) % 2 === 1;
      return HttpResponse.json(isOdd ? [] : [mockProviders[0]]);
    }

    return HttpResponse.json(mockProviders);
  }),

  http.get('*/:type/:id/recommendations', ({ request, params }) => {
    console.log('MSW intercepted: ', request.url);
    const type = params.type as 'movie' | 'tv';
    const mockRecommendations: Recommendation[] = Array.from(
      { length: 12 },
      (_, i) => ({
        id: 130000 + i,
        title: `Similar ${type === 'movie' ? 'Movie' : 'Show'} ${i + 1}`,
        overview: '',
        release_date: '2022',
        media_type: type,
        poster_url: `https://placehold.co/500x750/1a1430/c9beec?text=Similar+${i + 1}`,
        rating: 7.1,
        available: new URL(request.url).searchParams.has('region') && i < 4,
      }),
    );
    return HttpResponse.json(mockRecommendations);
  }),

  http.get('*/movie/:id', ({ request, params }) => {
    console.log('MSW intercepted: ', request.url);
    return HttpResponse.json({
      ...mockTitleDetails,
      id: Number(params.id),
      media_type: 'movie',
    });
  }),

  http.get('*/tv/:id', ({ request, params }) => {
    console.log('MSW intercepted: ', request.url);
    return HttpResponse.json({
      ...mockTitleDetails,
      id: Number(params.id),
      media_type: 'tv',
    });
  }),

  http.get('*/regions', ({ request }) => {
    console.log('MSW intercepted: ', request.url);
    return HttpResponse.json(mockRegions);
  }),

  http.get('*/providers', ({ request }) => {
    console.log('MSW intercepted: ', request.url);
    return HttpResponse.json(mockProviders);
  }),

  http.get('*', ({ request }) => {
    console.log('Unhandled request: ', request.url);
    return;
  }),
];
