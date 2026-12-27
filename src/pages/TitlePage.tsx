import { type ReactNode, useEffect, useRef, useState } from 'react';
import SkeletonCard from '../components/atoms/SkeletonCard.tsx';
import type { Provider, TitleDetails } from '../api/TitleApi.ts';
import SourceItem from '../components/molecules/SourceItem.tsx';
import BaseBox from '../components/atoms/BaseBox.tsx';
import BaseTypography from '../components/atoms/BaseTypography.tsx';
import BaseChip from '../components/atoms/BaseChip.tsx';
import BaseContainer from '../components/atoms/BaseContainer.tsx';
import SaveTitleButton from '../components/molecules/SaveTitleButton.tsx';
import BackdropHero from '../components/molecules/BackdropHero.tsx';
import convertType from '../helpers/convertType.ts';
import getProviderUrl from '../helpers/getProviderUrl.ts';
import getImdbUrl from '../helpers/getImdbUrl.ts';

export interface TitlePageProps {
  title?: TitleDetails;
  providers?: Provider[];
  providersLoading?: boolean;
  moreLikeThis?: ReactNode;
}

export default function TitlePage({
  title,
  providers,
  providersLoading,
  moreLikeThis,
}: Readonly<TitlePageProps>) {
  const [overviewExpanded, setOverviewExpanded] = useState(false);
  const [overviewClamped, setOverviewClamped] = useState(false);
  const [prevOverview, setPrevOverview] = useState(title?.overview);
  const overviewRef = useRef<HTMLParagraphElement>(null);

  if (prevOverview !== title?.overview) {
    setPrevOverview(title?.overview);
    setOverviewExpanded(false);
    setOverviewClamped(false);
  }

  useEffect(() => {
    const el = overviewRef.current;
    if (!el || overviewExpanded) return;
    const measure = () => {
      setOverviewClamped(el.scrollHeight > el.clientHeight + 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [title?.overview, overviewExpanded]);

  return (
    <BaseBox sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <BackdropHero
        backdropUrl={title?.backdrop_url}
        gradientDirection="to-bottom"
        height="70vh"
      >
        <BaseBox
          sx={{
            minHeight: '70vh',
            display: 'flex',
            alignItems: 'flex-end',
            px: { xs: 3, md: 8 },
            pb: { xs: 4, md: 8 },
            pt: 10,
          }}
        >
          <BaseBox
            sx={{
              width: '100%',
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              alignItems: { xs: 'stretch', md: 'flex-end' },
              gap: { xs: 2, md: 4 },
            }}
          >
            <BaseBox
              sx={{
                flex: { xs: '1 1 auto', md: '0 1 auto' },
                maxWidth: { md: 640 },
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              {title && (
                <>
                  <BaseBox
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      flexWrap: 'wrap',
                    }}
                  >
                    <BaseChip
                      label={convertType(title.media_type)}
                      size="small"
                      variant="outlined"
                      color="primary"
                      sx={{
                        backgroundColor: 'rgba(26, 20, 48, 0.6)',
                        backdropFilter: 'blur(8px)',
                      }}
                    />
                    {title.release_date && (
                      <BaseTypography
                        variant="body2"
                        sx={{
                          color: 'text.secondary',
                          textShadow: '0 2px 8px rgba(0,0,0,0.8)',
                        }}
                      >
                        {title.release_date}
                      </BaseTypography>
                    )}
                  </BaseBox>
                  <BaseTypography
                    variant="h2"
                    component="h1"
                    sx={{
                      fontWeight: 800,
                      fontSize: { xs: '2rem', md: '3.25rem' },
                      lineHeight: 1.05,
                      textShadow: '0 4px 24px rgba(0,0,0,0.85)',
                    }}
                  >
                    {title.title}
                  </BaseTypography>
                  {title.overview && (
                    <BaseBox>
                      <BaseTypography
                        ref={overviewRef}
                        variant="body1"
                        sx={{
                          color: 'text.secondary',
                          maxWidth: 640,
                          lineHeight: 1.65,
                          textShadow: '0 2px 12px rgba(0,0,0,0.8)',
                          ...(overviewExpanded
                            ? {}
                            : {
                                display: '-webkit-box',
                                WebkitLineClamp: 4,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                              }),
                        }}
                      >
                        {title.overview}
                      </BaseTypography>
                      {(overviewClamped || overviewExpanded) && (
                        <BaseBox
                          component="button"
                          type="button"
                          onClick={() => setOverviewExpanded((prev) => !prev)}
                          sx={{
                            mt: 0.5,
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            color: 'primary.light',
                            fontSize: '0.875rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            textShadow: '0 2px 12px rgba(0,0,0,0.8)',
                            '&:hover': {
                              textDecoration: 'underline',
                              color: 'primary.main',
                            },
                            '&:focus-visible': {
                              outline: '2px solid',
                              outlineColor: 'primary.light',
                              outlineOffset: 2,
                              borderRadius: 1,
                            },
                          }}
                        >
                          {overviewExpanded ? 'Show less' : 'Show more'}
                        </BaseBox>
                      )}
                    </BaseBox>
                  )}
                  <SaveTitleButton
                    title={{
                      media_type: title.media_type,
                      id: title.id,
                      name: title.title,
                      poster: title.poster_url,
                    }}
                  />
                </>
              )}
            </BaseBox>
            {title &&
              (title.imdb_id ||
                title.genre ||
                title.director ||
                (title.actors && title.actors.length > 0)) && (
                <BaseBox
                  sx={{
                    flex: { xs: '1 1 auto', md: '0 1 320px' },
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1.25,
                    textShadow: '0 2px 12px rgba(0,0,0,0.8)',
                  }}
                >
                  {title.imdb_id && (
                    <BaseBox>
                      <a
                        href={getImdbUrl(title.imdb_id)}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ textDecoration: 'none' }}
                      >
                        <BaseChip
                          clickable
                          size="small"
                          label={
                            title.imdb_rating
                              ? `IMDb ${title.imdb_rating}`
                              : 'IMDb'
                          }
                          sx={{
                            backgroundColor: '#F5C518',
                            color: '#000',
                            fontWeight: 700,
                            cursor: 'pointer',
                            '&:hover': { backgroundColor: '#e0b410' },
                          }}
                        />
                      </a>
                    </BaseBox>
                  )}
                  {title.genre && <InfoRow label="Genre" value={title.genre} />}
                  {title.director && (
                    <InfoRow label="Director" value={title.director} />
                  )}
                  {title.actors && title.actors.length > 0 && (
                    <InfoRow label="Cast" value={title.actors.join(', ')} />
                  )}
                </BaseBox>
              )}
          </BaseBox>
        </BaseBox>
      </BackdropHero>

      <BaseContainer maxWidth="lg" sx={{ pt: 2, pb: 8 }}>
        <BaseBox sx={{ mb: 3, px: { xs: 1, md: 0 } }}>
          <BaseTypography
            variant="overline"
            sx={{
              color: 'primary.light',
              letterSpacing: '0.22em',
              fontSize: '0.8rem',
            }}
          >
            Available on
          </BaseTypography>
        </BaseBox>
        {providersLoading ? (
          <BaseBox
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(auto-fill, minmax(140px, 1fr))',
                md: 'repeat(auto-fill, minmax(180px, 1fr))',
              },
              gap: 2,
              px: { xs: 1, md: 0 },
            }}
          >
            {Array.from({ length: 5 }).map((_, i) => (
              <SkeletonCard
                key={`source-skeleton-${i}`}
                name="source-item"
                loading
              >
                <SourceItem name="Loading provider" />
              </SkeletonCard>
            ))}
          </BaseBox>
        ) : providers && providers.length > 0 ? (
          <BaseBox
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(auto-fill, minmax(140px, 1fr))',
                md: 'repeat(auto-fill, minmax(180px, 1fr))',
              },
              gap: 2,
              px: { xs: 1, md: 0 },
            }}
          >
            {providers.map((provider) => (
              <SourceItem
                key={provider.provider_id}
                name={provider.provider_name}
                logo={provider.logo_url}
                url={getProviderUrl(provider.provider_id)}
              />
            ))}
          </BaseBox>
        ) : (
          <BaseBox
            sx={{
              textAlign: 'center',
              py: 6,
              px: 2,
              borderRadius: 3,
              backgroundColor: 'rgba(26, 20, 48, 0.5)',
              border: '1px solid rgba(169, 148, 222, 0.12)',
            }}
          >
            <BaseTypography variant="h6" color="textSecondary" sx={{ mb: 1 }}>
              No streaming options found
            </BaseTypography>
            <BaseTypography variant="body2" color="textSecondary">
              Try adjusting your region or provider preferences from the home
              page.
            </BaseTypography>
          </BaseBox>
        )}
        {moreLikeThis}
      </BaseContainer>
    </BaseBox>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <BaseBox>
      <BaseTypography
        variant="overline"
        sx={{
          color: 'primary.light',
          letterSpacing: '0.18em',
          fontSize: '0.7rem',
          display: 'block',
          lineHeight: 1.4,
        }}
      >
        {label}
      </BaseTypography>
      <BaseTypography
        variant="body2"
        sx={{ color: 'text.primary', lineHeight: 1.5 }}
      >
        {value}
      </BaseTypography>
    </BaseBox>
  );
}
