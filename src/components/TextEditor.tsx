
import React, { useCallback, useMemo, useState } from 'react'
import { createEditor, Descendant, Node, Transforms, Range, BaseEditor } from 'slate'
import { Slate, Editable, withReact, RenderElementProps, ReactEditor } from 'slate-react'
import { HistoryEditor, withHistory } from 'slate-history'
import { CustomElement, FeedbackDialogTurn, FeedbackDialog } from '../types/slate'
import { clearAllHighlights, findTextRange, getTextNode, replaceFirstTextInRange, searchTextNode } from '../utils/SlateUtils'
import HighlightedText from './HighlightedTextNode'
import { styled } from 'styled-components'
import FeedbackDialogBubble from './FeedbackDialogBubble'
import { ReactComponent as ArrowIcon } from './ui/assets/arrow.svg';
import getInitalResponsesFromClaude, { getFollowUpResponsesFromClaude } from '../claude/api'
import { RectangularIconButton } from './ui/RectangularIconButton'
import { colorTheme } from './ui/UI'
import { safeJsonParse } from '../utils/JsonUtils'


const initialValue: CustomElement[] = [
    {
        type: 'paragraph',
        children: [{ text: "" }],
    },
]

const claudeEnableThreshold = 500; // Minimum characters to enable Claude. Arbitrary choice, should be rethought.

const Container = styled.div`
width:100vw;
max-width: 1200px;
margin:auto;
display:flex;
flex-direction: row;
`;

const ButtonContainer = styled.div`
margin-top: 30px;
    width:40vw;
    justify-content: space-between;
    display: flex;
    align-items: center;
    gap: 10px;
`;

const ToggleButton = styled.button`
    width: 130px;
    height: 50px;
    border-radius: 8px;
    background-color: ${colorTheme.background};
    border: 1px solid ${colorTheme.border};
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s ease-in-out;  
    font-weight: 400;
    
    &:hover {
        transform: scale(1.05);
        border-color: ${colorTheme.secondary};
    }
    `;

const LeftMarginContainer = styled.div`
    width:20vw;
`;

const RightMarginContainer = styled.div`
    margin-left: 20px;
    width:25vw;
`;

const CenterContainer = styled.div`
    width:40vw;
`;


