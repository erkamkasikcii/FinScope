// src/pages/TransactionHistoryPage.js
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Heading,
  Text,
  VStack,
  HStack,
  Button,
  IconButton,
  Divider,
  Flex,
  Spacer,
  Select,
  Input,
  useToast,
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  FormControl,
  FormLabel,
  Textarea,
  Stack // <-- BU SATIRI EKLEYİN
} from '@chakra-ui/react';
import { FaEdit, FaTrash } from 'react-icons/fa';
import PageWrapper from '../components/PageWrapper';
import FormInput from '../components/FormInput';

// transactions ve setTransactions prop'larını alıyoruz
function TransactionHistoryPage({ transactions, setTransactions }) {
  const navigate = useNavigate();
  const toast = useToast();

  // Filtreleme state'leri
  const [filterType, setFilterType] = useState('all'); // 'all', 'income', 'expense'
  const [filterCategory, setFilterCategory] = useState('all'); // 'all' veya belirli bir kategori
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');

  // Görüntülenecek filtrelenmiş işlemler
  const [filteredTransactions, setFilteredTransactions] = useState([]);

  // Silme işlemi için AlertDialog state'leri
  const { isOpen: isAlertDialogOpen, onOpen: onAlertDialogOpen, onClose: onAlertDialogClose } = useDisclosure();
  const cancelRef = useRef();
  const [transactionToDelete, setTransactionToDelete] = useState(null);

  // Düzenleme işlemi için Modal state'leri
  const { isOpen: isEditModalOpen, onOpen: onEditModalOpen, onClose: onEditModalClose } = useDisclosure();
  const [transactionToEdit, setTransactionToEdit] = useState(null);

  // Düzenleme formu için state'ler
  const [editType, setEditType] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editNote, setEditNote] = useState('');

  // Kategori seçenekleri (obje formatına dönüştürüldü)
  const incomeCategories = [
    { value: 'Maaş', label: 'Maaş' },
    { value: 'Serbest Çalışma', label: 'Serbest Çalışma' },
    { value: 'Yatırım Getirisi', label: 'Yatırım Getirisi' },
    { value: 'Hediye', label: 'Hediye' },
    { value: 'Diğer Gelirler', label: 'Diğer Gelirler' }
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
    { value: 'Diğer Giderler', label: 'Diğer Giderler' }
  ];

  // Filtreleme için tüm kategoriler (burası zaten doğru kullanılıyordu)
  const allCategories = [
    'Maaş', 'Serbest Çalışma', 'Yatırım Getirisi', 'Hediye', 'Diğer Gelirler',
    'Gıda', 'Ulaşım', 'Fatura', 'Eğlence', 'Sağlık', 'Kira', 'Eğitim', 'Giyim', 'Diğer Giderler'
  ];


  // İşlemleri filtreleme efekti
  useEffect(() => {
    let tempTransactions = [...transactions];

    if (filterType !== 'all') {
      tempTransactions = tempTransactions.filter(tx => tx.type === filterType);
    }

    if (filterCategory !== 'all') {
      tempTransactions = tempTransactions.filter(tx => tx.category === filterCategory);
    }

    if (filterStartDate) {
      tempTransactions = tempTransactions.filter(tx => new Date(tx.date) >= new Date(filterStartDate));
    }
    if (filterEndDate) {
      tempTransactions = tempTransactions.filter(tx => new Date(tx.date) <= new Date(filterEndDate));
    }

    tempTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));

    setFilteredTransactions(tempTransactions);
  }, [transactions, filterType, filterCategory, filterStartDate, filterEndDate]);

  // Filtreleri temizleme
  const clearFilters = () => {
    setFilterType('all');
    setFilterCategory('all');
    setFilterStartDate('');
    setFilterEndDate('');
    toast({
      title: 'Filtreler temizlendi.',
      status: 'info',
      duration: 2000,
      isClosable: true,
    });
  };

  // Silme işlemi onay kutusu açıldığında
  const handleDeleteClick = (id) => {
    setTransactionToDelete(id);
    onAlertDialogOpen();
  };

  // Silme işlemini onayla
  const confirmDelete = () => {
    setTransactions(prevTransactions =>
      prevTransactions.filter(tx => tx.id !== transactionToDelete)
    );
    toast({
      title: 'İşlem başarıyla silindi.',
      status: 'success',
      duration: 3000,
      isClosable: true,
    });
    onAlertDialogClose();
    setTransactionToDelete(null);
  };

  // Düzenleme modalını aç ve formu doldur
  const handleEditClick = (transaction) => {
    setTransactionToEdit(transaction);
    setEditType(transaction.type);
    setEditCategory(transaction.category);
    setEditAmount(transaction.amount.toString());
    setEditDate(transaction.date);
    setEditNote(transaction.note || '');
    onEditModalOpen();
  };

  // Düzenleme işlemini kaydet
  const handleEditSubmit = () => {
    if (!editCategory || !editAmount || !editDate) {
      toast({
        title: 'Lütfen tüm gerekli alanları doldurun.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    const parsedAmount = parseFloat(editAmount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      toast({
        title: 'Lütfen geçerli bir tutar girin.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    const updatedTransaction = {
      ...transactionToEdit,
      type: editType,
      category: editCategory,
      amount: parsedAmount,
      date: editDate,
      note: editNote,
    };

    setTransactions(prevTransactions =>
      prevTransactions.map(tx =>
        tx.id === updatedTransaction.id ? updatedTransaction : tx
      )
    );

    toast({
      title: 'İşlem başarıyla güncellendi.',
      status: 'success',
      duration: 3000,
      isClosable: true,
    });
    onEditModalClose();
    setTransactionToEdit(null);
  };


  return (
    <PageWrapper>
      <Box p={8}>
        <Heading size="lg" mb={6} color="brand.500">
          İşlem Geçmişi
        </Heading>

        {/* Filtreleme Bölümü */}
        <Box mb={8} p={4} borderWidth="1px" borderRadius="lg" shadow="sm">
          <Heading size="md" mb={4}>Filtrele</Heading>
          <Stack spacing={4} direction={{ base: 'column', md: 'row' }} wrap="wrap">
            <FormControl flex="1">
              <FormLabel htmlFor="filterType">Tür</FormLabel>
              <Select
                id="filterType"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="all">Tümü</option>
                <option value="income">Gelir</option>
                <option value="expense">Gider</option>
              </Select>
            </FormControl>

            <FormControl flex="1">
              <FormLabel htmlFor="filterCategory">Kategori</FormLabel>
              <Select
                id="filterCategory"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <option value="all">Tüm Kategoriler</option>
                {
                  (filterType === 'income' ? incomeCategories : (filterType === 'expense' ? expenseCategories : allCategories.map(cat => ({ value: cat, label: cat })))) // allCategories için de formatı eşleşen seçenekleri sağlayın
                  .map(cat => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))
                }
              </Select>
            </FormControl>

            <FormControl flex="1">
              <FormLabel htmlFor="filterStartDate">Başlangıç Tarihi</FormLabel>
              <Input
                id="filterStartDate"
                type="date"
                value={filterStartDate}
                onChange={(e) => setFilterStartDate(e.target.value)}
              />
            </FormControl>

            <FormControl flex="1">
              <FormLabel htmlFor="filterEndDate">Bitiş Tarihi</FormLabel>
              <Input
                id="filterEndDate"
                type="date"
                value={filterEndDate}
                onChange={(e) => setFilterEndDate(e.target.value)}
              />
            </FormControl>

            <Button colorScheme="red" onClick={clearFilters} alignSelf="flex-end">
              Filtreleri Temizle
            </Button>
          </Stack>
        </Box>

        {/* İşlem Listesi */}
        <VStack spacing={4} align="stretch">
          {filteredTransactions.length > 0 ? (
            filteredTransactions.map((tx) => (
              <Box
                key={tx.id}
                p={4}
                shadow="md"
                borderWidth="1px"
                borderRadius="lg"
                borderColor={tx.type === 'income' ? 'green.300' : 'red.300'}
                bg={tx.type === 'income' ? 'green.50' : 'red.50'}
              >
                <Flex align="center">
                  <Box>
                    <Text fontSize="lg" fontWeight="bold">
                      {tx.type === 'income' ? 'Gelir' : 'Gider'}: {tx.category}
                    </Text>
                    <Text fontSize="xl" fontWeight="extrabold" color={tx.type === 'income' ? 'green.600' : 'red.600'}>
                      ₺{tx.amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                    </Text>
                    <Text fontSize="sm" color="gray.600">
                      Tarih: {new Date(tx.date).toLocaleDateString('tr-TR')}
                    </Text>
                    {tx.note && <Text fontSize="sm" fontStyle="italic" color="gray.500">Not: {tx.note}</Text>}
                  </Box>
                  <Spacer />
                  <HStack spacing={2}>
                    <IconButton
                      icon={<FaEdit />}
                      aria-label="Düzenle"
                      colorScheme="blue"
                      size="sm"
                      onClick={() => handleEditClick(tx)}
                    />
                    <IconButton
                      icon={<FaTrash />}
                      aria-label="Sil"
                      colorScheme="red"
                      size="sm"
                      onClick={() => handleDeleteClick(tx.id)}
                    />
                  </HStack>
                </Flex>
              </Box>
            ))
          ) : (
            <Text fontSize="md" color="gray.500" textAlign="center" py={10}>
              Henüz bir işlem bulunmamaktadır.
            </Text>
          )}
        </VStack>

        {/* Silme Onayı AlertDialog */}
        <AlertDialog
          isOpen={isAlertDialogOpen}
          leastDestructiveRef={cancelRef}
          onClose={onAlertDialogClose}
        >
          <AlertDialogOverlay>
            <AlertDialogContent>
              <AlertDialogHeader fontSize="lg" fontWeight="bold">
                İşlemi Sil
              </AlertDialogHeader>

              <AlertDialogBody>
                Bu işlemi silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
              </AlertDialogBody>

              <AlertDialogFooter>
                <Button ref={cancelRef} onClick={onAlertDialogClose}>
                  İptal
                </Button>
                <Button colorScheme="red" onClick={confirmDelete} ml={3}>
                  Sil
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialogOverlay>
        </AlertDialog>

        {/* İşlem Düzenleme Modalı */}
        <Modal isOpen={isEditModalOpen} onClose={onEditModalClose}>
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>İşlemi Düzenle</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              {transactionToEdit && (
                <Stack spacing={4}>
                  <FormInput
                    id="editType"
                    label="İşlem Türü"
                    type="select"
                    value={editType}
                    onChange={(e) => setEditType(e.target.value)}
                    options={[{ value: 'income', label: 'Gelir' }, { value: 'expense', label: 'Gider' }]} // Güncellendi
                  />

                  <FormInput
                    id="editCategory"
                    label="Kategori"
                    type="select"
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    options={editType === 'income' ? incomeCategories : expenseCategories}
                  />

                  <FormInput
                    id="editAmount"
                    label="Tutar (₺)"
                    type="number"
                    value={editAmount}
                    onChange={(e) => setEditAmount(e.target.value)}
                  />

                  <FormInput
                    id="editDate"
                    label="Tarih"
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                  />

                  <FormInput
                    id="editNote"
                    label="Not (isteğe bağlı)"
                    type="textarea"
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                  />
                </Stack>
              )}
            </ModalBody>

            <ModalFooter>
              <Button variant="ghost" onClick={onEditModalClose}>İptal</Button>
              <Button colorScheme="blue" ml={3} onClick={handleEditSubmit}>Kaydet</Button>
            </ModalFooter>
          </ModalContent>
        </Modal>

      </Box>
    </PageWrapper>
  );
}

export default TransactionHistoryPage;