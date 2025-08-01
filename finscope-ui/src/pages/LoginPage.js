// src/pages/LoginPage.js
import { Box, Heading, Stack, Text, useToast } from '@chakra-ui/react';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';

import PageWrapper from '../components/PageWrapper';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';

function LoginPage({ onLogin }) { // onLogin prop'u App.js'den geliyor
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const toast = useToast(); // useToast hook'u burada çağrılmalı

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email || !password) {
      toast({
        title: 'Lütfen e-posta ve şifrenizi girin.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    // --- ÖNEMLİ: BURASI SİMÜLASYONDUR! ---
    // Gerçek bir uygulamada burada sunucuya bir API çağrısı yapardınız.
    // Örnek olarak, 'test@example.com' ve 'password' kombinasyonunu kabul ediyoruz.
    if (email === 'test@example.com' && password === 'password') {
      const authToken = 'fake-auth-token-123'; // Sunucudan gelen gerçek bir token olurdu
      onLogin(authToken); // App.js'deki handleLogin fonksiyonunu çağırır
      navigate('/dashboard'); // Dashboard sayfasına yönlendirir
    } else {
      toast({
        title: 'Geçersiz e-posta veya şifre.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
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
      >
        <Heading mb={6} textAlign="center" size="lg" color="brand.500">
          Giriş Yap
        </Heading>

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

            <FormInput
              id="password"
              label="Şifre"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Şifreniz"
            />

            <PrimaryButton type="submit">Giriş Yap</PrimaryButton>

            <Text fontSize="sm" textAlign="right" mt={-2} mb={2}>
              <Link to="/forgot-password" style={{ color: '#3182ce', textDecoration: 'underline' }}>
                Şifremi unuttum?
              </Link>
            </Text>

            <Text fontSize="sm" color="gray.500" textAlign="center">
              Hesabınız yok mu?{' '}
              <Link to="/signup" style={{ color: '#3182ce' }}>
                Kayıt Ol
              </Link>
            </Text>
          </Stack>
        </form>
      </Box>
    </PageWrapper>
  );
}

export default LoginPage;

//test@example.com
//password