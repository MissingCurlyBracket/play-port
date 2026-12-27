import { useQueries } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import providersQuery from '../api/providersQuery.ts';
import getAvailability from '../helpers/getAvailability.ts';
import MyListPage from '../pages/MyListPage.tsx';
import { hasPreferencesInCookies } from '../utils/cookies.ts';
import {
  myListSnapshot,
  parseMyList,
  removeFromMyList,
} from '../utils/myList.ts';
import useMyList from '../utils/useMyList.ts';

export const Route = createFileRoute('/mylist')({
  component: MyListRoute,
  loader: ({ context: { queryClient, titleApi } }) => {
    if (!hasPreferencesInCookies()) return;
    for (const { media_type, id } of parseMyList(myListSnapshot())) {
      queryClient.prefetchQuery(
        providersQuery(titleApi, { type: media_type, id }),
      );
    }
  },
});

function MyListRoute() {
  const { titleApi } = Route.useRouteContext();
  const titles = useMyList();
  const hasPreferences = hasPreferencesInCookies();

  const providerQueries = useQueries({
    queries: titles.map(({ media_type, id }) => ({
      ...providersQuery(titleApi, { type: media_type, id }),
      enabled: hasPreferences,
    })),
  });

  return (
    <MyListPage
      entries={titles.map((title, index) => ({
        title,
        availability: getAvailability({
          hasPreferences,
          providers: providerQueries[index].data,
        }),
        isChecking: providerQueries[index].isLoading,
      }))}
      hasPreferences={hasPreferences}
      onRemove={removeFromMyList}
    />
  );
}
