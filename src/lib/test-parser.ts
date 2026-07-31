import { parseJSONToTree } from './parser.ts';

const testJSON = '{"a": 1, "b": [1, 2]}';
try {
    const tree = parseJSONToTree(testJSON);
    console.log('Test exitoso:', JSON.stringify(tree, null, 2));
} catch (e) {
    console.error('Test fallido:', e);
}
