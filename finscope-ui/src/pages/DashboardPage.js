// src/pages/DashboardPage.js
import { useNavigate } from 'react-router-dom';
import PrimaryButton from '../components/PrimaryButton';
import FormInput from '../components/FormInput';
import LiveRatesWidget from '../components/LiveRatesWidget';
import ExpensePieChart from '../components/ExpensePieChart';

import MonthlyExpenseChart from '../components/MonthlyExpenseChart';
import dayjs from 'dayjs';
import 'dayjs/locale/tr';

import {
  Box,
  Heading,
  Text,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  useColorModeValue,
  Icon,
  Stack,
  Flex,
  useToast,
  Progress,
  IconButton,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  Spacer // <-- Buraya Spacer eklendi
} from '@chakra-ui/react';
import { FaMoneyBillWave, FaShoppingCart, FaCreditCard, FaCog } from 'react-icons/fa';
import { useState, useEffect } from 'react';

function DashboardPage({ transactions, setTransactions }) {
  const navigate = useNavigate();
  const cardBg = useColorModeValue('white', 'gray.700');
  const shadow = useColorModeValue('md', 'dark-lg');
  const toast = useToast();

  // State tanımlamaları
  const [goalAmount, setGoalAmount] = useState(() => {
    const stored = localStorage.getItem('financialGoalAmount');
    return stored ? JSON.parse(stored) : '';
  });
  const [goalMonths, setGoalMonths] = useState(() => {
    const stored = localStorage.getItem('financialGoalMonths');
    return stored ? JSON.parse(stored) : '';
  });
  const [currentSavings, setCurrentSavings] = useState(0);
  const [creditCardBalance, setCreditCardBalance] = useState(() => {
    const stored = localStorage.getItem('creditCardBalance');
    return stored ? JSON.parse(stored) : '';
  });
  const [creditCardLimit, setCreditCardLimit] = useState(() => {
    const stored = localStorage.getItem('creditCardLimit');
    return stored ? JSON.parse(stored) : '';
  });
  const [showCreditCardSettings, setShowCreditCardSettings] = useState(false);
  const [monthlyExpenseLimit, setMonthlyExpenseLimit] = useState(() => {
    const stored = localStorage.getItem('monthlyExpenseLimit');
    return stored ? JSON.parse(stored) : '';
  });

  // Modal için
  const { isOpen, onOpen, onClose } = useDisclosure();

  // Mevcut bakiyeyi hesapla (gelir - gider)
  const totalIncome = transactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + parseFloat(tx.amount), 0);
  const totalExpense = transactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + parseFloat(tx.amount), 0);
  const currentBalance = totalIncome - totalExpense;

  useEffect(() => {
    setCurrentSavings(currentBalance); // Mevcut bakiyeyi birikim olarak ayarla
  }, [transactions]);

  // Finansal hedef hesaplama
  const progressPercentage = (currentSavings / parseFloat(goalAmount)) * 100;
  const remainingToGoal = parseFloat(goalAmount) - currentSavings;

  // Kredi Kartı Limitini Kaydet
  const handleCreditCardSave = () => {
    if (creditCardLimit) {
      localStorage.setItem('creditCardLimit', JSON.stringify(parseFloat(creditCardLimit)));
      toast({
        title: 'Kredi kartı limiti kaydedildi.',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      onClose();
    } else {
      toast({
        title: 'Lütfen geçerli bir limit girin.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  // Harcama Limiti Kaydet
  const handleExpenseLimitSave = () => {
    if (monthlyExpenseLimit) {
      localStorage.setItem('monthlyExpenseLimit', JSON.stringify(parseFloat(monthlyExpenseLimit)));
      toast({
        title: 'Aylık harcama limiti kaydedildi.',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } else {
      toast({
        title: 'Lütfen geçerli bir limit girin.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  // Hedef belirleme formu gönderimi
  const handleGoalSubmit = (e) => {
    e.preventDefault();
    if (goalAmount && goalMonths) {
      localStorage.setItem('financialGoalAmount', JSON.stringify(parseFloat(goalAmount)));
      localStorage.setItem('financialGoalMonths', JSON.stringify(parseInt(goalMonths)));
      toast({
        title: 'Finansal hedef belirlendi!',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } else {
      toast({
        title: 'Lütfen tüm hedef alanlarını doldurun.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  // Mevcut aya ait toplam gideri hesapla
  const currentMonth = dayjs().format('YYYY-MM');
  const currentMonthExpenses = transactions
    .filter(
      (tx) => tx.type === 'expense' && dayjs(tx.date).format('YYYY-MM') === currentMonth
    )
    .reduce((sum, tx) => sum + parseFloat(tx.amount), 0);

  // Kalan harcama limitini hesapla
  const remainingMonthlyLimit = monthlyExpenseLimit - currentMonthExpenses;

  return (
    <Box p={8}>
      <Heading size="xl" mb={8} color="brand.500">
        Hoş Geldiniz!
      </Heading>

      <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6} mb={8}>
        {/* Toplam Bakiye */}
        <Stat
          p={5}
          shadow={shadow}
          borderWidth="1px"
          borderRadius="lg"
          bg={cardBg}
        >
          <Flex>
            <Box>
              <StatLabel fontWeight="medium" isTruncated>
                Toplam Bakiye
              </StatLabel>
              <StatNumber fontSize="2xl" fontWeight="bold">
                ₺{currentBalance.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
              </StatNumber>
              <StatHelpText>Tüm gelir ve giderleriniz</StatHelpText>
            </Box>
            <Spacer />
            <Icon as={FaMoneyBillWave} w={10} h={10} color="green.500" />
          </Flex>
        </Stat>

        {/* Toplam Gider */}
        <Stat
          p={5}
          shadow={shadow}
          borderWidth="1px"
          borderRadius="lg"
          bg={cardBg}
        >
          <Flex>
            <Box>
              <StatLabel fontWeight="medium" isTruncated>
                Toplam Gider
              </StatLabel>
              <StatNumber fontSize="2xl" fontWeight="bold">
                ₺{totalExpense.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
              </StatNumber>
              <StatHelpText>Tüm harcamalarınız</StatHelpText>
            </Box>
            <Spacer />
            <Icon as={FaShoppingCart} w={10} h={10} color="red.500" />
          </Flex>
        </Stat>

        {/* Kredi Kartı Bakiyesi */}
        <Stat
          p={5}
          shadow={shadow}
          borderWidth="1px"
          borderRadius="lg"
          bg={cardBg}
        >
          <Flex>
            <Box>
              <StatLabel fontWeight="medium" isTruncated>
                Kredi Kartı Bakiyesi
              </StatLabel>
              <StatNumber fontSize="2xl" fontWeight="bold">
                ₺{creditCardBalance.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
              </StatNumber>
              <StatHelpText>
                Limit:{' '}
                {creditCardLimit
                  ? `₺${parseFloat(creditCardLimit).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`
                  : 'Belirlenmedi'}
                <IconButton
                  aria-label="Kredi Kartı Limiti Ayarları"
                  icon={<Icon as={FaCog} />}
                  size="xs"
                  ml={2}
                  onClick={onOpen}
                />
              </StatHelpText>
            </Box>
            <Spacer />
            <Icon as={FaCreditCard} w={10} h={10} color="blue.500" />
          </Flex>
        </Stat>

        {/* Aylık Harcama Limiti */}
        <Stat
          p={5}
          shadow={shadow}
          borderWidth="1px"
          borderRadius="lg"
          bg={cardBg}
        >
          <Flex>
            <Box>
              <StatLabel fontWeight="medium" isTruncated>
                Aylık Harcama Limiti
              </StatLabel>
              <StatNumber fontSize="2xl" fontWeight="bold">
                ₺{remainingMonthlyLimit.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
              </StatNumber>
              <StatHelpText>
                Kalan / Toplam:{' '}
                {monthlyExpenseLimit
                  ? `₺${currentMonthExpenses.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} / ₺${parseFloat(monthlyExpenseLimit).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`
                  : 'Belirlenmedi'}
                <IconButton
                  aria-label="Aylık Harcama Limiti Ayarları"
                  icon={<Icon as={FaCog} />}
                  size="xs"
                  ml={2}
                  onClick={() => {
                    // Ayarlar butonu sadece harcama limiti ayarını açacak
                    setShowCreditCardSettings(false); // Diğer modalın kapanmasını sağla
                    onOpen();
                  }}
                />
              </StatHelpText>
            </Box>
            <Spacer />
            <Icon as={FaShoppingCart} w={10} h={10} color="purple.500" />
          </Flex>
        </Stat>
      </SimpleGrid>

      {/* Hızlı İşlemler */}
      <Box p={6} bg={cardBg} borderRadius="lg" boxShadow={shadow} mb={8}>
        <Heading mb={6} size="lg" color="brand.500">
          Hızlı İşlemler
        </Heading>
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4}>
          <PrimaryButton onClick={() => navigate('/add-transaction')}>
            Gelir/Gider Ekle
          </PrimaryButton>
          <PrimaryButton onClick={() => navigate('/transactions')}>
            İşlem Geçmişi
          </PrimaryButton>
          <PrimaryButton onClick={() => navigate('/debts')}>
            Borç/Alacak Takibi
          </PrimaryButton>
          <PrimaryButton onClick={() => navigate('/installments')}>
            Taksit/Tekrarlayan Ödemeler
          </PrimaryButton>
          <PrimaryButton onClick={() => navigate('/investment')}>
            Yatırım Hesaplayıcı
          </PrimaryButton>
          {/* Yeni Rapor Dışa Aktar Butonu */}
          <PrimaryButton onClick={() => navigate('/report')}>
            Rapor Dışa Aktar
          </PrimaryButton>
        </SimpleGrid>
      </Box>

      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={8} mb={8}>
        {/* Finansal Hedef Belirleme */}
        <Box p={6} bg={cardBg} borderRadius="lg" boxShadow={shadow}>
          <Heading mb={6} size="lg" color="brand.500" textAlign="center">
            Finansal Hedef Belirleme
          </Heading>
          <form onSubmit={handleGoalSubmit}>
            <Stack spacing={4}>
              <FormInput
                id="goalAmount"
                label="Hedef Miktar (₺)"
                type="number"
                value={goalAmount}
                onChange={(e) => setGoalAmount(e.target.value)}
                placeholder="Örn: 10000"
              />
              <FormInput
                id="goalMonths"
                label="Kaç Ayda Biriktirmek İstiyorsun?"
                type="number"
                value={goalMonths}
                onChange={(e) => setGoalMonths(e.target.value)}
                placeholder="Örn: 12"
              />
              <PrimaryButton type="submit">Hedef Belirle</PrimaryButton>
            </Stack>
          </form>

          {parseFloat(goalAmount) > 0 && (
            <Box mt={6}>
              <Text fontSize="md" fontWeight="bold" mb={2}>
                '{parseFloat(goalAmount).toLocaleString('tr-TR')} TL' Hedefine Kalan:
              </Text>
              <Progress
                value={Math.min(100, Math.max(0, progressPercentage))}
                colorScheme={progressPercentage >= 100 ? "green" : "blue"}
                size="lg"
                borderRadius="md"
                mb={2}
              />
              <Text fontSize="sm" color="gray.600">
                Mevcut Birikim: ₺{currentSavings.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} / Hedef: ₺{parseFloat(goalAmount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
              </Text>
              {remainingToGoal > 0 ? (
                <Text fontSize="sm" color="gray.600">
                  Hedefe ulaşmak için ₺{remainingToGoal.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} daha biriktirmelisin.
                </Text>
              ) : (
                <Text fontSize="sm" color="green.500" fontWeight="bold">
                  Tebrikler! Hedefine ulaştın!
                </Text>
              )}
            </Box>
          )}
        </Box>

        {/* Canlı Döviz ve Altın Kurları Widget'ı */}
        <LiveRatesWidget />
      </SimpleGrid>

      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={8} mb={8}>
        {/* Gider Dağılımı Pastası */}
        <ExpensePieChart transactions={transactions} />

        {/* Aylık Gider Eğilimi Çizgi Grafiği */}
        <MonthlyExpenseChart transactions={transactions} />
      </SimpleGrid>

      {/* Kredi Kartı ve Aylık Limit Ayarları Modalı */}
      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Limit Ayarları</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Stack spacing={4}>
              <FormInput
                id="creditCardLimit"
                label="Kredi Kartı Limiti (₺)"
                type="number"
                value={creditCardLimit}
                onChange={(e) => setCreditCardLimit(e.target.value)}
                placeholder="Örn: 10000"
              />
              <PrimaryButton onClick={handleCreditCardSave}>
                Kredi Kartı Limitini Kaydet
              </PrimaryButton>

              <Text mt={4} fontWeight="bold">Aylık Harcama Limiti Belirle</Text>
              <FormInput
                id="monthlyExpenseLimit"
                label="Aylık Harcama Limiti (₺)"
                type="number"
                value={monthlyExpenseLimit}
                onChange={(e) => setMonthlyExpenseLimit(e.target.value)}
                placeholder="Örn: 2500"
              />
              <PrimaryButton onClick={handleExpenseLimitSave}>
                Aylık Harcama Limitini Kaydet
              </PrimaryButton>
            </Stack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" onClick={onClose}>Kapat</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
}

export default DashboardPage;