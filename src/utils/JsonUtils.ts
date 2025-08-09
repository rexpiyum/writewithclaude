export function safeJsonParse<T = any>(input: string): T | null {
  try {
    return JSON.parse(input) as T;
  } catch (error) {
    console.error('Failed to parse JSON:', error, '\nInput was:', input);
    return null;
  }
}

export function extractJson(input: string): any {
    try {
        // Step 1: Remove markdown fences
        const withoutFences = input
            .replace(/^```json\s*/, '')  // remove starting ```json
            .replace(/```$/, '')         // remove ending ```
            .trim();

        // Step 2: Unescape common escaped characters
        let cleaned = withoutFences
            .replace(/\\n/g, '\n')      // unescape \n to newline
            .replace(/\\"/g, '"');      // unescape \"

        // Step 3: Escape problematic unescaped quotes inside strings
        cleaned = cleaned.replace(/: "([^"]*?)(?<!\\)"([^",:\]}])/g, (_match, a, b) => {
            return `: "${a.replace(/"/g, '\\"')}"${b}`;
        });

        return JSON.parse(cleaned);
    } catch (error) {
        console.error('Failed to extract valid JSON:', error);
        return null;
    }
}
