import React, { useState } from 'react';
import { Box, Heading, Stack, Text, useToast } from '@chakra-ui/react';
import { useNavigate, Link } from 'react-router-dom';
import PageWrapper from '../components/PageWrapper';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';

function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) {
      toast({
        title: 'E-posta adresi boş bırakılamaz.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    // Şimdilik sadece bir toast mesajı gösteriyoruz.
    // Gerçek uygulamada burada bir API çağrısı ile şifre sıfırlama e-postası gönderilir.
    toast({
      title: 'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi (bu bir simülasyondur).',
      description: `E-posta: ${email}`,
      status: 'success',
      duration: 5000,
      isClosable: true,
    });

    // Ana sayfaya veya giriş sayfasına yönlendir
    navigate('/');
  };

  return (
    <PageWrapper>
      <Box
        bg="white"
        p={8}
        borderRadius="md"
        boxShadow="md"
        width="100%"
        maxW="400px"
        textAlign="center"
      >
        <Heading mb={6} size="lg" color="brand.500">
          Şifremi Sıfırla
        </Heading>

        <Text mb={4} color="gray.600">
          Şifrenizi sıfırlamak için e-posta adresinizi girin. Size bir sıfırlama bağlantısı göndereceğiz.
        </Text>

        <form onSubmit={handleSubmit}>
          <Stack spacing={4}>
            <FormInput
              id="email"
              label="E-posta"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@mail.com"
            />

            <PrimaryButton type="submit">
              Şifre Sıfırlama Bağlantısı Gönder
            </PrimaryButton>

            <Text fontSize="sm" color="gray.500">
              Giriş ekranına geri dönmek için{' '}
              <Link to="/" style={{ color: '#3182ce' }}>
                tıklayın.
              </Link>
            </Text>
          </Stack>
        </form>
      </Box>
    </PageWrapper>
  );
}

export default ForgotPasswordPage;