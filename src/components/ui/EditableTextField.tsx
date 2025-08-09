import React from 'react';
import styled from 'styled-components';

type EditableTextFieldProps = {
  value: string;
  onChange: (newValue: string) => void;
  placeholder?: string;
  disabled?: boolean;
};

const Input = styled.textarea`
  font-family: 'Roboto', sans-serif;
  font-size: 14px;
  padding: 6px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  width: 80%;
  min-height: 40px;
  background-color: white;
  resize: vertical;

  &:focus {
    outline: none;
  }

  &:disabled {
    background-color: #f4f4f4;
    color: #888;
  }
`;

const EditableTextField: React.FC<EditableTextFieldProps> = ({
  value,
  onChange,
  placeholder,
  disabled = false,
}) => {
  return (
    <Input
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
    />
  );
};

export default EditableTextField
