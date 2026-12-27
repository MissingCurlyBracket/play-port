import { useState } from 'react';
import BaseAlert from '../components/atoms/BaseAlert.tsx';
import BaseTypography from '../components/atoms/BaseTypography.tsx';
import PlainList from '../components/atoms/PlainList.tsx';
import MyListItem from '../components/molecules/MyListItem.tsx';
import ListPageTemplate from '../components/templates/ListPageTemplate.tsx';
import type { Availability } from '../helpers/getAvailability.ts';
import type { SavedTitle } from '../utils/myList.ts';

export interface MyListEntry {
  title: SavedTitle;
  availability: Availability;
  isChecking: boolean;
}

interface MyListPageProps {
  entries: MyListEntry[];
  hasPreferences: boolean;
  onRemove: (title: SavedTitle) => void;
}

const statusLabels: Record<Availability, string> = {
  available: 'Available on your services',
  waiting: 'Waiting — not yet on your services',
  unknown: "Couldn't check availability",
};

export default function MyListPage({
  entries,
  hasPreferences,
  onRemove,
}: Readonly<MyListPageProps>) {
  const [announcement, setAnnouncement] = useState('');

  const remove = (title: SavedTitle) => {
    onRemove(title);
    setAnnouncement(`Removed ${title.name} from My List.`);
  };

  const statusOf = ({ availability, isChecking }: MyListEntry) => {
    if (!hasPreferences) return undefined;
    return isChecking ? 'Checking availability…' : statusLabels[availability];
  };

  return (
    <ListPageTemplate heading="My List">
      {!hasPreferences && (
        <BaseAlert severity="info">
          Set your region and providers in Preferences on the home page to see
          which titles you can watch now.
        </BaseAlert>
      )}
      <BaseTypography role="status" color="textSecondary">
        {announcement}
      </BaseTypography>
      {entries.length === 0 ? (
        <BaseTypography color="textSecondary">
          Nothing saved yet. Save a title from search or its page and it shows
          up here, on this device only.
        </BaseTypography>
      ) : (
        <PlainList>
          {entries.map((entry) => (
            <li key={`${entry.title.media_type}-${entry.title.id}`}>
              <MyListItem
                title={entry.title}
                status={statusOf(entry)}
                onRemove={() => remove(entry.title)}
              />
            </li>
          ))}
        </PlainList>
      )}
    </ListPageTemplate>
  );
}
