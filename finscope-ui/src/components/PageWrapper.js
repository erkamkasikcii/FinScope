// src/components/PageWrapper.js
import { Box, useColorModeValue } from '@chakra-ui/react'; // useColorModeValue eklendi

function PageWrapper({ children }) {
  const bgColor = useColorModeValue('light.bg', 'dark.bg'); // Tema renklerini kullan

  return (
    <Box
      minH="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      bg={bgColor} // bg rengi dinamikleştirildi
      px={4}
    >
      {children}
    </Box>
  );
}

export default PageWrapper;