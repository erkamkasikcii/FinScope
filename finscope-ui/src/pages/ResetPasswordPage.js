// src/pages/ResetPasswordPage.js
import React, { useState } from 'react';
import { Box, Heading, Stack, Text, useToast } from '@chakra-ui/react';
import { useNavigate, Link } from 'react-router-dom';
import PageWrapper from '../components/PageWrapper';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';

function ResetPasswordPage() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!newPassword || !confirmPassword) {
      toast({
        title: 'Lütfen tüm alanları doldurun.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (newPassword.length < 6) {
      toast({
        title: 'Şifreniz en az 6 karakter olmalıdır.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: 'Şifreler eşleşmiyor.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    // Şimdilik sadece bir toast mesajı gösteriyoruz.
    // Gerçek uygulamada burada bir API çağrısı ile şifre sıfırlama işlemi tamamlanır.
    toast({
      title: 'Şifreniz başarıyla değiştirildi (bu bir simülasyondur).',
      status: 'success',
      duration: 5000,
      isClosable: true,
    });

    // Şifre sıfırlama başarılı olduktan sonra giriş sayfasına yönlendir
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
          Yeni Şifre Belirle
        </Heading>

        <Text mb={4} color="gray.600">
          Yeni şifrenizi belirlemek için aşağıdaki alanları doldurun.
        </Text>

        <form onSubmit={handleSubmit}>
          <Stack spacing={4}>
            <FormInput
              id="new-password"
              label="Yeni Şifre"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Yeni şifreniz"
            />

            <FormInput
              id="confirm-password"
              label="Yeni Şifre Tekrarı"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Yeni şifrenizi tekrar girin"
            />

            <PrimaryButton type="submit">
              Şifreyi Değiştir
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

export default ResetPasswordPage;