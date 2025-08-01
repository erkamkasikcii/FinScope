// src/App.js
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ChakraProvider, extendTheme, Box } from '@chakra-ui/react';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import AddTransactionPage from './pages/AddTransactionPage';
import TransactionHistoryPage from './pages/TransactionHistoryPage';
import DebtTrackerPage from './pages/DebtTrackerPage';
import InstallmentPage from './pages/InstallmentPage';
import InvestmentCalculatorPage from './pages/InvestmentCalculatorPage';
import PrivateRoute from './components/PrivateRoute';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';

import ReportExportPage from './pages/ReportExportPage';
import Header from './components/Header';
// Tema dosyanızı doğrudan import edin. Eğer theme.js adında bir dosyanız varsa:
import theme from './theme'; // Eğer tema tanımlarınız bu dosyadaysa

// Eğer tema tanımlarınız App.js içinde extendTheme ile yapılıyorsa, yukarıdaki importu kaldırıp
// aşağıdaki extendTheme bloğunu kullanabilirsiniz:
/*
const theme = extendTheme({
  colors: {
    brand: {
      500: '#3182CE', // Örnek ana renk
    },
    grayBg: '#F7FAFC',
    textDark: '#2D3748',
  },
  fonts: {
    heading: `'Segoe UI', sans-serif`,
    body: `'Segoe UI', sans-serif`,
  },
  styles: {
    global: {
      body: {
        bg: 'grayBg',
        color: 'textDark',
      },
    },
  },
});
*/


function App() {
  // Kullanıcının oturum durumunu yöneten state
  // Başlangıçta localStorage'da 'authToken' olup olmadığına bakarak belirliyoruz.
  const [isAuthenticated, setIsAuthenticated] = useState(
    !!localStorage.getItem('authToken')
  );

  const [transactions, setTransactions] = useState(() => {
    const storedTransactions = localStorage.getItem('transactions');
    return storedTransactions ? JSON.parse(storedTransactions) : [];
  });

  const [goalAmount, setGoalAmount] = useState(() => {
    const storedGoal = localStorage.getItem('goalAmount');
    return storedGoal ? parseFloat(storedGoal) : 0;
  });

  const [currentSavings, setCurrentSavings] = useState(() => {
    const storedSavings = localStorage.getItem('currentSavings');
    return storedSavings ? parseFloat(storedSavings) : 0;
  });

  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('goalAmount', goalAmount.toString());
  }, [goalAmount]);

  useEffect(() => {
    localStorage.setItem('currentSavings', currentSavings.toString());
  }, [currentSavings]);

  // Giriş yapma fonksiyonu
  const handleLogin = (token) => {
    localStorage.setItem('authToken', token); // Token'ı localStorage'a kaydet
    setIsAuthenticated(true); // Oturum durumunu güncelle
  };

  // Çıkış yapma fonksiyonu
  const handleLogout = () => {
    localStorage.removeItem('authToken'); // Token'ı localStorage'dan sil
    setIsAuthenticated(false); // Oturum durumunu güncelle
    // Diğer session verilerini de temizleyebilirsiniz (isteğe bağlı)
    // localStorage.removeItem('transactions');
    // localStorage.removeItem('goalAmount');
    // localStorage.removeItem('currentSavings');
    // Not: Yönlendirme Header bileşeninde yapılıyor.
  };

  return (
    <ChakraProvider theme={theme}>
      <Router>
        {/* Header'ı sadece oturum açmışsa göster */}
        {isAuthenticated && <Header isAuthenticated={isAuthenticated} onLogout={handleLogout} />}

        {/* Header'ın altında içerik için boşluk bırak */}
        <Box pt={isAuthenticated ? "64px" : "0"}>
          <Routes>
            {/* Giriş, Kayıt, Şifre Sıfırlama sayfaları Header olmadan görünür */}
            <Route path="/" element={<LoginPage onLogin={handleLogin} />} />
            <Route path="/signup" element={<SignupPage onLogin={handleLogin} />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Oturum açmış kullanıcılar için korunan rotalar */}
            <Route
              path="/dashboard"
              element={
                <PrivateRoute isAuthenticated={isAuthenticated}>
                  <DashboardPage
                    transactions={transactions}
                    setTransactions={setTransactions}
                    goalAmount={goalAmount}
                    setGoalAmount={setGoalAmount}
                    currentSavings={currentSavings}
                    setCurrentSavings={setCurrentSavings}
                  />
                </PrivateRoute>
              }
            />
            <Route
              path="/add-transaction"
              element={
                <PrivateRoute isAuthenticated={isAuthenticated}>
                  <AddTransactionPage transactions={transactions} setTransactions={setTransactions} />
                </PrivateRoute>
              }
            />
            <Route
              path="/transactions"
              element={
                <PrivateRoute isAuthenticated={isAuthenticated}>
                  <TransactionHistoryPage transactions={transactions} setTransactions={setTransactions} />
                </PrivateRoute>
              }
            />
            <Route path="/debts" element={<PrivateRoute isAuthenticated={isAuthenticated}><DebtTrackerPage /></PrivateRoute>} />
            <Route path="/installments" element={<PrivateRoute isAuthenticated={isAuthenticated}><InstallmentPage /></PrivateRoute>} />
            <Route
              path="/report"
              element={
                <PrivateRoute isAuthenticated={isAuthenticated}>
                  <ReportExportPage
                    transactions={transactions}
                    // Bu değerleri uygulamanızdaki gerçek state'lerden veya localStorage'dan almalısınız
                    creditCardBalance={0}
                    creditCardLimit={0}
                    monthlyExpenseLimit={0}
                    goalAmount={goalAmount}
                    currentSavings={currentSavings}
                  />
                </PrivateRoute>
              }
            />
            <Route path="/investment" element={<PrivateRoute isAuthenticated={isAuthenticated}><InvestmentCalculatorPage /></PrivateRoute>} />
          </Routes>
        </Box>
      </Router>
    </ChakraProvider>
  );
}

export default App;