// src/components/PrimaryButton.js
import { Button } from '@chakra-ui/react';

function PrimaryButton({ children, ...props }) {
  return (
    <Button
      colorScheme="blue"
      bg="brand.500"
      color="white"
      _hover={{ bg: 'brand.600' }}
      size="md"
      borderRadius="md"
      fontWeight="semibold"
      {...props}
    >
      {children}
    </Button>
  );
}

export default PrimaryButton;
