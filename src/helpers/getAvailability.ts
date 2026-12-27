import type { Provider } from '../api/TitleApi.ts';

export type Availability = 'available' | 'waiting' | 'unknown';

interface AvailabilityInput {
  hasPreferences: boolean;
  providers?: Provider[];
}

export default function getAvailability({
  hasPreferences,
  providers,
}: AvailabilityInput): Availability {
  if (!hasPreferences || !providers) return 'unknown';
  return providers.length > 0 ? 'available' : 'waiting';
}
