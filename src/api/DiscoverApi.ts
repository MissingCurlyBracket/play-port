import type { TonightFilters } from '../helpers/tonightFilters.ts';
import type { SearchResult } from './SearchApi.ts';

export interface DiscoveredTitle extends SearchResult {
  media_type: 'movie' | 'tv';
  rating: number;
}

export interface DiscoverPage {
  titles: DiscoveredTitle[];
  next_page: number | null;
}

export interface DiscoverParams {
  filters: TonightFilters;
  page: number;
  region?: string;
  providers?: string;
}

export interface DiscoverApiInterface {
  discover(params: DiscoverParams): Promise<DiscoverPage>;
}

export default class DiscoverApi implements DiscoverApiInterface {
  private readonly baseUrl: string;

  constructor() {
    this.baseUrl = import.meta.env.VITE_API_BASE_URL;
  }

  async discover({
    filters: { type, genre, rating, runtime },
    page,
    region,
    providers,
  }: DiscoverParams): Promise<DiscoverPage> {
    const url = new URL(`${this.baseUrl}/discover/${type}`);
    const parameters = { page, genre, rating, runtime, region, providers };
    for (const [name, value] of Object.entries(parameters)) {
      if (value !== undefined) {
        url.searchParams.append(name, String(value));
      }
    }

    const response = await fetch(url.toString());

    if (!response.ok) {
      throw new Error(`Error finding titles: ${response.statusText}`);
    }

    return await response.json();
  }
}
