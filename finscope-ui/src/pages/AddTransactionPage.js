// src/pages/AddTransactionPage.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Heading,
  // FormControl, // Bunları direkt FormInput kullanıyorsanız kaldırabilirsiniz, fazlalık yaratmaz
  // FormLabel,
  // Input,
  // Textarea,
  // Select,
  Stack,
  useToast,
} from '@chakra-ui/react';
import PrimaryButton from '../components/PrimaryButton';
import PageWrapper from '../components/PageWrapper';
import FormInput from '../components/FormInput'; // FormInput bileşenini kullanmak için import edin

// setTransactions prop'unu burada alıyoruz
function AddTransactionPage({ transactions, setTransactions }) {
  const navigate = useNavigate();
  const toast = useToast();

  // Form alanları için state'ler
  const [type, setType] = useState('income'); // Varsayılan olarak gelir
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [note, setNote] = useState('');
  // YENİ: Ödeme yöntemi için state
  const [paymentMethod, setPaymentMethod] = useState('');

  // Kategori seçenekleri (gelir ve gider için ayrı)
  // BURAYI GÜNCELLE: String dizilerini obje dizilerine dönüştürüyoruz
  const incomeCategories = [
    { value: 'Maaş', label: 'Maaş' },
    { value: 'Serbest Çalışma', label: 'Serbest Çalışma' },
    { value: 'Yatırım Getirisi', label: 'Yatırım Getirisi' },
    { value: 'Hediye', label: 'Hediye' },
    { value: 'Diğer Gelirler', label: 'Diğer Gelirler' },
  ];
  const expenseCategories = [
    { value: 'Gıda', label: 'Gıda' },
    { value: 'Ulaşım', label: 'Ulaşım' },
    { value: 'Fatura', label: 'Fatura' },
    { value: 'Eğlence', label: 'Eğlence' },
    { value: 'Sağlık', label: 'Sağlık' },
    { value: 'Kira', label: 'Kira' },
    { value: 'Eğitim', label: 'Eğitim' },
    { value: 'Giyim', label: 'Giyim' },
    { value: 'Diğer Giderler', label: 'Diğer Giderler' },
  ];

  // Ödeme yöntemi seçenekleri (Zaten doğru formatta)
  const paymentMethods = [
    { value: 'Nakit', label: 'Nakit' },
    { value: 'Banka Transferi', label: 'Banka Transferi' },
    { value: 'Kredi Kartı', label: 'Kredi Kartı' },
    { value: 'Online Ödeme', label: 'Online Ödeme' },
    { value: 'Diğer', label: 'Diğer' },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!category || !amount || !date) {
      toast({
        title: 'Lütfen tüm gerekli alanları doldurun.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (type === 'expense' && !paymentMethod) {
      toast({
        title: 'Lütfen ödeme yöntemini seçin.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      toast({
        title: 'Lütfen geçerli bir tutar girin.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    const newTransaction = {
      id: Date.now(),
      type,
      category,
      amount: parsedAmount,
      date,
      note,
      ...(type === 'expense' && { paymentMethod }),
      createdAt: new Date().toISOString(),
    };

    setTransactions((prevTransactions) => [...prevTransactions, newTransaction]);

    toast({
      title: `${type === 'income' ? 'Gelir' : 'Gider'} başarıyla eklendi.`,
      status: 'success',
      duration: 3000,
      isClosable: true,
    });

    setType('income');
    setCategory('');
    setAmount('');
    setDate('');
    setNote('');
    setPaymentMethod('');
    navigate('/dashboard');
  };

  return (
    <PageWrapper>
      <Box p={8}>
        <Heading size="lg" mb={6} color="brand.500">
          {type === 'income' ? 'Gelir Ekle' : 'Gider Ekle'}
        </Heading>

        <form onSubmit={handleSubmit}>
          <Stack spacing={4}>
            {/* Gelir / Gider Seçimi */}
            <FormInput
              id="type"
              label="İşlem Türü"
              type="select"
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                setCategory('');
                setPaymentMethod('');
              }}
              options={[{ value: 'income', label: 'Gelir' }, { value: 'expense', label: 'Gider' }]}
              placeholder="Seçiniz"
            />

            {/* Kategori Seçimi */}
            <FormInput
              id="category"
              label="Kategori"
              type="select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              // BURADA DEĞİŞİKLİK YAPILMADI, YUKARIDAKİ DİZİLER GÜNCELLENDİ
              options={type === 'income' ? incomeCategories : expenseCategories}
              placeholder="Kategori Seçiniz"
            />
            {/* Bu console.log artık sorunu anladığımız için kaldırılabilir, ama siz isterseniz bırakın */}
            {console.log("DEBUG: Kategori Seçenekleri:", type === 'income' ? incomeCategories : expenseCategories)}


            {/* YENİ: Ödeme Yöntemi Seçimi (sadece Gider için göster) */}
            {type === 'expense' && (
              <FormInput
                id="paymentMethod"
                label="Ödeme Yöntemi"
                type="select"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                options={paymentMethods}
                placeholder="Ödeme Yöntemi Seçiniz"
              />
            )}

            {/* Tutar */}
            <FormInput
              id="amount"
              label="Tutar (₺)"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Örn: 1500"
            />

            {/* Tarih */}
            <FormInput
              id="date"
              label="Tarih"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />

            {/* Not */}
            <FormInput
              id="note"
              label="Not (isteğe bağlı)"
              type="textarea"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Örn: Aylık kira ödemesi"
            />

            <PrimaryButton type="submit">
              {type === 'income' ? 'Gelir Ekle' : 'Gider Ekle'}
            </PrimaryButton>
          </Stack>
        </form>
      </Box>
    </PageWrapper>
  );
}

export default AddTransactionPage;