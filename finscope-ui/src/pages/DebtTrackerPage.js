import {
  Box,
  Heading,
  Stack,
  Select,
  Textarea,
  useToast,
  Text,
  SimpleGrid,
  Tag,
  Flex,
  Divider,
  useColorModeValue,
  Button, // Button eklendi
} from '@chakra-ui/react';
import { useState } from 'react';
import PageWrapper from '../components/PageWrapper';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';

function DebtTrackerPage() {
  const [type, setType] = useState('borc-al');
  const [person, setPerson] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [note, setNote] = useState('');
  const [debts, setDebts] = useState([]);
  const toast = useToast();
  const cardBg = useColorModeValue('white', 'gray.700');
  const paidBg = useColorModeValue('green.50', 'green.900'); // Ödenmiş kart arka plan rengi

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!person || !amount || !dueDate) {
      toast({
        title: 'Zorunlu alanları doldurun.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    const newDebt = {
      id: Date.now(),
      type,
      person,
      amount: parseFloat(amount),
      dueDate,
      note,
      isPaid: false, // Varsayılan olarak ödenmedi
    };

    setDebts((prevDebts) => [...prevDebts, newDebt]);

    toast({
      title: 'Kayıt başarıyla eklendi.',
      status: 'success',
      duration: 3000,
      isClosable: true,
    });

    // Formu temizle
    setType('borc-al');
    setPerson('');
    setAmount('');
    setDueDate('');
    setNote('');
  };

  // Yeni fonksiyon: Borcu/Alacağı ödendi olarak işaretle
  const handleMarkAsPaid = (id) => {
    setDebts((prevDebts) =>
      prevDebts.map((debt) =>
        debt.id === id ? { ...debt, isPaid: !debt.isPaid } : debt // isPaid durumunu tersine çevir
      )
    );
    toast({
      title: 'Durum güncellendi.',
      status: 'info',
      duration: 2000,
      isClosable: true,
    });
  };

  return (
    <PageWrapper>
      <Box maxW="700px" w="100%" bg={useColorModeValue('white', 'gray.800')} p={8} borderRadius="lg" shadow="md">
        <Heading mb={6} size="lg" color="brand.500">
          {type === 'borc-al' ? 'Borç Aldım' : 'Borç Verdım'}
        </Heading>

        <form onSubmit={handleSubmit}>
          <Stack spacing={4}>
            <Select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="borc-al">Borç Aldım</option>
              <option value="borc-ver">Borç Verdım</option>
            </Select>

            <FormInput
              id="person"
              label={type === 'borc-al' ? 'Kimden Aldın?' : 'Kime Verdın?'}
              value={person}
              onChange={(e) => setPerson(e.target.value)}
              placeholder="Ad Soyad"
            />

            <FormInput
              id="amount"
              label="Tutar (₺)"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Örn: 1000"
            />

            <FormInput
              id="dueDate"
              label="Geri Ödeme Tarihi"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />

            <Textarea
              placeholder="Açıklama (opsiyonel)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              bg="white"
            />

            <PrimaryButton type="submit">Kayıt Ekle</PrimaryButton>
          </Stack>
        </form>

        {/* === MEVCUT BORÇ / ALACAKLAR LİSTESİ === */}
        <Box mt={8}>
          <Heading size="md" mb={4}>
            Mevcut {type === 'borc-al' ? 'Borçların' : 'Alacakların'}
          </Heading>
          {debts.length === 0 ? (
            <Text color="gray.500">Henüz hiç kayıt yok.</Text>
          ) : (
            <Stack spacing={4}>
              {debts.map((debt) => (
                <Box
                  key={debt.id}
                  // Ödendi ise farklı arka plan rengi
                  bg={debt.isPaid ? paidBg : cardBg}
                  p={4}
                  borderRadius="md"
                  boxShadow="sm"
                  borderLeft="6px solid"
                  borderColor={debt.type === 'borc-al' ? 'red.400' : 'green.400'}
                  opacity={debt.isPaid ? 0.6 : 1} // Ödendi ise biraz şeffaf yap
                >
                  <Flex justifyContent="space-between" alignItems="center">
                    <Box>
                      <Text
                        fontWeight="bold"
                        textDecoration={debt.isPaid ? 'line-through' : 'none'} // Ödendi ise üstünü çiz
                      >
                        {debt.person}
                      </Text>
                      <Text fontSize="sm" color="gray.500">
                        {debt.note || 'Açıklama yok'}
                      </Text>
                    </Box>
                    <Box textAlign="right">
                      <Text
                        fontSize="lg"
                        fontWeight="bold"
                        textDecoration={debt.isPaid ? 'line-through' : 'none'}
                      >
                        {debt.type === 'borc-al' ? '-' : '+'}₺{debt.amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                      </Text>
                      <Tag
                        size="sm"
                        colorScheme={debt.type === 'borc-al' ? 'red' : 'green'}
                        mt={1}
                      >
                        {debt.type === 'borc-al' ? 'Borç' : 'Alacak'}
                      </Tag>
                    </Box>
                  </Flex>
                  <Divider mt={3} mb={1} />
                  <Flex justifyContent="space-between" alignItems="center"> {/* Yeni Flex eklendi */}
                    <Text fontSize="xs" color="gray.400">
                      Geri Ödeme Tarihi: {new Date(debt.dueDate).toLocaleDateString('tr-TR')}
                    </Text>
                    <Button
                      size="sm"
                      colorScheme={debt.isPaid ? 'orange' : 'teal'}
                      onClick={() => handleMarkAsPaid(debt.id)}
                    >
                      {debt.isPaid ? 'Ödenmedi Olarak İşaretle' : 'Ödendi Olarak İşaretle'}
                    </Button>
                  </Flex>
                </Box>
              ))}
            </Stack>
          )}
        </Box>
      </Box>
    </PageWrapper>
  );
}

export default DebtTrackerPage;