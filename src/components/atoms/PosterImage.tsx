import BaseBox from './BaseBox.tsx';
import BaseImage from './BaseImage.tsx';

interface PosterImageProps {
  src: string;
}

const posterSx = {
  display: 'block',
  width: '100%',
  aspectRatio: '2 / 3',
  borderRadius: 1.5,
  backgroundColor: 'rgba(169, 148, 222, 0.08)',
};

export default function PosterImage({ src }: Readonly<PosterImageProps>) {
  return src ? (
    <BaseImage src={src} alt="" sx={{ ...posterSx, objectFit: 'cover' }} />
  ) : (
    <BaseBox sx={posterSx} />
  );
}
