import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import {
  genreOptions,
  ratingOptions,
  runtimeOptions,
  type TonightFilters,
} from '../../helpers/tonightFilters.ts';
import BaseBox from '../atoms/BaseBox.tsx';
import FilterSelect from '../molecules/FilterSelect.tsx';

interface TonightFilterBarProps {
  filters: TonightFilters;
  onChange: (filters: TonightFilters) => void;
}

export default function TonightFilterBar({
  filters,
  onChange,
}: Readonly<TonightFilterBarProps>) {
  return (
    <BaseBox sx={{ display: 'grid', gap: 2 }}>
      <ToggleButtonGroup
        exclusive
        color="primary"
        aria-label="What to watch"
        value={filters.type}
        onChange={(_, type: TonightFilters['type'] | null) => {
          if (type) onChange({ type, rating: filters.rating });
        }}
      >
        <ToggleButton value="movie">Movie</ToggleButton>
        <ToggleButton value="tv">TV show</ToggleButton>
      </ToggleButtonGroup>
      <BaseBox
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 2,
        }}
      >
        <FilterSelect
          id="genre"
          label="Genre"
          anyLabel="Any genre"
          options={genreOptions[filters.type]}
          value={filters.genre}
          onChange={(genre) => onChange({ ...filters, genre })}
        />
        <FilterSelect
          id="rating"
          label="TMDB rating"
          anyLabel="Any rating"
          options={ratingOptions}
          value={filters.rating}
          onChange={(rating) => onChange({ ...filters, rating })}
        />
        {filters.type === 'movie' && (
          <FilterSelect
            id="runtime"
            label="Length"
            anyLabel="Any length"
            options={runtimeOptions}
            value={filters.runtime}
            onChange={(runtime) => onChange({ ...filters, runtime })}
          />
        )}
      </BaseBox>
    </BaseBox>
  );
}
