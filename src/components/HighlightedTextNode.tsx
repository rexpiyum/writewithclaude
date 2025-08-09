import React, { useState } from 'react';
import styled from 'styled-components';
import FeedbackDialogBubble from './FeedbackDialogBubble';
import { FeedbackDialog } from '../types/slate';
import { colorTheme } from './ui/UI';

type HighlightWithBubbleProps = {
    children: React.ReactNode;
    selected?: boolean;
    onSelected: (e: React.MouseEvent<HTMLElement>) => void;

};

const Wrapper = styled.span<{ selected?: boolean }>`
  position: relative;
  padding: 2px 4px;
  border-radius: 4px;
  background-color: ${props => props.selected ? colorTheme.secondary : colorTheme.background};
  border: 1px solid ${colorTheme.border};
  transition: background-color 0.4s ease;

  &:hover {
    cursor: pointer;
    background-color: ${colorTheme.secondary};
  }
`;


const HighlightedText: React.FC<HighlightWithBubbleProps> = ({
    onSelected,
    selected,
    children,
}) => {

    return (
        <Wrapper onClick={onSelected} selected={selected}>
            {children}
        </Wrapper>
    );
};

export default HighlightedText
