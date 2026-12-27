import { expect } from 'chai';
import { batchAt, needsAnotherPage, uniqueTitles } from './titleBatches';

describe('title batches', () => {
  it('shows three titles at a time without repeating any', () => {
    expect(batchAt(['a', 'b', 'c', 'd'], 0)).to.deep.equal(['a', 'b', 'c']);
    expect(batchAt(['a', 'b', 'c', 'd'], 1)).to.deep.equal(['d']);
  });

  it('needs another page only when the loaded titles cannot fill the batch', () => {
    expect(needsAnotherPage(6, 1)).to.equal(false);
    expect(needsAnotherPage(5, 1)).to.equal(true);
  });

  it('keeps the first of titles that appear on several pages', () => {
    const first = { id: 1, page: 1 };
    const repeated = { id: 1, page: 2 };
    const other = { id: 2, page: 2 };

    expect(uniqueTitles([first, repeated, other])).to.deep.equal([
      first,
      other,
    ]);
  });
});
