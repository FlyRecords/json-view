import type { DataNode } from './parser';

export function renderTree(node: DataNode): HTMLElement {
    // Crear el contenedor según el tipo semántico
    const container = document.createElement('div');
    container.classList.add('semantic-component', `type-${node.type}`);
    
    // Aplicar estilos Brutalist básicos
    container.classList.add('brutalist-border');

    if (node.type === 'object') {
        container.classList.add('card');
        // Título de la tarjeta (si tiene clave)
        if (node.key) {
            const title = document.createElement('h4');
            title.textContent = node.key.toUpperCase();
            title.classList.add('card-title');
            container.appendChild(title);
        }
    } else if (node.type === 'array') {
        container.classList.add('list-grid');
    } else if (node.type === 'value') {
        container.classList.add('data-field');
        // Renderizado de campo clave-valor
        const keySpan = document.createElement('span');
        keySpan.textContent = node.key ? `${node.key}: ` : '';
        keySpan.classList.add('key');
        
        const valueSpan = document.createElement('span');
        valueSpan.textContent = String(node.value);
        valueSpan.classList.add('value', `type-${typeof node.value}`);
        
        container.appendChild(keySpan);
        container.appendChild(valueSpan);
    }

    // Renderizar hijos si existen
    if (node.children && node.children.length > 0) {
        const childrenContainer = document.createElement('div');
        childrenContainer.classList.add('children-container');
        node.children.forEach(child => {
            childrenContainer.appendChild(renderTree(child));
        });
        container.appendChild(childrenContainer);
    }

    return container;
}
