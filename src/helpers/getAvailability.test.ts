import { expect } from 'chai';
import getAvailability from './getAvailability';

describe('getAvailability', () => {
  const netflix = { provider_id: 8, provider_name: 'Netflix', logo_url: '' };

  it('is available when one of the selected services has the title', () => {
    expect(
      getAvailability({ hasPreferences: true, providers: [netflix] }),
    ).to.equal('available');
  });

  it('is waiting when none of the selected services has the title', () => {
    expect(getAvailability({ hasPreferences: true, providers: [] })).to.equal(
      'waiting',
    );
  });

  it('is unknown while providers are not loaded', () => {
    expect(getAvailability({ hasPreferences: true })).to.equal('unknown');
  });

  it('is unknown when no services are selected', () => {
    expect(
      getAvailability({ hasPreferences: false, providers: [netflix] }),
    ).to.equal('unknown');
  });
});
