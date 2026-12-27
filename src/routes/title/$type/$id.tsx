import { createFileRoute } from '@tanstack/react-router';
import MoreLikeThis from '../../../components/organisms/MoreLikeThis.tsx';
import TitlePage from '../../../pages/TitlePage.tsx';
import { useQuery } from '@tanstack/react-query';
import providersQuery from '../../../api/providersQuery.ts';
import recommendationsQuery from '../../../api/recommendationsQuery.ts';
import { hasPreferencesInCookies } from '../../../utils/cookies.ts';

export const Route = createFileRoute('/title/$type/$id')({
  component: TitleComponent,
  loader: async ({
    context: { queryClient, titleApi },
    params: { id, type },
  }) => {
    await queryClient.prefetchQuery({
      queryKey: ['title', type, id],
      queryFn: async () =>
        await titleApi.getTitle({
          id: Number(id),
          type: type as 'movie' | 'tv',
        }),
    });
    queryClient.prefetchQuery(
      providersQuery(titleApi, {
        type: type as 'movie' | 'tv',
        id: Number(id),
      }),
    );
    queryClient.prefetchQuery(
      recommendationsQuery(titleApi, {
        type: type as 'movie' | 'tv',
        id: Number(id),
      }),
    );
  },
});

function TitleComponent() {
  const { id, type } = Route.useParams();
  const { titleApi } = Route.useRouteContext();

  const { data: titleDetails } = useQuery({
    queryKey: ['title', type, id],
    queryFn: async () =>
      await titleApi.getTitle({
        id: Number(id),
        type: type as 'movie' | 'tv',
      }),
  });

  const { data: providersList, isLoading: providersLoading } = useQuery(
    providersQuery(titleApi, { type: type as 'movie' | 'tv', id: Number(id) }),
  );

  const recommendations = useQuery(
    recommendationsQuery(titleApi, {
      type: type as 'movie' | 'tv',
      id: Number(id),
    }),
  );

  return (
    <TitlePage
      title={titleDetails}
      providers={providersList}
      providersLoading={providersLoading}
      moreLikeThis={
        <MoreLikeThis
          recommendations={recommendations.data}
          isLoading={recommendations.isLoading}
          error={recommendations.error}
          hasPreferences={hasPreferencesInCookies()}
        />
      }
    />
  );
}
