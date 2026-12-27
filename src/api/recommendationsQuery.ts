import { queryOptions } from '@tanstack/react-query';
import {
  getProvidersFromCookie,
  getRegionFromCookie,
} from '../utils/cookies.ts';
import type { TitleApiInterface } from './TitleApi.ts';

const FIVE_MINUTES = 5 * 60 * 1000;

interface TitleIdentity {
  type: 'movie' | 'tv';
  id: number;
}

export default function recommendationsQuery(
  titleApi: TitleApiInterface,
  { type, id }: TitleIdentity,
) {
  const region = getRegionFromCookie();
  const providers = getProvidersFromCookie();
  return queryOptions({
    queryKey: ['recommendations', type, String(id), region, providers],
    queryFn: () => titleApi.getRecommendations({ type, id, region, providers }),
    staleTime: FIVE_MINUTES,
  });
}
