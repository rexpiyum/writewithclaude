import React from 'react';
import styled, { keyframes, css } from 'styled-components';
import { colorTheme } from './UI';

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

const Button = styled.button<{ size: number; $loading: boolean }>`
  position: relative;
  width: ${({ size }) => size}px;
  height: ${({ size }) => size}px;
  border-radius: 50%;
  border: none;
  background-color:${colorTheme.primary};
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  padding-left: 2px;
  transition: opacity 0.3s ease;

  svg {
    width: 40%;
    height: 40%;
    fill: #333;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &:hover:not(:disabled) {
   opacity: 0.8;
  }
`;

const Spinner = styled.div<{ size: number }>`
  position: absolute;
  top: 2.5;
  left: 2.5px;
  width: ${({ size }) => size - 10}px;
  height: ${({ size }) => size - 10}px;
  border-radius: 50%;
  border: 2px dotted ${colorTheme.white};
  animation: ${spin} 6s linear infinite;
  pointer-events: none;
  z-index:5;
`;


type CircularIconButtonProps = {
  icon: React.ReactNode;
  onClick?: () => void;
  size?: number; // optional, defaults to 40
  loading?: boolean;
  disabled?: boolean;
};

export const CircularIconButton: React.FC<CircularIconButtonProps> = ({
  icon,
  onClick,
  size = 40,
  loading = false,
  disabled = false,
}) => {
  return (
    <Button
      size={size}
      onClick={onClick}
      disabled={disabled || loading}
      $loading={loading}
    >
      {icon}
      {loading && <Spinner size={size} />}
    </Button>
  );
};
