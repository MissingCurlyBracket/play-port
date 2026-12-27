interface Option {
  value: number;
  label: string;
}

interface SharedFilters {
  genre?: number;
  rating?: number;
}

interface MovieFilters extends SharedFilters {
  type: 'movie';
  runtime?: number;
}

interface TvFilters extends SharedFilters {
  type: 'tv';
  runtime?: never;
}

export type TonightFilters = MovieFilters | TvFilters;

export const genreOptions: Record<TonightFilters['type'], Option[]> = {
  movie: [
    { value: 28, label: 'Action' },
    { value: 12, label: 'Adventure' },
    { value: 16, label: 'Animation' },
    { value: 35, label: 'Comedy' },
    { value: 80, label: 'Crime' },
    { value: 99, label: 'Documentary' },
    { value: 18, label: 'Drama' },
    { value: 10751, label: 'Family' },
    { value: 14, label: 'Fantasy' },
    { value: 36, label: 'History' },
    { value: 27, label: 'Horror' },
    { value: 10402, label: 'Music' },
    { value: 9648, label: 'Mystery' },
    { value: 10749, label: 'Romance' },
    { value: 878, label: 'Science Fiction' },
    { value: 53, label: 'Thriller' },
    { value: 10752, label: 'War' },
    { value: 37, label: 'Western' },
  ],
  tv: [
    { value: 10759, label: 'Action & Adventure' },
    { value: 16, label: 'Animation' },
    { value: 35, label: 'Comedy' },
    { value: 80, label: 'Crime' },
    { value: 99, label: 'Documentary' },
    { value: 18, label: 'Drama' },
    { value: 10751, label: 'Family' },
    { value: 10762, label: 'Kids' },
    { value: 9648, label: 'Mystery' },
    { value: 10764, label: 'Reality' },
    { value: 10765, label: 'Sci-Fi & Fantasy' },
    { value: 10768, label: 'War & Politics' },
    { value: 37, label: 'Western' },
  ],
};

export const ratingOptions: Option[] = [
  { value: 6, label: '6 or higher' },
  { value: 7, label: '7 or higher' },
  { value: 8, label: '8 or higher' },
];

export const runtimeOptions: Option[] = [
  { value: 90, label: 'Up to 1h 30m' },
  { value: 120, label: 'Up to 2h' },
  { value: 150, label: 'Up to 2h 30m' },
];

export function parseTonightFilters(
  search: Record<string, unknown>,
): TonightFilters {
  const type = search.type === 'tv' ? 'tv' : 'movie';
  const shared = {
    ...offered('genre', genreOptions[type], search),
    ...offered('rating', ratingOptions, search),
  };
  return type === 'tv'
    ? { type, ...shared }
    : { type, ...shared, ...offered('runtime', runtimeOptions, search) };
}

function offered(
  name: 'genre' | 'rating' | 'runtime',
  options: Option[],
  search: Record<string, unknown>,
) {
  const option = options.find(({ value }) => value === search[name]);
  return option && { [name]: option.value };
}
