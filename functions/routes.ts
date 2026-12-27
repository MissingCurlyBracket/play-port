export const routes = [
  { path: '/search', handler: 'search' },
  { path: '/movie/{movieId}/providers', handler: 'getMovieProviders' },
  { path: '/tv/{seriesId}/providers', handler: 'getTvProviders' },
  { path: '/regions', handler: 'getRegions' },
  { path: '/providers', handler: 'getAvailableProviders' },
  { path: '/trending', handler: 'getTrending' },
  { path: '/movie/{movieId}', handler: 'getMovieDetails' },
  { path: '/tv/{seriesId}', handler: 'getTvDetails' },
  { path: '/popular/movie', handler: 'getPopularMovies' },
  { path: '/popular/tv', handler: 'getPopularTvShows' },
] as const satisfies readonly {
  path: string;
  handler: keyof typeof import('./handler.ts');
}[];
