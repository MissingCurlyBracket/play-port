import { createFileRoute } from '@tanstack/react-router';
import TitlePage from '../../../pages/TitlePage.tsx';
import { useQuery } from '@tanstack/react-query';
import providersQuery from '../../../api/providersQuery.ts';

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

  return (
    <TitlePage
      title={titleDetails}
      providers={providersList}
      providersLoading={providersLoading}
    />
  );
}
