import { expect } from 'chai';
import {
  myListSnapshot,
  parseMyList,
  removeFromMyList,
  subscribeToMyList,
  toggleInMyList,
  type SavedTitle,
} from './myList';

describe('My List storage', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', inMemoryStorage());
    vi.stubGlobal('window', new EventTarget());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('starts empty', () => {
    expect(readMyList()).to.deep.equal([]);
  });

  it('saves a title and tells subscribers', () => {
    const title = aSavedTitle();
    const onChange = vi.fn();
    subscribeToMyList(onChange);

    toggleInMyList(title);

    expect(readMyList()).to.deep.equal([title]);
    expect(onChange.mock.calls).to.have.length(1);
  });

  it('unsaves a title that is already saved', () => {
    toggleInMyList(aSavedTitle());

    toggleInMyList(aSavedTitle());

    expect(readMyList()).to.deep.equal([]);
  });

  it('keeps a movie and a TV show with the same id apart', () => {
    const movie = aSavedTitle({ media_type: 'movie' });
    const show = aSavedTitle({ media_type: 'tv' });
    toggleInMyList(movie);
    toggleInMyList(show);

    removeFromMyList(movie);

    expect(readMyList()).to.deep.equal([show]);
  });

  it('ignores removing a title that is not saved', () => {
    const saved = aSavedTitle({ id: 1 });
    toggleInMyList(saved);

    removeFromMyList(aSavedTitle({ id: 2 }));

    expect(readMyList()).to.deep.equal([saved]);
  });

  it('stops telling subscribers after they unsubscribe', () => {
    const onChange = vi.fn();
    const unsubscribe = subscribeToMyList(onChange);

    unsubscribe();
    toggleInMyList(aSavedTitle());

    expect(onChange.mock.calls).to.have.length(0);
  });

  it('tells subscribers when another tab changes the list', () => {
    const onChange = vi.fn();
    subscribeToMyList(onChange);

    window.dispatchEvent(new Event('storage'));

    expect(onChange.mock.calls).to.have.length(1);
  });

  it('treats unreadable stored data as an empty list', () => {
    expect(parseMyList('not json')).to.deep.equal([]);
    expect(parseMyList('{}')).to.deep.equal([]);
  });
});

function readMyList() {
  return parseMyList(myListSnapshot());
}

function aSavedTitle(overrides: Partial<SavedTitle> = {}): SavedTitle {
  return {
    media_type: 'movie',
    id: 603,
    name: 'The Matrix',
    poster: 'https://image.tmdb.org/t/p/w500/matrix.jpg',
    ...overrides,
  };
}

function inMemoryStorage(): Pick<Storage, 'getItem' | 'setItem'> {
  const items = new Map<string, string>();
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
  };
}
