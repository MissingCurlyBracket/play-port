import { queryOptions } from '@tanstack/react-query';
import {
  getProvidersFromCookie,
  getRegionFromCookie,
} from '../utils/cookies.ts';
import type { TitleApiInterface } from './TitleApi.ts';

interface TitleIdentity {
  type: 'movie' | 'tv';
  id: number;
}

export default function providersQuery(
  titleApi: TitleApiInterface,
  { type, id }: TitleIdentity,
) {
  const region = getRegionFromCookie();
  const providers = getProvidersFromCookie();
  return queryOptions({
    queryKey: ['providers', type, String(id), region, providers],
    queryFn: () => titleApi.getProviders({ type, id, region, providers }),
  });
}
