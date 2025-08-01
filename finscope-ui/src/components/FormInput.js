// src/components/FormInput.js
import React from 'react';
import { FormControl, FormLabel, Input, Textarea, Select, useColorModeValue } from '@chakra-ui/react';

const FormInput = ({ id, label, type = 'text', value, onChange, placeholder, options, min, max }) => {
  // Tema renklerini alalım
  const inputBg = useColorModeValue('white', 'gray.900'); // Input arka planı
  const borderColor = useColorModeValue('gray.300', 'gray.600'); // Kenarlık rengi
  const textColor = useColorModeValue('gray.800', 'whiteAlpha.900'); // Metin rengi
  const placeholderColor = useColorModeValue('gray.500', 'gray.500'); // Placeholder rengi

  const commonProps = {
    value,
    onChange,
    placeholder,
    bg: inputBg,
    borderColor: borderColor,
    color: textColor,
    _placeholder: { color: placeholderColor },
    _focus: { borderColor: 'brand.500', boxShadow: '0 0 0 1px brand.500' },
  };

  if (type === 'textarea') {
    return (
      <FormControl id={id}>
        <FormLabel>{label}</FormLabel>
        <Textarea {...commonProps} />
      </FormControl>
    );
  }

  if (type === 'select') {
    return (
      <FormControl id={id}>
        <FormLabel>{label}</FormLabel>
        <Select {...commonProps}>
          {placeholder && <option key="placeholder-option" value="" disabled>{placeholder}</option>}
          {options && options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </FormControl>
    );
  }

  return (
    <FormControl id={id}>
      <FormLabel>{label}</FormLabel>
      <Input
        type={type === 'number' ? 'number' : type === 'date' ? 'date' : 'text'}
        min={min}
        max={max}
        {...commonProps}
      />
    </FormControl>
  );
};

export default FormInput;