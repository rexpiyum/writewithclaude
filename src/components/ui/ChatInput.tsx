import React, { useState } from 'react';
import { CircularIconButton } from './CircularIconButton';
import { ReactComponent as SendIcon } from '../ui/assets/arrow.svg'; // Replace with your icon
import styled from 'styled-components';
import EditableTextField from './EditableTextField';
import { on } from 'events';

type ChatInputProps = {
  onClick: (value:string) => void;
  loading?: boolean;
};

const Wrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;



const ChatInput: React.FC<ChatInputProps> = ({ onClick, loading = false }) => {
  const [value, setValue] = useState('');

 const handleOnClick = () => {
    if (value.trim()) {
      onClick(value);
      setValue(''); // Clear input after sending
    }
  };

  return (
    <Wrapper>
      <EditableTextField
        value={value}
        onChange={setValue}
        placeholder="Chat with Claude... "
        disabled={loading}
      />
      <CircularIconButton
        icon={<SendIcon />}
        onClick={handleOnClick}
        loading={loading}
        disabled={!value.trim()}
      />
    </Wrapper>
  );
};



export default ChatInput;