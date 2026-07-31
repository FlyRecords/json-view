export type NodeType = 'object' | 'array' | 'value';

export type DataNode = {
  id: string;
  type: NodeType;
  key?: string;
  value?: any;
  children?: DataNode[];
  depth: number;
};

export function parseJSONToTree(jsonString: string): DataNode {
  let parsed: any;
  try {
    parsed = JSON.parse(jsonString);
  } catch (e: any) {
    throw new Error(translateError(e.message));
  }
  return transform(parsed, 0, 'root');
}

function transform(data: any, depth: number, key?: string): DataNode {
  const id = crypto.randomUUID();
  
  if (Array.isArray(data)) {
    return {
      id,
      type: 'array',
      key,
      depth,
      children: data.map((item, index) => transform(item, depth + 1, index.toString()))
    };
  } else if (typeof data === 'object' && data !== null) {
    return {
      id,
      type: 'object',
      key,
      depth,
      children: Object.entries(data).map(([k, v]) => transform(v, depth + 1, k))
    };
  } else {
    return {
      id,
      type: 'value',
      key,
      value: data,
      depth
    };
  }
}

function translateError(message: string): string {
  // Simple translation of JSON errors to human-readable
  if (message.includes('Unexpected token')) {
    return 'Parece que falta algo o hay un carácter inesperado en el JSON.';
  }
  if (message.includes('Unexpected end of JSON input')) {
    return 'El JSON parece estar incompleto, asegúrate de cerrar todas las llaves y corchetes.';
  }
  return 'Error de sintaxis en el JSON: ' + message;
}
