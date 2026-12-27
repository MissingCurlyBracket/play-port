export const routes = [
  { path: '/search', handler: 'search' },
  { path: '/movie/{movieId}/providers', handler: 'getMovieProviders' },
  { path: '/tv/{seriesId}/providers', handler: 'getTvProviders' },
  { path: '/regions', handler: 'getRegions' },
  { path: '/providers', handler: 'getAvailableProviders' },
  { path: '/trending', handler: 'getTrending' },
  { path: '/movie/{movieId}', handler: 'getMovieDetails' },
  { path: '/tv/{seriesId}', handler: 'getTvDetails' },
  {
    path: '/movie/{movieId}/recommendations',
    handler: 'getMovieRecommendations',
  },
  { path: '/tv/{seriesId}/recommendations', handler: 'getTvRecommendations' },
  { path: '/discover/movie', handler: 'discoverMovies' },
  { path: '/discover/tv', handler: 'discoverTvShows' },
] as const satisfies readonly {
  path: string;
  handler: keyof typeof import('./handler.ts');
}[];
