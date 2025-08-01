// src/theme.js
import { extendTheme } from '@chakra-ui/react';

const theme = extendTheme({
  colors: {
    brand: {
      500: '#2B6CB0', // Ana marka rengi (mavi)
      600: '#2C5282', // Hover veya aktif durumu için biraz daha koyu
    },
    // Genel arka plan ve metin renkleri
    light: {
      bg: '#F7FAFC', // Açık mod arka planı
      text: '#2D3748', // Açık mod metin rengi
      cardBg: 'white', // Açık mod kart arka planı
      borderColor: 'gray.200', // Açık mod kenarlık rengi
    },
    dark: {
      bg: '#1A202C', // Koyu mod arka planı (Chakra default gray.800)
      text: 'whiteAlpha.900', // Koyu mod metin rengi
      cardBg: 'gray.700', // Koyu mod kart arka planı
      borderColor: 'gray.700', // Koyu mod kenarlık rengi
    },
  },
  fonts: {
    heading: `'Segoe UI', sans-serif`,
    body: `'Segoe UI', sans-serif`,
  },
  styles: {
    global: (props) => ({ // props objesini alarak color mode'a erişim
      body: {
        bg: props.colorMode === 'dark' ? 'dark.bg' : 'light.bg',
        color: props.colorMode === 'dark' ? 'dark.text' : 'light.text',
      },
    }),
  },
  components: {
    // Input, Textarea, Select gibi form elemanları için genel stil
    Input: {
      baseStyle: (props) => ({
        field: {
          _light: {
            bg: 'white',
            borderColor: 'gray.300',
            _placeholder: { color: 'gray.500' },
          },
          _dark: {
            bg: 'gray.900', // Koyu modda input arka planı
            borderColor: 'gray.600',
            color: 'whiteAlpha.900',
            _placeholder: { color: 'gray.500' },
          },
        },
      }),
      variants: {
        outline: (props) => ({
          field: {
            borderColor: props.colorMode === 'dark' ? 'gray.600' : 'gray.300',
            _focus: {
              borderColor: 'blue.500',
              boxShadow: '0 0 0 1px blue.500',
            },
          },
        }),
      },
      defaultProps: {
        variant: 'outline',
      },
    },
    Textarea: {
        baseStyle: (props) => ({
            _light: {
                bg: 'white',
                borderColor: 'gray.300',
                _placeholder: { color: 'gray.500' },
            },
            _dark: {
                bg: 'gray.900',
                borderColor: 'gray.600',
                color: 'whiteAlpha.900',
                _placeholder: { color: 'gray.500' },
            },
        }),
        variants: {
            outline: (props) => ({
                borderColor: props.colorMode === 'dark' ? 'gray.600' : 'gray.300',
                _focus: {
                    borderColor: 'blue.500',
                    boxShadow: '0 0 0 1px blue.500',
                },
            }),
        },
        defaultProps: {
            variant: 'outline',
        },
    },
    Select: {
        baseStyle: (props) => ({
            field: {
                _light: {
                    bg: 'white',
                    borderColor: 'gray.300',
                    _placeholder: { color: 'gray.500' },
                },
                _dark: {
                    bg: 'gray.900',
                    borderColor: 'gray.600',
                    color: 'whiteAlpha.900',
                    _placeholder: { color: 'gray.500' },
                },
            },
        }),
        variants: {
            outline: (props) => ({
                field: {
                    borderColor: props.colorMode === 'dark' ? 'gray.600' : 'gray.300',
                    _focus: {
                        borderColor: 'blue.500',
                        boxShadow: '0 0 0 1px blue.500',
                    },
                },
            }),
        },
        defaultProps: {
            variant: 'outline',
        },
    },
    // Card benzeri Box bileşenleri için, doğrudan Box'ı stilleyemeyeceğimiz için
    // bileşenlerin içinde useColorModeValue kullanmaya devam edeceğiz.
  },
});

export default theme;