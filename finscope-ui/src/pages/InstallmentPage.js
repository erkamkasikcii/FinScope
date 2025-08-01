// src/pages/InstallmentPage.js
import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Heading,
  VStack,
  Text,
  useToast,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Button,
  Flex,
  IconButton,
  HStack,
  useDisclosure,
  Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalFooter, ModalCloseButton,
  AlertDialog, AlertDialogOverlay, AlertDialogContent, AlertDialogHeader, AlertDialogBody, AlertDialogFooter,
  Grid, GridItem // Grid bileşenleri yan yana düzen için eklendi
} from '@chakra-ui/react';
import { FaEdit, FaTrash } from 'react-icons/fa';
import PageWrapper from '../components/PageWrapper';
import PrimaryButton from '../components/PrimaryButton';
import FormInput from '../components/FormInput'; // Bu bileşenin kodu doğruysa hata vermeyecektir

function InstallmentPage() {
  const [installments, setInstallments] = useState(() => {
    const storedInstallments = localStorage.getItem('installments');
    return storedInstallments ? JSON.parse(storedInstallments) : [];
  });

  const [itemName, setItemName] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [numInstallments, setNumInstallments] = useState('');
  const [startDate, setStartDate] = useState('');
  const [expenseType, setExpenseType] = useState('installment'); // 'installment' veya 'recurring'

  const toast = useToast();

  const { isOpen: isAlertDialogOpen, onOpen: onAlertDialogOpen, onClose: onAlertDialogClose } = useDisclosure();
  const cancelRef = useRef();
  const [installmentToDelete, setInstallmentToDelete] = useState(null);

  const { isOpen: isEditModalOpen, onOpen: onEditModalOpen, onClose: onEditModalClose } = useDisclosure();
  const [installmentToEdit, setInstallmentToEdit] = useState(null);

  const [editItemName, setEditItemName] = useState('');
  const [editTotalAmount, setEditTotalAmount] = useState('');
  const [editNumInstallments, setEditNumInstallments] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editExpenseType, setEditExpenseType] = useState('');


  useEffect(() => {
    localStorage.setItem('installments', JSON.stringify(installments));
  }, [installments]);

  const handleAddInstallment = (e) => {
    e.preventDefault();

    if (!itemName || !totalAmount || !numInstallments || !startDate || !expenseType) {
      toast({
        title: 'Tüm alanları doldurun.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    const parsedTotalAmount = parseFloat(totalAmount);
    const parsedNumInstallments = parseInt(numInstallments, 10);

    if (isNaN(parsedTotalAmount) || parsedTotalAmount <= 0) {
        toast({
            title: 'Geçerli bir toplam tutar girin.',
            status: 'warning',
            duration: 3000,
            isClosable: true,
        });
        return;
    }

    if (isNaN(parsedNumInstallments) || parsedNumInstallments <= 0) {
        toast({
            title: 'Geçerli bir taksit/tekrar sayısı girin.',
            status: 'warning',
            duration: 3000,
            isClosable: true,
        });
        return;
    }


    const amountPerInstallment = parsedTotalAmount / parsedNumInstallments;
    const newInstallment = {
      id: Date.now(),
      itemName,
      totalAmount: parsedTotalAmount,
      numInstallments: parsedNumInstallments,
      amountPerInstallment: parseFloat(amountPerInstallment.toFixed(2)),
      startDate,
      paidInstallments: 0,
      type: expenseType, // Yeni eklenen tür bilgisi
    };

    setInstallments(prev => [...prev, newInstallment]);

    toast({
      title: 'Harcama başarıyla eklendi.',
      status: 'success',
      duration: 3000,
      isClosable: true,
    });

    setItemName('');
    setTotalAmount('');
    setNumInstallments('');
    setStartDate('');
    setExpenseType('installment'); // Formu resetlerken varsayılan değere döner
  };

  const handleMarkAsPaid = (id) => {
    setInstallments(prev =>
      prev.map(inst =>
        inst.id === id && inst.paidInstallments < inst.numInstallments
          ? { ...inst, paidInstallments: inst.paidInstallments + 1 }
          : inst
      )
    );
    toast({
      title: 'Ödeme ödendi olarak işaretlendi.',
      status: 'info',
      duration: 2000,
      isClosable: true,
    });
  };

  const handleDeleteClick = (id) => {
    setInstallmentToDelete(id);
    onAlertDialogOpen();
  };

  const confirmDeleteInstallment = () => {
    setInstallments(prev => prev.filter(inst => inst.id !== installmentToDelete));
    toast({
      title: 'Harcama başarıyla silindi.',
      status: 'error',
      duration: 2000,
      isClosable: true,
    });
    onAlertDialogClose();
    setInstallmentToDelete(null);
  };

  const handleEditClick = (installment) => {
    setInstallmentToEdit(installment);
    setEditItemName(installment.itemName);
    setEditTotalAmount(installment.totalAmount.toString());
    setEditNumInstallments(installment.numInstallments.toString());
    setEditStartDate(installment.startDate);
    setEditExpenseType(installment.type); // Düzenleme modunda türü set et
    onEditModalOpen();
  };

  const handleEditSubmit = () => {
    if (!editItemName || !editTotalAmount || !editNumInstallments || !editStartDate || !editExpenseType) {
      toast({
        title: 'Lütfen tüm gerekli alanları doldurun.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    const parsedEditTotalAmount = parseFloat(editTotalAmount);
    const parsedEditNumInstallments = parseInt(editNumInstallments, 10);

    if (isNaN(parsedEditTotalAmount) || parsedEditTotalAmount <= 0) {
        toast({
            title: 'Geçerli bir toplam tutar girin.',
            status: 'warning',
            duration: 3000,
            isClosable: true,
        });
        return;
    }

    if (parsedEditNumInstallments < installmentToEdit.paidInstallments) {
        toast({
            title: 'Toplam taksit/tekrar sayısı, ödenen taksit sayısından az olamaz.',
            status: 'warning',
            duration: 5000,
            isClosable: true,
        });
        return;
    }

    if (isNaN(parsedEditNumInstallments) || parsedEditNumInstallments <= 0) {
        toast({
            title: 'Geçerli bir taksit/tekrar sayısı girin.',
            status: 'warning',
            duration: 3000,
            isClosable: true,
        });
        return;
    }

    const editedAmountPerInstallment = parsedEditTotalAmount / parsedEditNumInstallments;
    const updatedInstallment = {
      ...installmentToEdit,
      itemName: editItemName,
      totalAmount: parsedEditTotalAmount,
      numInstallments: parsedEditNumInstallments,
      amountPerInstallment: parseFloat(editedAmountPerInstallment.toFixed(2)),
      startDate: editStartDate,
      type: editExpenseType, // Türü de güncelle
    };

    setInstallments(prev =>
      prev.map(inst =>
        inst.id === updatedInstallment.id ? updatedInstallment : inst
      )
    );

    toast({
      title: 'Harcama başarıyla güncellendi.',
      status: 'success',
      duration: 3000,
      isClosable: true,
    });
    onEditModalClose();
    setInstallmentToEdit(null);
  };

  const getRemainingInstallments = (installment) => {
    return installment.numInstallments - installment.paidInstallments;
  };

  const getNextPaymentDate = (installment) => {
    const start = new Date(installment.startDate);
    const nextPaymentMonth = start.getMonth() + installment.paidInstallments;
    const nextPaymentYear = start.getFullYear() + Math.floor(nextPaymentMonth / 12);
    const finalNextPaymentMonth = nextPaymentMonth % 12;

    const nextPaymentDate = new Date(nextPaymentYear, finalNextPaymentMonth, start.getDate());

    // Ayın son gününe denk gelirse veya şubat gibi kısa aylarda düzeltme
    if (start.getDate() !== nextPaymentDate.getDate()) {
      nextPaymentDate.setDate(0); // Ayın son gününe git
      nextPaymentDate.setDate(start.getDate()); // Başlangıç ayının gününe ayarla, taşarsa yine son güne ayarlanır
      if(nextPaymentDate.getMonth() !== finalNextPaymentMonth) { // Hala yanlış aydayız, ayın son gününe ayarla
          nextPaymentDate.setDate(0);
      }
    }

    return nextPaymentDate.toLocaleDateString('tr-TR');
  };

  const renderInstallmentCard = (item) => (
    <Box key={item.id} p={6} borderWidth="1px" borderRadius="lg" shadow="md" bg="white">
      <Flex justify="space-between" align="center" mb={2}>
        <Text fontSize="xl" fontWeight="bold">{item.itemName}</Text>
        <HStack spacing={2}>
          <IconButton
            icon={<FaEdit />}
            aria-label="Düzenle"
            colorScheme="blue"
            size="sm"
            onClick={() => handleEditClick(item)}
          />
          <IconButton
            icon={<FaTrash />}
            aria-label="Sil"
            colorScheme="red"
            size="sm"
            onClick={() => handleDeleteClick(item.id)}
          />
        </HStack>
      </Flex>

      <Stat mb={2}>
        <StatLabel>Toplam Tutar</StatLabel>
        <StatNumber>₺{item.totalAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</StatNumber>
      </Stat>
      <Stat mb={2}>
        <StatLabel>{item.type === 'installment' ? 'Taksit Başına' : 'Tekrar Başına'}</StatLabel>
        <StatNumber>₺{item.amountPerInstallment.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</StatNumber>
      </Stat>
      <Stat mb={2}>
        <StatLabel>Ödenen / Toplam Taksit/Tekrar</StatLabel>
        <StatNumber>{item.paidInstallments} / {item.numInstallments}</StatNumber>
      </Stat>
      {getRemainingInstallments(item) > 0 && (
        <Stat mb={4}> {/* StatHelpText'i Stat içine aldık */}
          <StatHelpText>
            Kalan: {getRemainingInstallments(item)} {item.type === 'installment' ? 'taksit' : 'tekrar'} - Bir Sonraki Ödeme: {getNextPaymentDate(item)}
          </StatHelpText>
        </Stat>
      )}

      {item.paidInstallments < item.numInstallments ? (
        <PrimaryButton
          onClick={() => handleMarkAsPaid(item.id)}
          mt={4}
          width="100%"
        >
          Ödendi Olarak İşaretle
        </PrimaryButton>
      ) : (
        <Button colorScheme="green" variant="outline" mt={4} width="100%" isDisabled>
          Tümü Ödendi / Tamamlandı
        </Button>
      )}
    </Box>
  );

  const installmentExpenses = installments.filter(item => item.type === 'installment');
  const recurringExpenses = installments.filter(item => item.type === 'recurring');

  return (
    <PageWrapper>
      <Box p={8}>
        <Heading as="h2" size="xl" mb={6} textAlign="center" color="brand.500">
          Taksit Planı ve Tekrarlayan Harcamalar
        </Heading>

        <Box mb={8} p={6} borderWidth="1px" borderRadius="lg" shadow="md">
          <Heading as="h3" size="lg" mb={4}>Yeni Harcama Ekle</Heading>
          <form onSubmit={handleAddInstallment}>
            <VStack spacing={4}>
              <FormInput
                id="itemName"
                label="Ürün/Hizmet/Harcama Adı"
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="Örn: Yeni Buzdolabı, Kira, Aidat"
              />
              <FormInput
                id="totalAmount"
                label="Toplam Tutar (₺)"
                type="number"
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                placeholder="Örn: 12000 (Taksit), 1500 (Kira)"
                min="0.01"
              />
              <FormInput
                id="numInstallments"
                label="Taksit Sayısı / Tekrar Sayısı"
                type="number"
                value={numInstallments}
                onChange={(e) => setNumInstallments(e.target.value)}
                placeholder="Örn: 6 (Taksit), 12 (1 yıllık kira)"
                min="1"
              />
              <FormInput
                id="startDate"
                label="Başlangıç Tarihi"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <FormInput
                id="expenseType"
                label="Harcama Türü"
                type="select"
                value={expenseType}
                onChange={(e) => setExpenseType(e.target.value)}
                options={[
                    { value: 'installment', label: 'Taksitli Harcama' },
                    { value: 'recurring', label: 'Tekrarlayan Harcama' }
                ]}
                placeholder="Seçiniz"
              />
              <PrimaryButton type="submit">Harcamayı Ekle</PrimaryButton>
            </VStack>
          </form>
        </Box>

        <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap={8}>
          <GridItem>
            <Heading as="h3" size="lg" mb={4}>Mevcut Taksitli Harcamalarınız</Heading>
            {installmentExpenses.length === 0 ? (
              <Text fontSize="lg" color="gray.500">Henüz taksitli harcamanız bulunmamaktadır.</Text>
            ) : (
              <VStack spacing={6} align="stretch">
                {installmentExpenses.map(renderInstallmentCard)}
              </VStack>
            )}
          </GridItem>

          <GridItem>
            <Heading as="h3" size="lg" mb={4}>Mevcut Tekrarlayan Harcamalarınız</Heading>
            {recurringExpenses.length === 0 ? (
              <Text fontSize="lg" color="gray.500">Henüz tekrarlayan harcamanız bulunmamaktadır.</Text>
            ) : (
              <VStack spacing={6} align="stretch">
                {recurringExpenses.map(renderInstallmentCard)}
              </VStack>
            )}
          </GridItem>
        </Grid>

        <AlertDialog
          isOpen={isAlertDialogOpen}
          leastDestructiveRef={cancelRef}
          onClose={onAlertDialogClose}
        >
          <AlertDialogOverlay>
            <AlertDialogContent>
              <AlertDialogHeader fontSize="lg" fontWeight="bold">
                Harcamayı Sil
              </AlertDialogHeader>

              <AlertDialogBody>
                Bu harcamayı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
              </AlertDialogBody>

              <AlertDialogFooter>
                <Button ref={cancelRef} onClick={onAlertDialogClose}>
                  İptal
                </Button>
                <Button colorScheme="red" onClick={confirmDeleteInstallment} ml={3}>
                  Sil
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialogOverlay>
        </AlertDialog>

        <Modal isOpen={isEditModalOpen} onClose={onEditModalClose}>
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>Harcamayı Düzenle</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              {installmentToEdit && (
                <VStack spacing={4}>
                  <FormInput
                    id="editItemName"
                    label="Ürün/Hizmet/Harcama Adı"
                    type="text"
                    value={editItemName}
                    onChange={(e) => setEditItemName(e.target.value)}
                  />
                  <FormInput
                    id="editTotalAmount"
                    label="Toplam Tutar (₺)"
                    type="number"
                    value={editTotalAmount}
                    onChange={(e) => setEditTotalAmount(e.target.value)}
                    min="0.01"
                  />
                  <FormInput
                    id="editNumInstallments"
                    label="Taksit Sayısı / Tekrar Sayısı"
                    type="number"
                    value={editNumInstallments}
                    onChange={(e) => setEditNumInstallments(e.target.value)}
                    min="1"
                  />
                  <FormInput
                    id="editStartDate"
                    label="Başlangıç Tarihi"
                    type="date"
                    value={editStartDate}
                    onChange={(e) => setEditStartDate(e.target.value)}
                  />
                   <FormInput
                    id="editExpenseType"
                    label="Harcama Türü"
                    type="select"
                    value={editExpenseType}
                    onChange={(e) => setEditExpenseType(e.target.value)}
                    options={[
                        { value: 'installment', label: 'Taksitli Harcama' },
                        { value: 'recurring', label: 'Tekrarlayan Harcama' }
                    ]}
                  />
                </VStack>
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

export default InstallmentPage;