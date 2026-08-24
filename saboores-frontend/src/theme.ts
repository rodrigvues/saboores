import { createTheme, type MantineColorsTuple } from '@mantine/core';

/** Paleta da marca — tons quentes e "apetitosos" (dourado de pastel). */
const saboores: MantineColorsTuple = [
  '#fff4e6',
  '#ffe8cc',
  '#ffd8a8',
  '#ffc078',
  '#ffa94d',
  '#ff922b',
  '#fd7e14',
  '#f76707',
  '#e8590c',
  '#d9480f',
];

// Fonte principal: Work Sans (carregada em index.html). Fallbacks de sistema
// garantem texto legível enquanto a fonte carrega (display=swap).
const fontStack =
  '"Work Sans", system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

export const theme = createTheme({
  primaryColor: 'saboores',
  primaryShade: 6,
  colors: { saboores },
  defaultRadius: 'md',
  fontFamily: fontStack,
  headings: { fontFamily: fontStack, fontWeight: '700' },
  cursorType: 'pointer',
});
