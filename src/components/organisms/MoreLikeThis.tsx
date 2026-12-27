import type { Recommendation } from '../../api/TitleApi.ts';
import BaseAlert from '../atoms/BaseAlert.tsx';
import BaseBox from '../atoms/BaseBox.tsx';
import BaseTypography from '../atoms/BaseTypography.tsx';
import LoadingSpinner from '../atoms/LoadingSpinner.tsx';
import PlainList from '../atoms/PlainList.tsx';
import PosterCard from '../molecules/PosterCard.tsx';

interface MoreLikeThisProps {
  recommendations?: Recommendation[];
  isLoading: boolean;
  error: Error | null;
  hasPreferences: boolean;
}

export default function MoreLikeThis({
  recommendations = [],
  isLoading,
  error,
  hasPreferences,
}: Readonly<MoreLikeThisProps>) {
  const hasNothingToShow = !isLoading && !error && recommendations.length === 0;
  if (hasNothingToShow) return null;

  return (
    <BaseBox
      component="section"
      aria-labelledby="more-like-this"
      sx={{ mt: 6, px: { xs: 1, md: 0 }, display: 'grid', gap: 2 }}
    >
      <BaseTypography id="more-like-this" variant="h5" component="h2">
        More like this
      </BaseTypography>
      {!hasPreferences && (
        <BaseTypography variant="body2" color="textSecondary">
          Set your region and providers in Preferences on the home page to see
          which of these are on your services.
        </BaseTypography>
      )}
      {isLoading && <LoadingSpinner aria-label="Loading similar titles" />}
      {error && <BaseAlert severity="error">{error.message}</BaseAlert>}
      <PlainList
        sx={{
          gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
          gap: 2,
        }}
      >
        {recommendations.map((title) => (
          <li key={title.id}>
            <PosterCard title={title} />
          </li>
        ))}
      </PlainList>
    </BaseBox>
  );
}
