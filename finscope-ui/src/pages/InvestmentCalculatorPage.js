// src/pages/InvestmentCalculatorPage.js
import React, { useState } from 'react';
import {
  Box,
  Heading,
  Radio,
  RadioGroup,
  Stack,
  Input,
  FormLabel,
  Button,
  Text,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  useToast,
  SimpleGrid,
  useColorModeValue,
} from '@chakra-ui/react';
import PageWrapper from '../components/PageWrapper';

export default function InvestmentCalculatorPage() {
  // Hesaplama modları: 'futureValue', 'timeToTarget', 'monthlyContribution'
  const [mode, setMode] = useState('futureValue'); // Varsayılan olarak ilk modu seçtik
  
  // Ortak ve mode'a özgü state'ler
  const [initialInvestment, setInitialInvestment] = useState(''); // Başlangıçtaki Birikim
  const [monthlyContribution, setMonthlyContribution] = useState(''); // Aylık Birikim
  const [investmentDuration, setInvestmentDuration] = useState(''); // Birikim Süresi (Ay)
  const [targetAmount, setTargetAmount] = useState(''); // Birikim Hedefi (Hedef Varlık)
  const [annualRate, setAnnualRate] = useState(''); // Yıllık Reel Getiri Oranı (%)

  const [resultTable, setResultTable] = useState([]);
  const [summary, setSummary] = useState(null);
  const toast = useToast();

  const cardBg = useColorModeValue('white', 'gray.700');
  const shadow = useColorModeValue('md', 'dark-lg');
  const historicalCardBg = useColorModeValue('gray.50', 'gray.600');

  const parseNum = (v) => parseFloat(v) || 0;
  const fmt = new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 2,
  });

  const calculate = () => {
    setResultTable([]); // Her hesaplamada tabloyu ve özeti sıfırla
    setSummary(null);

    const P = parseNum(initialInvestment); // Başlangıçtaki Birikim (Principal)
    const PMT = parseNum(monthlyContribution); // Aylık Birikim (Payment)
    const N = parseInt(investmentDuration, 10); // Birikim Süresi (Months)
    const R = parseNum(annualRate) / 100; // Yıllık Oran (Rate)
    const FV_target = parseNum(targetAmount); // Hedef Varlık (Future Value Target)

    const monthlyRate = R / 12;

    // Ortak doğrulama
    if (R <= 0 || (mode !== 'timeToTarget' && N <= 0) || (mode === 'futureValue' && (P <= 0 && PMT <= 0)) || (mode === 'timeToTarget' && (PMT <= 0 || FV_target <= 0)) || (mode === 'monthlyContribution' && (N <= 0 || FV_target <= 0))) {
      toast({
        title: 'Lütfen tüm alanları geçerli değerlerle doldurun.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    let finalCalculatedValue = 0; // Hesaplama sonucunu tutacak değişken

    // *** Hesaplama Modlarına Göre Farklı Mantık ***
    if (mode === 'futureValue') {
      // Düzenli tasarruf ile toplam birikimi öğren (Gelecek Değer)
      // FV = P(1 + r/12)^N + PMT * [((1 + r/12)^N - 1) / (r/12)]
      let currentTotal = P;
      let totalContribution = P; // Başlangıçtaki katkı

      const table = [];
      const startDate = new Date();

      for (let i = 1; i <= N; i++) {
        const date = new Date(startDate);
        date.setMonth(startDate.getMonth() + i);
        const periodLabel = date.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });

        const interest = currentTotal * monthlyRate;
        currentTotal += interest;
        
        currentTotal += PMT; // Aylık katkı ekle
        totalContribution += PMT; // Aylık katkıyı toplam katkıya ekle

        table.push({
          ay: i,
          tarih: periodLabel,
          reelGetiri: interest.toFixed(2),
          birikim: PMT.toFixed(2), // Her ay eklenen birikim
          toplamVarlik: currentTotal.toFixed(2),
        });
      }
      finalCalculatedValue = currentTotal;
      setResultTable(table);
      setSummary({
        modeLabel: 'Düzenli Tasarruf İle Toplam Birikim',
        initial: P,
        monthly: PMT,
        duration: N,
        totalContrib: totalContribution, // Başlangıç + aylık katkıların toplamı
        totalInterest: finalCalculatedValue - totalContribution,
        finalTotal: finalCalculatedValue,
      });

    } else if (mode === 'timeToTarget') {
      // Varlık hedefine ne zaman ulaşılacağını öğren (Süre Hesaplayıcı)
      // Hedefe ulaşma süresini iteratif olarak bulacağız
      let currentTotal = P;
      let monthsCount = 0;
      let totalContribution = P; // Başlangıçtaki katkı

      const table = [];
      const startDate = new Date();

      while (currentTotal < FV_target && monthsCount < 600) { // Maksimum 50 yıl (600 ay) sınırlaması
        monthsCount++;
        const date = new Date(startDate);
        date.setMonth(startDate.getMonth() + monthsCount);
        const periodLabel = date.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });

        const interest = currentTotal * monthlyRate;
        currentTotal += interest;
        currentTotal += PMT;
        totalContribution += PMT;

        table.push({
          ay: monthsCount,
          tarih: periodLabel,
          reelGetiri: interest.toFixed(2),
          birikim: PMT.toFixed(2),
          toplamVarlik: currentTotal.toFixed(2),
        });
      }
      finalCalculatedValue = monthsCount;

      if (currentTotal < FV_target) {
        toast({
          title: 'Belirtilen hedef fiyata ulaşılamadı. Lütfen giriş değerlerini gözden geçirin.',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
        setResultTable([]);
        setSummary(null);
        return;
      }

      setResultTable(table);
      setSummary({
        modeLabel: 'Varlık Hedefine Ulaşma Süresi',
        initial: P,
        monthly: PMT,
        target: FV_target,
        duration: finalCalculatedValue, // Ulaşılan ay sayısı
        totalContrib: totalContribution,
        totalInterest: currentTotal - totalContribution,
        finalTotal: currentTotal, // Hedefe ulaşıldığındaki son miktar
      });

    } else if (mode === 'monthlyContribution') {
      // Ne kadar birikim yapılması gerektiğini öğren (Gerekli Aylık Birikim Hesaplayıcı)
      // PMT = (FV - P * (1 + r/12)^N) / [((1 + r/12)^N - 1) / (r/12)]
      
      let requiredMonthly = 0;
      if (monthlyRate === 0) { // Faiz oranı sıfırsa basit hesaplama
        requiredMonthly = (FV_target - P) / N;
      } else {
        const factor = Math.pow(1 + monthlyRate, N);
        requiredMonthly = (FV_target - P * factor) / ((factor - 1) / monthlyRate);
      }

      if (requiredMonthly < 0) {
        toast({
          title: 'Belirtilen hedefe ulaşmak için aylık birikim yapmanıza gerek yok, hatta fazlalığınız var gibi görünüyor!',
          status: 'info',
          duration: 5000,
          isClosable: true,
        });
        requiredMonthly = 0; // Aylık birikim negatif olamaz
      }

      finalCalculatedValue = requiredMonthly;

      // Tablo oluşturma (hesaplanan aylık birikim ile)
      let currentTotal = P;
      let totalContribution = P;
      const table = [];
      const startDate = new Date();

      for (let i = 1; i <= N; i++) {
        const date = new Date(startDate);
        date.setMonth(startDate.getMonth() + i);
        const periodLabel = date.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });

        const interest = currentTotal * monthlyRate;
        currentTotal += interest;
        currentTotal += requiredMonthly; // Hesaplanan aylık birikimi ekle
        totalContribution += requiredMonthly;

        table.push({
          ay: i,
          tarih: periodLabel,
          reelGetiri: interest.toFixed(2),
          birikim: requiredMonthly.toFixed(2),
          toplamVarlik: currentTotal.toFixed(2),
        });
      }
      
      setResultTable(table);
      setSummary({
        modeLabel: 'Gerekli Aylık Birikim',
        initial: P,
        target: FV_target,
        duration: N,
        requiredMonthly: finalCalculatedValue,
        totalContrib: totalContribution + P, // Başlangıç + aylık katkıların toplamı (ilk P iki kere eklenmemeli)
        totalInterest: currentTotal - (totalContribution + P),
        finalTotal: currentTotal,
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    calculate();
  };

  const historicalReturns = [
    { asset: 'Altın', returns: { '3Y': ' %22', '5Y': ' %34', '10Y': ' %87' } },
    { asset: 'Euro', returns: { '3Y': ' %18', '5Y': ' %28', '10Y': ' %65' } },
    { asset: 'Dolar', returns: { '3Y': ' %20', '5Y': ' %30', '10Y': ' %75' } },
    { asset: 'Gümüş', returns: { '3Y': ' %25', '5Y': ' %40', '10Y': ' %95' } },
  ];

  return (
    <PageWrapper>
      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6} maxW="1200px" w="100%" px={4}>
        {/* Sol Taraf: Yatırım Hesaplama Formu */}
        <Box p={6} bg={cardBg} borderRadius="lg" boxShadow={shadow}>
          <Heading mb={6} size="lg" color="brand.500" textAlign="center">
            📈 Yatırım Hesaplama
          </Heading>
          <form onSubmit={handleSubmit}>
            <Stack spacing={4} mb={6}>
              <FormLabel>Hesaplama Modu:</FormLabel>
              <RadioGroup onChange={setMode} value={mode}>
                <Stack direction="column" spacing={2}>
                  <Radio value="futureValue">Düzenli Tasarruf ile Toplam Birikimi Öğren</Radio>
                  <Radio value="timeToTarget">Varlık Hedefine Ne Zaman Ulaşılacağını Öğren</Radio>
                  <Radio value="monthlyContribution">Ne Kadar Birikim Yapılması Gerektiğini Öğren</Radio>
                </Stack>
              </RadioGroup>

              {/* Başlangıçtaki Birikim her zaman gösterilebilir */}
              <Box>
                <FormLabel htmlFor="initialInvestment">Başlangıçtaki Birikim (₺)</FormLabel>
                <Input
                  id="initialInvestment"
                  type="number"
                  value={initialInvestment}
                  onChange={(e) => setInitialInvestment(e.target.value)}
                  placeholder="Örn: 10000"
                  min="0"
                />
              </Box>

              {/* Aylık Birikim (futureValue ve timeToTarget modlarında) */}
              {(mode === 'futureValue' || mode === 'timeToTarget') && (
                <Box>
                  <FormLabel htmlFor="monthlyContribution">Aylık Birikim (₺)</FormLabel>
                  <Input
                    id="monthlyContribution"
                    type="number"
                    value={monthlyContribution}
                    onChange={(e) => setMonthlyContribution(e.target.value)}
                    placeholder="Örn: 500"
                    min="0"
                  />
                </Box>
              )}

              {/* Birikim Süresi (futureValue ve monthlyContribution modlarında) */}
              {(mode === 'futureValue' || mode === 'monthlyContribution') && (
                <Box>
                  <FormLabel htmlFor="investmentDuration">Birikim Süresi (Ay)</FormLabel>
                  <Input
                    id="investmentDuration"
                    type="number"
                    value={investmentDuration}
                    onChange={(e) => setInvestmentDuration(e.target.value)}
                    placeholder="Örn: 12"
                    min="1"
                  />
                </Box>
              )}

              {/* Birikim Hedefi (timeToTarget ve monthlyContribution modlarında) */}
              {(mode === 'timeToTarget' || mode === 'monthlyContribution') && (
                <Box>
                  <FormLabel htmlFor="targetAmount">Birikim Hedefi (₺)</FormLabel>
                  <Input
                    id="targetAmount"
                    type="number"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    placeholder="Örn: 50000"
                    min="0"
                  />
                </Box>
              )}

              {/* Yıllık Reel Getiri Oranı her zaman gösterilebilir */}
              <Box>
                <FormLabel htmlFor="annualRate">Tahmini Yıllık Reel Getiri Oranı (%)</FormLabel>
                <Input
                  id="annualRate"
                  type="number"
                  value={annualRate}
                  onChange={(e) => setAnnualRate(e.target.value)}
                  placeholder="Örn: 15"
                  min="0"
                  step="0.1"
                />
              </Box>

              <Button colorScheme="blue" type="submit" size="lg" mt={4} width="full">
                Hesapla
              </Button>
            </Stack>
          </form>

          {summary && (
            <Box mt={8} p={4} bg="gray.50" borderRadius="md" boxShadow="sm">
              <Text><strong>Hesaplama Modu:</strong> {summary.modeLabel}</Text>
              {summary.initial !== undefined && <Text><strong>Başlangıçtaki Birikim:</strong> {fmt.format(summary.initial)}</Text>}
              {summary.monthly !== undefined && <Text><strong>Aylık Birikim:</strong> {fmt.format(summary.monthly)}</Text>}
              {summary.duration !== undefined && <Text><strong>Birikim Süresi:</strong> {summary.duration} Ay</Text>}
              {summary.target !== undefined && <Text><strong>Birikim Hedefi:</strong> {fmt.format(summary.target)}</Text>}
              {summary.requiredMonthly !== undefined && <Text><strong>Gerekli Aylık Birikim:</strong> {fmt.format(summary.requiredMonthly)}</Text>}
              {summary.totalContrib !== undefined && <Text><strong>Toplam Katkı:</strong> {fmt.format(summary.totalContrib)}</Text>}
              {summary.totalInterest !== undefined && <Text><strong>Toplam Reel Getiri:</strong> {fmt.format(summary.totalInterest)}</Text>}
              {summary.finalTotal !== undefined && <Text><strong>Vade Sonu Toplam Varlık:</strong> {fmt.format(summary.finalTotal)}</Text>}
            </Box>
          )}

          {resultTable.length > 0 && (
            <Box mt={6} overflowX="auto">
              <Table size="sm" variant="striped">
                <Thead bg="gray.100">
                  <Tr>
                    <Th>Dönem</Th>
                    <Th>Tarih</Th>
                    <Th>Reel Getiri</Th>
                    <Th>Birikim</Th>
                    <Th>Toplam Varlık</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {resultTable.map((row, idx) => (
                    <Tr key={idx}>
                      <Td>{row.ay}</Td>
                      <Td>{row.tarih}</Td>
                      <Td>₺{row.reelGetiri}</Td>
                      <Td>₺{row.birikim}</Td>
                      <Td>₺{row.toplamVarlik}</Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            </Box>
          )}
        </Box>

        {/* Sağ Taraf: Geçmiş Getiriler Listesi */}
        <Box p={6} bg={cardBg} borderRadius="lg" boxShadow={shadow}>
          <Heading mb={6} size="lg" color="brand.500" textAlign="center">
            Geçmiş Yatırım Getirileri
          </Heading>
          <Stack spacing={4}>
            {historicalReturns.map((item, index) => (
              <Box
                key={index}
                p={4}
                bg={historicalCardBg}
                borderRadius="md"
                boxShadow="sm"
              >
                <Text fontWeight="bold" fontSize="lg" mb={2}>
                  {item.asset}
                </Text>
                <Stack direction="row" spacing={6} wrap="wrap">
                  <Text>Son 3 Yıl: <strong>{item.returns['3Y']}</strong></Text>
                  <Text>Son 5 Yıl: <strong>{item.returns['5Y']}</strong></Text>
                  <Text>Son 10 Yıl: <strong>{item.returns['10Y']}</strong></Text>
                </Stack>
              </Box>
            ))}
          </Stack>
          <Text fontSize="sm" color="gray.500" mt={6} textAlign="center">
            * Yukarıdaki getiriler afaki değerlerdir ve gerçek piyasa koşullarını yansıtmayabilir.
          </Text>
        </Box>
      </SimpleGrid>
    </PageWrapper>
  );
}