import { Editor, Range, Node, Transforms, Text, Element as SlateElement, } from 'slate';

export function findTextRange(editor: Editor, searchText: string): Range | null {
    for (const [node, path] of Node.texts(editor)) {
        const index = node.text.indexOf(searchText);
        if (index !== -1) {
            return {
                anchor: { path, offset: index },
                focus: { path, offset: index + searchText.length }
            };
        }
    }
    return null;
}

export function searchTextNode(editor: Editor, searchText: string) {
    for (const [node, path] of Node.texts(editor)) {
        const index = node.text.indexOf(searchText);
        if (index !== -1) {
            return {
                anchor: { path, offset: index },
                focus: { path, offset: index + searchText.length }
            };
        }
    }

}

export function getTextNode(editor: Editor, range: Range) {
    const [node, path] = Editor.node(editor, range.anchor);

    if (Text.isText(node)) {
        console.log("Text node at anchor:", node.text);
        return node
    }

}

export function clearAllHighlights(editor: Editor) {
  const nodes = Editor.nodes(editor, {
    at: [],
    match: (n) =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      n.type === 'highlight',
  });

  for (const [node, path] of Array.from(nodes)) {
    // Extract plain text from the highlight node
    const text = Node.string(node);

    // Replace the highlight node with a plain paragraph containing its text
    Transforms.removeNodes(editor, { at: path });
    Transforms.insertNodes(
      editor,
      {
        type: 'paragraph',
        children: [{ text }],
      },
      { at: path }
    );
  }
}


export function replaceFirstTextInRange(editor: Editor, range: Range, newText: string) {
    // Get the node at the anchor of the range
    const nodeEntry = Editor.node(editor, range.anchor);

    const [node, path] = nodeEntry;

    // Get the parent element (e.g., the highlight wrapper)
    const parentPath = path.slice(0, -1);

    const parentNode = Node.get(editor, parentPath);

    if (!('children' in parentNode) || parentNode.children.length === 0) return;

    // Replace only the first text node in children
    const firstChildPath = parentPath.concat(0);
    const firstChild = Node.get(editor, firstChildPath);

    if (Text.isText(firstChild)) {
        Transforms.insertText(editor, newText, {
            at: firstChildPath,
        });

        // Remove the old text after inserted text, if needed
        const oldLength = firstChild.text.length;
        if (newText.length < oldLength) {
            Transforms.delete(editor, {
                at: {
                    anchor: { path: firstChildPath, offset: newText.length },
                    focus: { path: firstChildPath, offset: oldLength },
                },
            });
        }
    }
}



