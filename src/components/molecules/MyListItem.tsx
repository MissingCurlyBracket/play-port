import DeleteIcon from '@mui/icons-material/DeleteOutlined';
import { Card, IconButton } from '@mui/material';
import convertType from '../../helpers/convertType.ts';
import type { SavedTitle } from '../../utils/myList.ts';
import BaseBox from '../atoms/BaseBox.tsx';
import BaseTypography from '../atoms/BaseTypography.tsx';
import CardLink from '../atoms/CardLink.tsx';
import PosterImage from '../atoms/PosterImage.tsx';

interface MyListItemProps {
  title: SavedTitle;
  status?: string;
  onRemove: () => void;
}

export default function MyListItem({
  title,
  status,
  onRemove,
}: Readonly<MyListItemProps>) {
  return (
    <Card
      sx={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) auto',
        alignItems: 'center',
      }}
    >
      <CardLink
        to="/title/$type/$id"
        params={{ type: title.media_type, id: String(title.id) }}
        sx={{
          display: 'grid',
          gridTemplateColumns: '72px minmax(0, 1fr)',
          alignItems: 'center',
          gap: 2,
          p: 2,
        }}
      >
        <PosterImage src={title.poster} />
        <BaseBox>
          <BaseTypography variant="h6" component="h2">
            {title.name}
          </BaseTypography>
          <BaseTypography variant="body2" color="textSecondary">
            {convertType(title.media_type)}
          </BaseTypography>
          {status && <BaseTypography variant="body2">{status}</BaseTypography>}
        </BaseBox>
      </CardLink>
      <IconButton
        aria-label={`Remove ${title.name} from My List`}
        onClick={onRemove}
        sx={{ mx: 1 }}
      >
        <DeleteIcon />
      </IconButton>
    </Card>
  );
}
