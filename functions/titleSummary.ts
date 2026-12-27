import type { MediaType, TmdbTitle } from './tmdb.ts';

export function toTitleSummary(type: MediaType, title: TmdbTitle) {
  return {
    id: title.id,
    title:
      title.title ||
      title.name ||
      title.original_title ||
      title.original_name ||
      '',
    overview: title.overview ?? '',
    release_date: yearOf(title.release_date || title.first_air_date),
    media_type: type,
    poster_url: title.poster_path
      ? `https://image.tmdb.org/t/p/w500${title.poster_path}`
      : '',
    rating: Math.round((title.vote_average ?? 0) * 10) / 10,
  };
}

function yearOf(date = '') {
  return date.split('-')[0];
}
