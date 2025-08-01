// src/components/ExpensePieChart.js
import React from 'react';
import { Box, Text, Stat, StatLabel, StatNumber, StatHelpText, SimpleGrid, Flex, useColorModeValue } from '@chakra-ui/react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = ['#FF4560', '#00E396', '#008FFB', '#FEB019', '#775DD0', '#546E7A', '#26A69A', '#D0BBFF'];

function ExpensePieChart({ transactions }) {
  // useColorModeValue çağrılarını en üste taşıdık
  const chartBg = useColorModeValue('white', 'gray.700');
  const textColor = useColorModeValue('gray.800', 'white');
  const statCardBg = useColorModeValue('gray.50', 'gray.600'); // Stat kartları için yeni renk

  const expenses = transactions.filter(tx => tx.type === 'expense');

  const groupedExpenses = expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {});

  const chartData = Object.keys(groupedExpenses).map(category => ({
    name: category,
    value: parseFloat(groupedExpenses[category].toFixed(2)),
  }));

  const totalExpense = expenses.reduce((sum, tx) => sum + tx.amount, 0);

  if (chartData.length === 0) {
    return (
      <Box textAlign="center" py={10} px={6} bg={chartBg} borderRadius="lg" shadow="md">
        <Text fontSize="xl" fontWeight="bold" color={textColor}>
          Henüz gider verisi bulunmamaktadır.
        </Text>
        <Text mt={2} color={textColor}> {/* Metin rengi düzeltildi */}
          Giderlerinizi girdikçe grafik burada görünecektir.
        </Text>
      </Box>
    );
  }

  return (
    <Box p={6} bg={chartBg} borderRadius="lg" shadow="md">
      <Text fontSize="xl" fontWeight="bold" mb={4} color={textColor} textAlign="center">
        Gider Dağılımı
      </Text>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
            nameKey="name"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => `₺${value.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>

      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} mt={4}>
        {chartData.map((data, index) => (
          <Stat key={index} p={3} borderWidth="1px" borderRadius="md" bg={statCardBg}> {/* statCardBg kullanıldı */}
            <Flex align="center">
              <Box w="10px" h="10px" bg={COLORS[index % COLORS.length]} borderRadius="full" mr={2}></Box>
              <StatLabel fontSize="md" fontWeight="bold" color={textColor}>{data.name}</StatLabel>
            </Flex>
            <StatNumber fontSize="lg" color={textColor}>₺{data.value.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</StatNumber>
            <StatHelpText color={textColor}> {/* Metin rengi düzeltildi */}
              {(data.value / totalExpense * 100).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}%
            </StatHelpText>
          </Stat>
        ))}
      </SimpleGrid>
    </Box>
  );
}

export default ExpensePieChart;