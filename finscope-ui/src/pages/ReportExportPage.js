// src/pages/ReportExportPage.js
import React, { useRef, useState, useEffect } from "react";
import {
  Box,
  Heading,
  Text,
  SimpleGrid,
  Button,
  Stack,
  useColorModeValue,
  Progress, // Progress bar için eklendi
} from "@chakra-ui/react";
import dayjs from "dayjs";
import 'dayjs/locale/tr';
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import FormInput from '../components/FormInput'; // Tarih seçiciler için eklendi

// Grafikler için importlar
import ExpensePieChart from '../components/ExpensePieChart';
import MonthlyExpenseChart from '../components/MonthlyExpenseChart';

dayjs.locale('tr');

function ReportExportPage({
  transactions = [],
  totalIncome, // Bu proplar App.js'den gelecek, başlangıçta 0 varsayalım
  totalExpense,
  currentBalance,
  creditCardBalance,
  creditCardLimit,
  monthlyExpenseLimit,
  goalAmount = 0, // Yeni prop: Hedef tutar
  currentSavings = 0, // Yeni prop: Mevcut birikim
}) {
  const pdfContentRef = useRef(null);
  const cardBg = useColorModeValue('white', 'gray.700');
  const textColor = useColorModeValue('gray.800', 'white');

  // Yeni state'ler: Tarih filtreleri
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Filtrelenmiş işlemler
  const [filteredTransactions, setFilteredTransactions] = useState([]);

  useEffect(() => {
    // Tarihler değiştiğinde işlemleri filtrele
    let tempTransactions = transactions;

    if (startDate && endDate) {
      const start = dayjs(startDate).startOf('day');
      const end = dayjs(endDate).endOf('day');
      tempTransactions = transactions.filter(tx => {
        const txDate = dayjs(tx.date);
        return txDate.isAfter(start.subtract(1, 'day')) && txDate.isBefore(end.add(1, 'day'));
      });
    }
    setFilteredTransactions(tempTransactions);
  }, [transactions, startDate, endDate]);

  // Filtrelenmiş işlemler üzerinden hesaplamalar
  const calculateTotalIncome = () => {
    return filteredTransactions
      .filter(tx => tx.type === 'income')
      .reduce((sum, tx) => sum + parseFloat(tx.amount || 0), 0);
  };

  const calculateTotalExpense = () => {
    return filteredTransactions
      .filter(tx => tx.type === 'expense')
      .reduce((sum, tx) => sum + parseFloat(tx.amount || 0), 0);
  };

  const calculatedTotalIncome = calculateTotalIncome();
  const calculatedTotalExpense = calculateTotalExpense();
  const calculatedCurrentBalance = calculatedTotalIncome - calculatedTotalExpense; // Rapor aralığına göre net bakiye

  // Mevcut aya ait toplam gideri hesapla (filtrelenmiş işlemler içinden, ancak yine de mevcut ay bazında)
  const currentMonth = dayjs().format('YYYY-MM');
  const currentMonthExpenses = filteredTransactions
    .filter(
      (tx) => tx.type === 'expense' && dayjs(tx.date).format('YYYY-MM') === currentMonth
    )
    .reduce((sum, tx) => sum + parseFloat(tx.amount || 0), 0);

  const remainingMonthlyLimit = (monthlyExpenseLimit || 0) - (currentMonthExpenses || 0);

  // Güvenli sayısal değerler
  const safeTotalIncome = parseFloat(calculatedTotalIncome) || 0;
  const safeTotalExpense = parseFloat(calculatedTotalExpense) || 0;
  const safeCurrentBalance = parseFloat(calculatedCurrentBalance) || 0;
  const safeCreditCardBalance = parseFloat(creditCardBalance) || 0;
  const safeCreditCardLimit = parseFloat(creditCardLimit) || 0;
  const safeMonthlyExpenseLimit = parseFloat(monthlyExpenseLimit) || 0;
  const safeCurrentMonthExpenses = parseFloat(currentMonthExpenses) || 0;
  const safeRemainingMonthlyLimit = parseFloat(remainingMonthlyLimit) || 0;
  const safeGoalAmount = parseFloat(goalAmount) || 0;
  const safeCurrentSavings = parseFloat(currentSavings) || 0;

  // Hedef ilerlemesi
  const progressPercentage = safeGoalAmount > 0 ? (safeCurrentSavings / safeGoalAmount) * 100 : 0;
  const remainingToGoal = safeGoalAmount > safeCurrentSavings ? safeGoalAmount - safeCurrentSavings : 0;

  // Para birimi formatlama fonksiyonu
  const formatCurrency = (value) => {
    const numValue = parseFloat(value);
    return (typeof numValue === 'number' && !isNaN(numValue))
      ? `₺${numValue.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`
      : '₺0,00';
  };

  // PDF dışa aktarma fonksiyonu
  const handleExportPdf = async () => {
    if (!pdfContentRef.current) return;

    const canvas = await html2canvas(pdfContentRef.current, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");
    const imgWidth = 210;
    const pageHeight = 297;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    // Altbilgi ekleme
    pdf.setFontSize(8);
    pdf.setTextColor(150); // Gri ton
    const footerText = "Bu rapor FinScope tarafından oluşturulmuştur.";
    const textWidth = pdf.getStringUnitWidth(footerText) * pdf.internal.getFontSize() / pdf.internal.scaleFactor;
    const textX = (pdf.internal.pageSize.width - textWidth) / 2;
    const textY = pdf.internal.pageSize.height - 10; // Sayfanın altına yakın bir konum

    for (let i = 1; i <= pdf.internal.getNumberOfPages(); i++) {
      pdf.setPage(i);
      pdf.text(footerText, textX, textY);
    }

    const date = dayjs().format("YYYY-MM-DD");
    pdf.save(`FinScopeRapor-${date}.pdf`);
  };

  return (
    <Box p={8} bg={useColorModeValue('gray.50', 'gray.800')} color={textColor}>
      <Stack direction={{ base: 'column', md: 'row' }} justify="space-between" mb={4} spacing={4}>
        <Box flex="1">
          <FormInput
            id="startDate"
            label="Başlangıç Tarihi"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </Box>
        <Box flex="1">
          <FormInput
            id="endDate"
            label="Bitiş Tarihi"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </Box>
        <Button colorScheme="blue" onClick={handleExportPdf} alignSelf={{ base: 'stretch', md: 'flex-end' }}>
          PDF Olarak İndir
        </Button>
      </Stack>

      <Heading size="lg" mb={6} textAlign="center">
        📄 FinScope Finansal Rapor
      </Heading>

      <Box
        ref={pdfContentRef}
        bg={cardBg}
        p={6}
        borderRadius="lg"
        boxShadow="base"
        mt={6}
      >
        <Heading size="md" mb={2}>FinScope Finansal Rapor Özeti</Heading>
        <Text fontSize="sm" mb={2}>Rapor Tarihi: {dayjs().format("DD.MM.YYYY HH:mm")}</Text>
        {startDate && endDate && (
          <Text fontSize="sm" mb={4}>
            Tarih Aralığı: {dayjs(startDate).format("DD.MM.YYYY")} - {dayjs(endDate).format("DD.MM.YYYY")}
          </Text>
        )}
        {!startDate && !endDate && (
          <Text fontSize="sm" mb={4} color="gray.500">
            *Tarih aralığı seçilmediği için tüm işlemler gösterilmektedir.
          </Text>
        )}

        {/* Dashboard'daki ana metrikler */}
        <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4} mt={4}>
          <Box p={4} bg={useColorModeValue('green.50', 'green.900')} borderRadius="md" boxShadow="sm">
            <Text fontWeight="bold">Toplam Gelir</Text>
            <Text color="green.700" fontSize="lg">{formatCurrency(safeTotalIncome)}</Text>
          </Box>
          <Box p={4} bg={useColorModeValue('red.50', 'red.900')} borderRadius="md" boxShadow="sm">
            <Text fontWeight="bold">Toplam Gider</Text>
            <Text color="red.700" fontSize="lg">{formatCurrency(safeTotalExpense)}</Text>
          </Box>
          <Box p={4} bg={useColorModeValue('blue.50', 'blue.900')} borderRadius="md" boxShadow="sm">
            <Text fontWeight="bold">Net Bakiye</Text>
            <Text color="blue.700" fontSize="lg">{formatCurrency(safeCurrentBalance)}</Text>
          </Box>
        </SimpleGrid>

        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} mt={6}>
          <Box p={4} bg={cardBg} borderRadius="md" boxShadow="sm">
            <Text fontWeight="bold">Kredi Kartı Durumu</Text>
            <Text mt={2}>Borç: <Text as="span" color="red.500" fontWeight="bold">{formatCurrency(safeCreditCardBalance)}</Text></Text>
            <Text>Limit: <Text as="span" color="gray.600">{formatCurrency(safeCreditCardLimit)}</Text></Text>
            <Text>Kalan Limit: <Text as="span" color={(safeCreditCardLimit - safeCreditCardBalance) < 0 ? 'red.500' : 'green.500'} fontWeight="bold">{formatCurrency(safeCreditCardLimit - safeCreditCardBalance)}</Text></Text>
          </Box>
          <Box p={4} bg={cardBg} borderRadius="md" boxShadow="sm">
            <Text fontWeight="bold">Aylık Harcama Limiti</Text>
            <Text mt={2}>Belirlenen Limit: <Text as="span" color="blue.500" fontWeight="bold">{formatCurrency(safeMonthlyExpenseLimit)}</Text></Text>
            <Text>Bu Ayki Harcama: <Text as="span" color="red.500" fontWeight="bold">{formatCurrency(safeCurrentMonthExpenses)}</Text></Text>
            <Text>Kalan Limit: <Text as="span" color={safeRemainingMonthlyLimit < 0 ? 'red.500' : 'green.500'} fontWeight="bold">{formatCurrency(safeRemainingMonthlyLimit)}</Text></Text>
          </Box>
        </SimpleGrid>

        {/* Yeni: Hedef Belirle kısmı ve İlerleme Çubuğu */}
        <Box mt={8} p={4} bg={cardBg} borderRadius="md" boxShadow="sm">
          <Heading size="md" mb={4}>Tasarruf Hedefi</Heading>
          {safeGoalAmount > 0 ? (
            <Box>
              <Text fontSize="md" fontWeight="bold" mb={2}>
                '{formatCurrency(safeGoalAmount)}' Hedefine Kalan:
              </Text>
              <Progress
                value={Math.min(100, Math.max(0, progressPercentage))}
                colorScheme={progressPercentage >= 100 ? "green" : "blue"}
                size="lg"
                borderRadius="md"
                mb={2}
              />
              <Text fontSize="sm" color="gray.600">
                Mevcut Birikim: {formatCurrency(safeCurrentSavings)} / Hedef: {formatCurrency(safeGoalAmount)}
              </Text>
              {remainingToGoal > 0 ? (
                <Text fontSize="sm" color="gray.600">
                  Hedefe ulaşmak için {formatCurrency(remainingToGoal)} daha biriktirmelisin.
                </Text>
              ) : (
                <Text fontSize="sm" color="green.500" fontWeight="bold">
                  Tebrikler! Hedefine ulaştın!
                </Text>
              )}
            </Box>
          ) : (
            <Text color="gray.500">Henüz bir tasarruf hedefi belirlenmemiş.</Text>
          )}
        </Box>

        {/* Harcama Grafikleri */}
        <Box mt={8}>
          <Heading size="md" mb={4}>Harcama Grafikleri</Heading>
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
            <ExpensePieChart transactions={filteredTransactions} />
            <MonthlyExpenseChart transactions={filteredTransactions} />
          </SimpleGrid>
        </Box>
      </Box>
    </Box>
  );
}

export default ReportExportPage;