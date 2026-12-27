import MovieIcon from '@mui/icons-material/Movie';
import TvIcon from '@mui/icons-material/Tv';
import BaseBox from '../atoms/BaseBox';
import BaseTypography from '../atoms/BaseTypography';
import LinkButton from '../atoms/LinkButton';

interface SuggestionButtonsProps {
  hasPreferences: boolean;
}

const buttonSx = {
  backgroundColor: 'rgba(26, 20, 48, 0.6)',
  backdropFilter: 'blur(8px)',
  borderColor: 'rgba(169, 148, 222, 0.4)',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.45)',
  transition:
    'border-color 160ms ease, box-shadow 160ms ease, color 160ms ease',
  '&:hover, &:focus-visible': {
    backgroundColor: 'rgba(26, 20, 48, 0.6)',
    borderColor: 'primary.main',
    boxShadow: '0 8px 36px rgba(140, 114, 208, 0.3)',
    color: 'primary.light',
  },
};

export default function SuggestionButtons({
  hasPreferences,
}: Readonly<SuggestionButtonsProps>) {
  return (
    <BaseBox
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
      }}
    >
      <BaseBox
        sx={{
          display: 'flex',
          gap: 2,
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        <LinkButton
          to="/tonight"
          search={{ type: 'movie' }}
          variant="outlined"
          color="primary"
          startIcon={<MovieIcon />}
          sx={buttonSx}
        >
          Suggest a movie
        </LinkButton>
        <LinkButton
          to="/tonight"
          search={{ type: 'tv' }}
          variant="outlined"
          color="primary"
          startIcon={<TvIcon />}
          sx={buttonSx}
        >
          Suggest a TV show
        </LinkButton>
      </BaseBox>
      {!hasPreferences && (
        <BaseTypography
          variant="caption"
          sx={{
            color: 'text.secondary',
            textShadow: '0 2px 12px rgba(0,0,0,0.8)',
          }}
        >
          Set your region and providers in Preferences for suggestions you can
          actually watch.
        </BaseTypography>
      )}
    </BaseBox>
  );
}
