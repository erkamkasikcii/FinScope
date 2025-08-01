// src/components/LiveRatesWidget.js
import React, { useEffect, useState } from 'react';
import { Box, Flex, Text, Spinner, useColorModeValue } from '@chakra-ui/react';
import axios from 'axios';
import dayjs from 'dayjs'; // dayjs importu eklendi

export default function LiveRatesWidget() {
  const [loading, setLoading] = useState(true);
  const [doviz, setDoviz] = useState({});
  const [altin, setAltin] = useState({});

  // Karanlık mod uyumluluğu için renkleri tanımla
  const cardBg = useColorModeValue('white', 'gray.700'); // Kartın arka plan rengi
  const textColor = useColorModeValue('gray.800', 'white'); // Metin rengi

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const response = await axios.get('https://finans.truncgil.com/today.json');

        console.log('API Verisi:', response.data); // Konsola yazdırın

        // API'den gelen veriye göre döviz ve altın objelerini ayarla
        // USD ve EUR için kontrol edelim:
        setDoviz({
          USD: response.data?.USD || {}, // Eğer response.data.USD undefined ise boş obje ata
          EUR: response.data?.EUR || {}, // Eğer response.data.EUR undefined ise boş obje ata
        });

        // ALTIN objesi altında doğrudan 'Satis' var, bu yüzden onu doğru çekelim.
        setAltin({
          gramaltin: response.data?.ALTIN || {}, // Eğer response.data.ALTIN undefined ise boş obje ata
        });

      } catch (error) {
        console.error("Döviz kurları alınırken hata oluştu:", error);
        // Hata durumunda boş objelerle state'i güncelle
        setDoviz({});
        setAltin({});
      } finally {
        setLoading(false);
      }
    }
    fetchData();
    // Kurları her 60 saniyede bir güncelle
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval); // Bileşen kaldırıldığında intervali temizle
  }, []);

  if (loading) return <Box textAlign="center" py={6}><Spinner size="lg" /></Box>;

  // Hem döviz hem de altın objeleri boşsa veya "error" mesajı varsa hata mesajı göster
  // API'den gelen yanıtta `status` veya `message` gibi bir hata alanı varsa onu da kontrol edebiliriz.
  // Şimdilik sadece objelerin boş olup olmadığını kontrol ediyoruz.
  if (Object.keys(doviz).length === 0 && Object.keys(altin).length === 0) {
    return (
      <Box bg={cardBg} p={5} mt={8} borderRadius="md" boxShadow="sm">
        <Text fontWeight="bold" fontSize="lg" mb={3} color={textColor}>Güncel Döviz & Altın Kurları</Text>
        <Text color={textColor}>Kurlar yüklenemedi veya anlık veri bulunmuyor. Lütfen daha sonra tekrar deneyin.</Text>
      </Box>
    );
  }

  return (
    <Box bg={cardBg} p={5} mt={8} borderRadius="md" boxShadow="sm">
      <Text fontWeight="bold" fontSize="lg" mb={3} color={textColor}>Güncel Döviz & Altın Kurları</Text>
      <Flex wrap="wrap" gap={8} color={textColor}>
        <Box>
          {/* Satis özelliğini okumadan önce doviz.USD'nin ve Satis'in varlığını kontrol edelim */}
          {doviz.USD?.Satis && <Text>Dolar (USD): ₺{parseFloat(doviz.USD.Satis).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</Text>}
          {doviz.EUR?.Satis && <Text>Euro (EUR): ₺{parseFloat(doviz.EUR.Satis).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</Text>}
        </Box>
        <Box>
          {altin.gramaltin?.Satis && <Text>Gram Altın: ₺{parseFloat(altin.gramaltin.Satis).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</Text>}
        </Box>
      </Flex>
    </Box>
  );
}