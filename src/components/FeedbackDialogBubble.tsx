import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { FeedbackDialog } from '../types/slate';
import { colorTheme, H2, P } from './ui/UI';
import { Editable } from 'slate-react';
import EditableTextField from './ui/EditableTextField';
import ChatInput from './ui/ChatInput';
import { Editor, Node } from 'slate';
import { getFollowUpResponsesFromClaude } from '../claude/api';


export const Container = styled.div<{ $marginTop?: number }>`
  width: 20vw;
  background-color: #F0EEE6;
  border-radius: 10px;
  margin-top: ${({ $marginTop }) => ($marginTop !== undefined ? `${$marginTop - $marginTop * 0.3}px` : '30px')};
  margin-right: auto;
  margin-bottom: auto;
  margin-left: auto;
  padding: 20px;
 max-height:30vw;
 display: flex;
 flex-direction: column;
 justify-content:space-between
`;

const OptionContainer = styled.div`
margin: 10px 0;
`;

const FeedBackDialogContainer = styled.div`
    max-height:26vw;
    overflow: scroll;
`;

const ChatInputContainer = styled.div`
    max-height:5vw;
    padding-top: 1vw;
`;

const Option = styled.div`
border: 1px solid ${colorTheme.border};
border-radius: 10px;
padding: 2px 15px;
margin: 8px 0;
background-color: ${colorTheme.white};
transition: background-color 0.3s ease;

&:hover {
    cursor: pointer;
    background-color: ${colorTheme.secondary};
}

`;

type FeedbackDialogBubble = {
    feedbackDialog: FeedbackDialog;
    top?: number;
    onOptionSelected: (text: string) => void;
    onFollowupQuery: (userQuery: string) => void;
    isFollowupLoading: boolean;
};




const FeedbackDialogBubble: React.FC<FeedbackDialogBubble> = ({ feedbackDialog, top, onOptionSelected, onFollowupQuery, isFollowupLoading }) => {

    const lastItemRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (lastItemRef.current && !isFollowupLoading) {
            if (lastItemRef.current) {
                lastItemRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    }, [isFollowupLoading]);

    const handleOnSendClick = (value: string) => {
        onFollowupQuery(value);
    }

    return (
        <Container $marginTop={top}>
            <FeedBackDialogContainer>
                {feedbackDialog.dialogTurns.map((feedbackDialogTurn, index) => {
                    return <div key={index}
                        ref={index === feedbackDialog.dialogTurns.length - 1 ? lastItemRef : null}><H2>{feedbackDialogTurn.userPrompt || "[Original Text] "+feedbackDialogTurn.originalText}</H2>
                        <P>{feedbackDialogTurn.response}</P>
                        {feedbackDialogTurn.rewriteOptions && feedbackDialogTurn.rewriteOptions.length>0 && <OptionContainer><P>{'Here are some suggestions:'}</P>
                            {feedbackDialogTurn.rewriteOptions.map(option => <Option onClick={() => onOptionSelected(option)}><P>{option}</P></Option>)}
                        </OptionContainer>}</div>
                })}
            </FeedBackDialogContainer>
            <ChatInputContainer>
                <ChatInput onClick={handleOnSendClick} loading={isFollowupLoading}></ChatInput></ChatInputContainer>
        </Container>
    );
};

export default FeedbackDialogBubble


