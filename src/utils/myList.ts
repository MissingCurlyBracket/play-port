export interface SavedTitle {
  media_type: 'movie' | 'tv';
  id: number;
  name: string;
  poster: string;
}

type TitleIdentity = Pick<SavedTitle, 'media_type' | 'id'>;

const STORAGE_KEY = 'my-list';
const EMPTY_LIST = '[]';
const subscribers = new Set<() => void>();

export function myListSnapshot(): string {
  return localStorage.getItem(STORAGE_KEY) ?? EMPTY_LIST;
}

export function parseMyList(snapshot: string): SavedTitle[] {
  try {
    const stored: unknown = JSON.parse(snapshot);
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

export function subscribeToMyList(onChange: () => void): () => void {
  subscribers.add(onChange);
  window.addEventListener('storage', onChange);
  return () => {
    subscribers.delete(onChange);
    window.removeEventListener('storage', onChange);
  };
}

export function isInMyList(titles: SavedTitle[], title: TitleIdentity) {
  return titles.some((saved) => isSameTitle(saved, title));
}

export function toggleInMyList(title: SavedTitle): void {
  const titles = parseMyList(myListSnapshot());
  if (isInMyList(titles, title)) {
    removeFromMyList(title);
  } else {
    store([title, ...titles]);
  }
}

export function removeFromMyList(title: TitleIdentity): void {
  const titles = parseMyList(myListSnapshot());
  store(titles.filter((saved) => !isSameTitle(saved, title)));
}

function isSameTitle(one: TitleIdentity, other: TitleIdentity) {
  return one.id === other.id && one.media_type === other.media_type;
}

function store(titles: SavedTitle[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(titles));
  subscribers.forEach((onChange) => onChange());
}
