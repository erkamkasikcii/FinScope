import { extendTheme } from '@chakra-ui/react';

const theme = extendTheme({
  colors: {
    brand: {
      500: '#2B6CB0', // ana mavi
    },
    grayBg: '#F7FAFC',
    textDark: '#2D3748',
  },
  fonts: {
    heading: `'Segoe UI', sans-serif`,
    body: `'Segoe UI', sans-serif`,
  },
  styles: {
    global: {
      body: {
        bg: 'grayBg',
        color: 'textDark',
      },
    },
  },
});

export default theme;
