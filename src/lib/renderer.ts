import type { DataNode } from './parser';

export function renderTree(node: DataNode): HTMLElement {
    const container = createCard(node, 0, 0);
    return container;
}

function createCard(node: DataNode, x: number, y: number): HTMLElement {
    const card = document.createElement('div');
    card.classList.add('semantic-component', `type-${node.type}`, 'brutalist-border', 'absolute');
    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
    card.style.width = '250px'; // Ancho fijo para tarjetas

    if (node.type === 'object' || node.type === 'array') {
        card.classList.add('collapsible');
        const title = document.createElement('div');
        title.textContent = `${node.key ? node.key.toUpperCase() : 'ROOT'} (${node.type === 'object' ? 'OBJ' : 'ARR'})`;
        title.classList.add('card-title', 'interactive');
        card.appendChild(title);
        
        let childrenRendered = false;
        title.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!childrenRendered && node.children) {
                node.children.forEach((child, index) => {
                    // Posicionamiento simple en cascada
                    const childCard = createCard(child, x + 300, y + (index * 150));
                    card.parentElement?.appendChild(childCard);
                });
                childrenRendered = true;
                title.textContent += ' [-]';
            } else {
                // Lógica simple para ocultar/mostrar hijos (necesita tracking de hijos creados)
                card.classList.toggle('collapsed');
            }
        });
    } else {
        card.classList.add('data-field');
        card.innerHTML = `<span class="key">${node.key}: </span><span class="value">${node.value}</span>`;
    }
    
    return card;
}
