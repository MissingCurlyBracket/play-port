import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import shuffle from '../helpers/shuffle.ts';
import {
  batchAt,
  needsAnotherPage,
  uniqueTitles,
} from '../helpers/titleBatches.ts';
import { parseTonightFilters } from '../helpers/tonightFilters.ts';
import TonightPage from '../pages/TonightPage.tsx';
import {
  getProvidersFromCookie,
  getRegionFromCookie,
  hasPreferencesInCookies,
} from '../utils/cookies.ts';

export const Route = createFileRoute('/tonight')({
  validateSearch: parseTonightFilters,
  component: TonightRoute,
});

function TonightRoute() {
  const filters = Route.useSearch();
  const { discoverApi } = Route.useRouteContext();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const region = getRegionFromCookie();
  const providers = getProvidersFromCookie();

  const discoverKey = ['discover', filters, region, providers];
  const batchKey = ['discover-batch', filters, region, providers];

  const { data: batch } = useQuery({
    queryKey: batchKey,
    queryFn: () => 0,
    initialData: 0,
    staleTime: Infinity,
  });

  const { data, error, isFetching, hasNextPage, fetchNextPage } =
    useInfiniteQuery({
      queryKey: discoverKey,
      queryFn: async ({ pageParam }) => {
        const page = await discoverApi.discover({
          filters,
          page: pageParam,
          region,
          providers,
        });
        return { ...page, titles: shuffle(page.titles) };
      },
      initialPageParam: 1,
      getNextPageParam: ({ next_page }) => next_page,
      staleTime: Infinity,
    });

  const titles = uniqueTitles(data?.pages.flatMap((page) => page.titles) ?? []);
  const nextBatch = batch + 1;

  const showNextBatch = async () => {
    if (hasNextPage && needsAnotherPage(titles.length, nextBatch)) {
      const { isError } = await fetchNextPage();
      if (isError) return;
    }
    queryClient.setQueryData(batchKey, nextBatch);
  };

  return (
    <TonightPage
      filters={filters}
      onFiltersChange={(search) => navigate({ search, replace: true })}
      hasPreferences={hasPreferencesInCookies()}
      titles={batchAt(titles, batch)}
      isLoading={isFetching}
      error={error}
      canShowMore={hasNextPage || batchAt(titles, nextBatch).length > 0}
      onShowMore={showNextBatch}
    />
  );
}
