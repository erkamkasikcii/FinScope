// src/components/Header.js
import React from 'react';
import {
  Flex,
  Box,
  Link as ChakraLink,
  Spacer,
  IconButton,
  useColorMode,
  useColorModeValue,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Button,
  Text,
  Heading, // <-- Burası eklendi: Heading bileşeni import edildi
} from '@chakra-ui/react';
import { FaMoon, FaSun, FaBars } from 'react-icons/fa';
import { Link as RouterLink, useNavigate } from 'react-router-dom';

function Header({ isAuthenticated, onLogout }) {
  const { toggleColorMode } = useColorMode();
  const Icon = useColorModeValue(FaMoon, FaSun);
  const headerBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const textColor = useColorModeValue('gray.800', 'white');
  const navigate = useNavigate();

  // useColorModeValue hook'larını callback'lerin dışına taşıdık
  const linkHoverBg = useColorModeValue('gray.100', 'gray.700');
  const logoutHoverBg = useColorModeValue('red.50', 'red.900');

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'İşlem Geçmişi', path: '/transactions' },
    { name: 'Gelir/Gider Ekle', path: '/add-transaction' },
    { name: 'Borç Takibi', path: '/debts' },
    { name: 'Taksitler', path: '/installments' },
    { name: 'Yatırım Hesaplayıcı', path: '/investment' },
    { name: 'Rapor', path: '/report' },
  ];

  return (
    <Flex
      as="nav"
      bg={headerBg}
      color={textColor}
      p={4}
      align="center"
      justify="space-between"
      boxShadow="sm"
      borderBottom="1px"
      borderColor={borderColor}
      position="sticky"
      top="0"
      zIndex="sticky"
      wrap="wrap"
    >
      {/* Sol taraf: Logo/Uygulama Adı */}
      <Box p="2">
        {/* Heading bileşeni artık tanımlı */}
        <Heading size="md" color="brand.500">
          <RouterLink to="/dashboard">FinScope</RouterLink>
        </Heading>
      </Box>

      {/* Orta kısım: Navigasyon linkleri (Geniş ekranlar için) */}
      <Box display={{ base: 'none', md: 'flex' }}>
        {navLinks.map((link) => (
          <ChakraLink
            as={RouterLink}
            to={link.path}
            key={link.name}
            px={3}
            py={2}
            rounded={'md'}
            _hover={{
              textDecoration: 'none',
              bg: linkHoverBg, // <-- Düzeltildi
            }}
            fontWeight="semibold"
          >
            {link.name}
          </ChakraLink>
        ))}
      </Box>

      {/* Sağ taraf: Dark Mode ve Logout (Geniş ekranlar için) */}
      <Flex align="center" display={{ base: 'none', md: 'flex' }}>
        <IconButton
          aria-label="Toggle dark mode"
          icon={<Icon />}
          onClick={toggleColorMode}
          mr={2}
          variant="ghost"
        />
        <Button onClick={handleLogout} colorScheme="red" size="sm">
          Çıkış Yap
        </Button>
      </Flex>

      {/* Sağ taraf: Menü ikonu (Küçük ekranlar için) */}
      <Box display={{ base: 'block', md: 'none' }}>
        <Menu>
          <MenuButton
            as={IconButton}
            aria-label="Options"
            icon={<FaBars />}
            variant="outline"
          />
          <MenuList bg={headerBg} borderColor={borderColor}>
            {navLinks.map((link) => (
              <MenuItem
                as={RouterLink}
                to={link.path}
                key={link.name}
                _hover={{ bg: linkHoverBg }} // <-- Düzeltildi
              >
                {link.name}
              </MenuItem>
            ))}
            <MenuItem
              onClick={toggleColorMode}
              icon={<Icon />}
              _hover={{ bg: linkHoverBg }} // <-- Düzeltildi
            >
              {useColorModeValue('Karanlık Mod', 'Aydınlık Mod')}
            </MenuItem>
            <MenuItem
              onClick={handleLogout}
              color="red.500"
              _hover={{ bg: logoutHoverBg }} // <-- Düzeltildi
            >
              Çıkış Yap
            </MenuItem>
          </MenuList>
        </Menu>
      </Box>
    </Flex>
  );
}

export default Header;