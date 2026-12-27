import type { DiscoveredTitle } from '../api/DiscoverApi.ts';
import BaseAlert from '../components/atoms/BaseAlert.tsx';
import BaseBox from '../components/atoms/BaseBox.tsx';
import BaseButton from '../components/atoms/BaseButton.tsx';
import BaseTypography from '../components/atoms/BaseTypography.tsx';
import LoadingSpinner from '../components/atoms/LoadingSpinner.tsx';
import PlainList from '../components/atoms/PlainList.tsx';
import TitleItem from '../components/molecules/TitleItem.tsx';
import TonightFilterBar from '../components/organisms/TonightFilterBar.tsx';
import ListPageTemplate from '../components/templates/ListPageTemplate.tsx';
import type { TonightFilters } from '../helpers/tonightFilters.ts';

interface TonightPageProps {
  filters: TonightFilters;
  onFiltersChange: (filters: TonightFilters) => void;
  hasPreferences: boolean;
  titles: DiscoveredTitle[];
  isLoading: boolean;
  error: Error | null;
  canShowMore: boolean;
  onShowMore: () => void;
}

export default function TonightPage({
  filters,
  onFiltersChange,
  hasPreferences,
  titles,
  isLoading,
  error,
  canShowMore,
  onShowMore,
}: Readonly<TonightPageProps>) {
  const nothingFound = !isLoading && !error && titles.length === 0;

  return (
    <ListPageTemplate heading="What should I watch tonight?">
      {!hasPreferences && (
        <BaseAlert severity="info">
          These titles may not be on your services. Set your region and
          providers in Preferences on the home page.
        </BaseAlert>
      )}
      <TonightFilterBar filters={filters} onChange={onFiltersChange} />
      {error && <BaseAlert severity="error">{error.message}</BaseAlert>}
      <BaseBox aria-live="polite" aria-busy={isLoading}>
        {isLoading && <LoadingSpinner aria-label="Finding titles" />}
        {nothingFound && (
          <BaseTypography color="textSecondary">
            Nothing matches. Try another genre, a lower rating or a longer
            length.
          </BaseTypography>
        )}
        {!isLoading && (
          <PlainList>
            {titles.map((title) => (
              <li key={title.id}>
                <TitleItem title={title} rating={title.rating} />
              </li>
            ))}
          </PlainList>
        )}
      </BaseBox>
      {canShowMore && (
        <BaseButton
          variant="contained"
          onClick={onShowMore}
          disabled={isLoading}
          sx={{ justifySelf: 'start' }}
        >
          Show me 3 more
        </BaseButton>
      )}
    </ListPageTemplate>
  );
}
