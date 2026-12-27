import type { ReactNode } from 'react';
import type { SxProps } from '@mui/material/styles';
import BaseBox from './BaseBox.tsx';

interface PlainListProps {
  children: ReactNode;
  sx?: SxProps;
}

export default function PlainList({ children, sx }: Readonly<PlainListProps>) {
  return (
    <BaseBox
      component="ul"
      role="list"
      sx={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        gap: 1.5,
        listStyle: 'none',
        margin: 0,
        padding: 0,
        ...(sx as object),
      }}
    >
      {children}
    </BaseBox>
  );
}
