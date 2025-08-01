// src/components/MonthlyExpenseChart.js
import React from 'react';
import { Box, Text, useColorModeValue } from '@chakra-ui/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import dayjs from 'dayjs';
import 'dayjs/locale/tr'; // Türkçe lokalizasyon
import customParseFormat from 'dayjs/plugin/customParseFormat'; // Özel formatları ayrıştırmak için eklenti

dayjs.locale('tr');
dayjs.extend(customParseFormat); // Eklentiyi kullanıma al

function MonthlyExpenseChart({ transactions }) {
  const chartBg = useColorModeValue('white', 'gray.700');
  const textColor = useColorModeValue('gray.800', 'white');
  const gridStrokeColor = useColorModeValue("gray.200", "gray.600");

  const endDate = dayjs();
  const startDate = dayjs().subtract(5, 'month').startOf('month');

  const monthlyData = {};

  // Son 6 ay için boş verileri dolduralım
  for (let i = 0; i < 6; i++) {
    const month = dayjs(startDate).add(i, 'month');
    const formattedMonth = month.format('MMM YYYY'); // Örn: Tem 2024
    monthlyData[formattedMonth] = { name: formattedMonth, total: 0 };
  }

  // İşlemleri aylık bazda gruplandır
  transactions.forEach(tx => {
    if (tx.type === 'expense') {
      const txDate = dayjs(tx.date);
      if (txDate.isAfter(startDate.subtract(1, 'day')) && txDate.isBefore(endDate.add(1, 'day'))) {
        const month = txDate.format('MMM YYYY');
        if (monthlyData[month]) {
          monthlyData[month].total += parseFloat(tx.amount);
        }
      }
    }
  });

  // Verileri sıralayarak chartData dizisini oluştur
  const chartData = Object.values(monthlyData).sort((a, b) => {
    // dayjs'in customParseFormat eklentisi ile 'MMM YYYY' formatını kullanarak sırala
    return dayjs(a.name, 'MMM YYYY').valueOf() - dayjs(b.name, 'MMM YYYY').valueOf();
  });

  if (chartData.every(data => data.total === 0)) {
    return (
      <Box p={6} bg={chartBg} borderRadius="lg" shadow="md" textAlign="center">
        <Text fontSize="xl" fontWeight="bold" color={textColor}>
          Bu dönem için henüz gider verisi bulunmamaktadır.
        </Text>
        <Text mt={2} color={textColor}>
          Giderlerinizi girdikçe grafik burada görünecektir.
        </Text>
      </Box>
    );
  }

  return (
    <Box p={6} bg={chartBg} borderRadius="lg" shadow="md">
      <Text fontSize="xl" fontWeight="bold" mb={4} color={textColor} textAlign="center">
        Aylık Toplam Giderler (Son 6 Ay)
      </Text>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart
          data={chartData}
          margin={{
            top: 5,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={gridStrokeColor} />
          <XAxis dataKey="name" stroke={textColor} />
          <YAxis stroke={textColor} tickFormatter={(value) => `₺${value.toLocaleString('tr-TR', { minimumFractionDigits: 0 })}`} />
          <Tooltip formatter={(value) => `₺${value.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`} />
          <Legend />
          <Line type="monotone" dataKey="total" stroke="#8884d8" activeDot={{ r: 8 }} name="Toplam Gider" />
        </LineChart>
      </ResponsiveContainer>
    </Box>
  );
}

export default MonthlyExpenseChart;