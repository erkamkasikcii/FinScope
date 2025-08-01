// src/pages/SignupPage.js
import { Box, Heading, Stack, Text, useToast } from '@chakra-ui/react';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';

import PageWrapper from '../components/PageWrapper';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';

function SignupPage({ onLogin }) { // onLogin prop'u App.js'den geliyor
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const toast = useToast(); // useToast hook'u burada çağrılmalı

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name || !email || !password || !confirmPassword) {
      toast({
        title: 'Tüm alanları doldurmanız gerekmektedir.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        title: 'Şifreler uyuşmuyor.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    // Şimdilik doğrudan yönlendiriyoruz ve fake bir token oluşturuyoruz
    // Gerçek uygulamada burada bir API çağrısı ile kullanıcı kaydedilir ve bir token alınır.
    const authToken = 'fake-auth-token-user-' + Math.random().toString(36).substr(2, 9); // Rastgele fake token
    onLogin(authToken); // App.js'deki handleLogin'i çağır
    navigate('/dashboard');

    toast({
      title: 'Kayıt başarılı!',
      description: 'Hesabınız oluşturuldu. Dashboard\'a yönlendiriliyorsunuz.',
      status: 'success',
      duration: 3000,
      isClosable: true,
    });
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
          Kayıt Ol
        </Heading>

        <form onSubmit={handleSubmit}>
          <Stack spacing={4}>
            <FormInput
              id="name"
              label="Ad Soyad"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Adınızı girin"
            />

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
              placeholder="Şifrenizi girin"
            />

            <FormInput
              id="confirmPassword"
              label="Şifre (Tekrar)"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Şifrenizi tekrar girin"
            />

            <PrimaryButton type="submit">Kayıt Ol</PrimaryButton>

            <Text fontSize="sm" color="gray.500" textAlign="center">
              Zaten hesabın var mı?{' '}
              <Link to="/" style={{ color: '#3182ce' }}>
                Giriş Yap
              </Link>
            </Text>
          </Stack>
        </form>
      </Box>
    </PageWrapper>
  );
}

export default SignupPage;