import type { ReactNode } from 'react';
import BaseBox from '../atoms/BaseBox.tsx';
import BaseContainer from '../atoms/BaseContainer.tsx';
import BaseTypography from '../atoms/BaseTypography.tsx';

interface ListPageTemplateProps {
  heading: string;
  children: ReactNode;
}

export default function ListPageTemplate({
  heading,
  children,
}: Readonly<ListPageTemplateProps>) {
  return (
    <BaseBox
      component="main"
      sx={{ minHeight: '100vh', bgcolor: 'background.default' }}
    >
      <BaseContainer
        maxWidth="md"
        sx={{
          pt: 10,
          pb: 8,
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr)',
          gap: 3,
        }}
      >
        <BaseTypography
          variant="h2"
          component="h1"
          sx={{ fontSize: { xs: '2rem', md: '3rem' } }}
        >
          {heading}
        </BaseTypography>
        {children}
      </BaseContainer>
    </BaseBox>
  );
}
