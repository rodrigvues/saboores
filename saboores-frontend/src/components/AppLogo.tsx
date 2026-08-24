import { Group, Image, Text } from '@mantine/core';
import logo from '../assets/img/logo.png';

interface AppLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

const FONT_SIZE: Record<NonNullable<AppLogoProps['size']>, number> = {
  sm: 18,
  md: 22,
  lg: 30,
};

const LOGO_SIZE: Record<NonNullable<AppLogoProps['size']>, number> = {
  sm: 30,
  md: 38,
  lg: 46,
};

export function AppLogo({ size = 'md' }: AppLogoProps) {
  const fz = FONT_SIZE[size];
  const logoSize = LOGO_SIZE[size];

  return (
    <Group gap={6} wrap="nowrap" align="center">
      <Image
        src={logo}
        alt="Saboores"
        w={logoSize}
        h={logoSize}
        fit="contain"
      />

      <Text fw={800} fz={fz} style={{ letterSpacing: -0.5 }}>
        Saboores.
        <Text span inherit c="saboores.7">
          com
        </Text>
      </Text>
    </Group>
  );
}