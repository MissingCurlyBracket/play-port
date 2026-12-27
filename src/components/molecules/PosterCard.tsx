import { Card } from '@mui/material';
import type { Recommendation } from '../../api/TitleApi.ts';
import BaseTypography from '../atoms/BaseTypography.tsx';
import CardLink from '../atoms/CardLink.tsx';
import PosterImage from '../atoms/PosterImage.tsx';

interface PosterCardProps {
  title: Recommendation;
}

export default function PosterCard({ title }: Readonly<PosterCardProps>) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardLink
        to="/title/$type/$id"
        params={{ type: title.media_type, id: String(title.id) }}
        sx={{ height: '100%', p: 1.5, display: 'grid', alignContent: 'start' }}
      >
        <PosterImage src={title.poster_url ?? ''} />
        <BaseTypography variant="subtitle2" component="h3" sx={{ mt: 1 }}>
          {title.title}
        </BaseTypography>
        <BaseTypography variant="caption" color="textSecondary">
          {title.release_date}
        </BaseTypography>
        {title.available && (
          <BaseTypography variant="caption" color="primary.light">
            On your services
          </BaseTypography>
        )}
      </CardLink>
    </Card>
  );
}
