import BookmarkIcon from '@mui/icons-material/Bookmark';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import { IconButton } from '@mui/material';
import {
  isInMyList,
  toggleInMyList,
  type SavedTitle,
} from '../../utils/myList.ts';
import useMyList from '../../utils/useMyList.ts';
import BaseButton from '../atoms/BaseButton.tsx';

interface SaveTitleButtonProps {
  title: SavedTitle;
  iconOnly?: boolean;
}

export default function SaveTitleButton({
  title,
  iconOnly = false,
}: Readonly<SaveTitleButtonProps>) {
  const isSaved = isInMyList(useMyList(), title);
  const icon = isSaved ? <BookmarkIcon /> : <BookmarkBorderIcon />;
  const toggle = () => toggleInMyList(title);

  if (iconOnly) {
    return (
      <IconButton
        color="primary"
        onClick={toggle}
        aria-label={
          isSaved
            ? `Remove ${title.name} from My List`
            : `Save ${title.name} to My List`
        }
      >
        {icon}
      </IconButton>
    );
  }

  return (
    <BaseButton
      variant={isSaved ? 'contained' : 'outlined'}
      startIcon={icon}
      onClick={toggle}
      sx={{ justifySelf: 'start', alignSelf: 'start' }}
    >
      {isSaved ? 'Remove from My List' : 'Save to My List'}
    </BaseButton>
  );
}