const TextEditor = () => {
    const withInlineHighlight = (editor: BaseEditor & ReactEditor & HistoryEditor) => {
        const { isInline } = editor;
        editor.isInline = (element) =>
            element.type === 'highlight' ? true : isInline(element);
        return editor;
    };

    const editor = useMemo(() => withInlineHighlight(withHistory(withReact(createEditor()))), [])

    const [currentBubbleIndex, setCurrentBubbleIndex] = useState(-1);
    const [bubbleY, setBubbleY] = useState(100);
    const [feedbackDialogs, setFeedbackDialogs] = useState<FeedbackDialog[]>([]);
    const [highlightNodes, setHighlightNodes] = useState<Element[]>()
    const [loading, setLoading] = React.useState(false);
    const [isFollowUpLoading, setIsFollowUpLoading] = React.useState(false);
    const [showHighlights, setShowHighlights] = useState(false);
    const [isClaudeEnabled, setIsClaudeEnabled] = useState(false);


    const handleClaudeButtonClick = () => {
        setLoading(true)
        // console.log(editor.children)
        // // let suggestions: Suggestion[] = JSON.parse(feedbackData);
        // // suggestions.map((suggestion: Suggestion, index: number) => {
        // //     console.log(suggestion)
        // //     suggestion.range = findTextRange(editor, suggestion.original_text);
        // //     addMetaData(findTextRange(editor, suggestion.original_text), suggestion, index)
        // //     console.log(editor.children)
        // //     if (suggestion.range) {
        // //         console.log(getTextNode(editor, suggestion.range))
        // //         suggestion.textNode = getTextNode(editor, suggestion.range)
        // //     }
        // // })
        // // setSuggestions(suggestions)

        getInitalResponsesFromClaude(Node.string(editor), feedbackDialogs).then(response => {
            if (response.content[0].type == "text") {
                console.log(response.content[0].text)
                let initialFeedbackDialogTurns: FeedbackDialogTurn[] | null = safeJsonParse(response.content[0].text);
                if (initialFeedbackDialogTurns === null) {
                    alert("Claude returned an invalid JSON. Please try again.");
                    return
                }
                clearAllHighlights(editor);
                let tmpFeedbackDialogs: FeedbackDialog[] = [];
                initialFeedbackDialogTurns.map((dialogTurn: FeedbackDialogTurn, index: number) => {
                    const origianlRange = findTextRange(editor, dialogTurn.originalText);
                    let newDialog: FeedbackDialog = {
                        originalText: dialogTurn.originalText,
                        dialogTurns: [dialogTurn],
                    }
                    if (origianlRange) {
                        newDialog.slateMetadata = {
                            originalRange: origianlRange,
                            path: origianlRange.anchor.path
                        }
                    }
                    tmpFeedbackDialogs.push(newDialog);
                    createHighlightNodes(origianlRange, newDialog, index)
                });
                setFeedbackDialogs(tmpFeedbackDialogs)
                setLoading(false)
                setShowHighlights(true);
                setCurrentBubbleIndex(-1);
            }
        }).catch(error => {
            console.error("Error calling Claude:", error);
            setLoading(false);
        })
    }

    const handleClickOnWhiteSpace = () => {
        if (currentBubbleIndex > -1) {
            setCurrentBubbleIndex(-1);
            setBubbleY(100);
        }
    }

    const toggleHighlights = () => {
        setShowHighlights(!showHighlights);
        setCurrentBubbleIndex(-1);
    }

    const handleFollowupQuery = (userQuery: string) => {
        setIsFollowUpLoading(true)
        getFollowUpResponsesFromClaude(Node.string(editor), userQuery, feedbackDialogs[currentBubbleIndex]).then(response => {
            if (response.content[0].type == "text") {
                console.log(response.content[0].text)
                let followUpDialogTurn: FeedbackDialogTurn | null = safeJsonParse(response.content[0].text);
                if (followUpDialogTurn) {
                    let tmpFeedbackDialogs = [...feedbackDialogs];
                    let currentDialog = tmpFeedbackDialogs[currentBubbleIndex];
                    currentDialog.dialogTurns.push(followUpDialogTurn);
                    setFeedbackDialogs(tmpFeedbackDialogs);
                    setIsFollowUpLoading(false)
                } else {
                    alert("Claude returned an invalid JSON. Please try again.");
                    setIsFollowUpLoading(false)
                }
            }
        })
    }


    const createHighlightNodes = (range: Range | null, dialog: FeedbackDialog, index: number) => {
        if (!range) return;
        Transforms.wrapNodes(
            editor,
            {
                type: 'highlight',
                data: dialog,
                index: index,
                children: []
            },
            {
                at: range,
                split: true
            }
        );
    }

    const renderElement = (props: RenderElementProps) => {
        const { element, attributes, children } = props;
        if (showHighlights && element.type === 'highlight') {
            return (
                <HighlightedText selected={element.index == currentBubbleIndex} onSelected={(e: React.MouseEvent<HTMLElement>) => {
                    console.log(e.pageY)
                    setBubbleY(e.pageY)
                    currentBubbleIndex == element.index ? setCurrentBubbleIndex(-1) : setCurrentBubbleIndex(element.index)
                }}{...attributes}>{children}
                </HighlightedText>
            );
        }
        return <span {...attributes}>{children}</span>;
    };

    const replaceText = (text: string) => {
        if (!feedbackDialogs) return
        let range = findTextRange(editor, feedbackDialogs[currentBubbleIndex].currentText || feedbackDialogs[currentBubbleIndex].originalText)
        console.log(range)
        if (range) {
            Transforms.delete(editor, { at: range })
            Transforms.insertText(editor, text, { at: range.anchor })
        }

        setFeedbackDialogs((prev) => {
            return prev.map((item, index) =>
                index === currentBubbleIndex
                    ? { ...item, currentText: text } // Update currentText for the selected item
                    : item
            );
        });

    }

    const handleContentChange = (value: Descendant[]) => {
        if (Node.string(editor).length > claudeEnableThreshold) {
            setIsClaudeEnabled(true);
        } else {
            setIsClaudeEnabled(false);
        }
    }

    return <Container>
        <LeftMarginContainer>
        </LeftMarginContainer>

        <CenterContainer>
            <ButtonContainer>
                <RectangularIconButton
                    label="Run It by Claude"
                    icon={<ArrowIcon />}
                    onClick={handleClaudeButtonClick}
                    loading={loading}
                    disabled={!isClaudeEnabled}
                    tooltip={isClaudeEnabled ? "Click to get suggestions from Claude" : "Type at least 500 characters to enable suggestions from Claude"}
                />
                {feedbackDialogs.length > 0 && <ToggleButton onClick={toggleHighlights} style={{ marginTop: '20px' }}>
                    {showHighlights ? 'Hide Highlights' : 'Show Highlights'}
                </ToggleButton>}

            </ButtonContainer>

            <Slate editor={editor} initialValue={initialValue} onChange={handleContentChange}>

                <Editable
                    renderElement={renderElement}
                    placeholder='Start writing here! Let your thoughts flow freely... 
                    You can run it by Claude after you wrote your first few sentences.'
                    style={{
                        fontFamily: 'Georgia, serif',
                        fontSize: '18px',
                        lineHeight: '1.8',
                        outline: 'none',
                        cursor: 'text',
                        width: '40vw',
                        margin: 'auto',
                        marginTop: '5vw'
                    }}
                    suppressContentEditableWarning={true}></Editable>
            </Slate>
        </CenterContainer>

        <RightMarginContainer>
            {currentBubbleIndex > -1 && feedbackDialogs && <FeedbackDialogBubble top={bubbleY} feedbackDialog={feedbackDialogs[currentBubbleIndex]} onOptionSelected={(text: string) => { replaceText(text) }} onFollowupQuery={handleFollowupQuery} isFollowupLoading={isFollowUpLoading}></FeedbackDialogBubble>}
        </RightMarginContainer>

    </Container>

}

export default TextEditor