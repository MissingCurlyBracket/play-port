import { expect } from 'chai';
import shuffle from './shuffle';

describe('shuffle', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns the items in a random order and leaves the original alone', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const items = [1, 2, 3];

    expect(shuffle(items)).to.deep.equal([2, 3, 1]);
    expect(items).to.deep.equal([1, 2, 3]);
  });
});
