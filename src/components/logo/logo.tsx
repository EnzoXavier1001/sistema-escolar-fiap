import type { LinkProps } from '@mui/material/Link';

import { useId } from 'react';
import { mergeClasses } from 'minimal-shared/utils';

import Link from '@mui/material/Link';
import { styled, useTheme } from '@mui/material/styles';

import { RouterLink } from 'src/routes/components';

import { logoClasses } from './classes';

import logo from '../../../public/assets/images/logo.png';

// ----------------------------------------------------------------------

export type LogoProps = {
  href?: string;
  sx?: object;
  size?: number; // opcional para customizar tamanho
};

export function Logo({ href = '/', sx, size = 40 }: LogoProps) {
  return (
    <LogoRoot component={RouterLink} href={href} sx={sx}>
      <img
        src={logo}
        alt="Logo"
        style={{
          width: `${size * 4}px`, // controla a largura
          height: 'auto',
          maxHeight: `${size * 1.5}px`,
          objectFit: 'contain',
          margin: '0 auto',
          display: 'block',
        }}
      />
    </LogoRoot>
  );
}

const LogoRoot = styled(Link)(() => ({
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '16px 0',
}));