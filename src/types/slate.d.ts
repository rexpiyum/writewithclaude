// types/slate.d.ts
import { BaseEditor, BaseElement, BaseRange, BaseText, Path } from 'slate';
import { ReactEditor } from 'slate-react';


type FeedbackDialog = {
  originalText:string,
  currentText?:string,
  dialogTurns: FeedbackDialogTurn[];
  slateMetadata?: {
    originalRange: BaseRange;
    path:Path;
  }
}

type FeedbackDialogTurn = {
  originalText:string,
  response:string,
  rewriteOptions?:string[],
  userPrompt?:string
}

type HighlightElement = {
  type: 'highlight';
  data: FeedbackDialog;
  children: CustomText[];
  index:number,

};

type ParagraphElement = {
  type: 'paragraph';
  children: CustomText[];
};

type CustomElement = HighlightElement | ParagraphElement;
type CustomText = BaseText & {
  bold?: boolean;
  highlight?: boolean;
};

declare module 'slate' {
  interface CustomTypes {
    Editor: BaseEditor & ReactEditor;
    Element: CustomElement;
    Text: CustomText;
  }
}
