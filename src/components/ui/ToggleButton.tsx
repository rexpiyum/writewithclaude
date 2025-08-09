import React from 'react';
import styled from 'styled-components';

type Props = {
  isOn: boolean;
  onToggle: () => void;
  iconOn: React.ReactNode;
  iconOff: React.ReactNode;
};

const ToggleWrapper = styled.button`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background-color: #f3f3f3;
  border: 1px solid #ccc;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease-in-out;

  &:hover {
    transform: scale(1.05);
    border-color: #aaa;
  }

  svg {
    width: 20px;
    height: 20px;
  }
`;

 const ToggleButton: React.FC<Props> = ({ isOn, onToggle, iconOn, iconOff }) => {
  return <ToggleWrapper onClick={onToggle}>{isOn ? iconOn : iconOff}</ToggleWrapper>;
};

export default ToggleButton;
