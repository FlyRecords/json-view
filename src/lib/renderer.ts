import type { DataNode } from './parser';
import interact from 'interactjs';

// Estado para conexiones
const connections: { parent: HTMLElement, child: HTMLElement, line: SVGLineElement }[] = [];
let svgLayer: SVGSVGElement;

export function renderTree(node: DataNode): HTMLElement {
    const canvas = document.createElement('div');
    canvas.classList.add('canvas-container', 'relative', 'w-full', 'h-full');
    
    // Capa SVG para las líneas
    svgLayer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgLayer.classList.add('absolute', 'inset-0', 'pointer-events-none', 'z-0');
    canvas.appendChild(svgLayer);

    const rootCard = createCard(node, 100, 100, canvas);
    canvas.appendChild(rootCard);
    return canvas;
}

function createCard(node: DataNode, x: number, y: number, canvas: HTMLElement): HTMLElement {
    const card = document.createElement('div');
    card.classList.add('semantic-component', `type-${node.type}`, 'brutalist-border', 'absolute', 'bg-black', 'z-10');
    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
    card.style.width = '250px';
    card.style.touchAction = 'none'; // Necesario para interact.js

    // Arrastre con interact.js
    interact(card).draggable({
        listeners: {
            move(event) {
                const target = event.target;
                const x = (parseFloat(target.getAttribute('data-x') || '0') || 0) + event.dx;
                const y = (parseFloat(target.getAttribute('data-y') || '0') || 0) + event.dy;
                
                target.style.transform = `translate(${x}px, ${y}px)`;
                target.setAttribute('data-x', x.toString());
                target.setAttribute('data-y', y.toString());

                // Actualizar conexiones
                requestAnimationFrame(() => {
                    connections.forEach(conn => {
                        if (conn.parent === target || conn.child === target) {
                            updateLine(conn.parent, conn.child, conn.line);
                        }
                    });
                });
            }
        }
    });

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
                    const childCard = createCard(child, x + 300, y + (index * 150), canvas);
                    canvas.appendChild(childCard);
                    
                    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                    line.setAttribute('stroke', 'white');
                    line.setAttribute('stroke-width', '2');
                    svgLayer.appendChild(line);
                    connections.push({ parent: card, child: childCard, line });
                    
                    updateLine(card, childCard, line);
                });
                childrenRendered = true;
            } else {
                card.classList.toggle('collapsed');
            }
        });
    } else {
        card.classList.add('data-field');
        card.innerHTML = `<span class="key">${node.key}: </span><span class="value">${node.value}</span>`;
    }
    
    return card;
}

function updateLine(parent: HTMLElement, child: HTMLElement, line: SVGLineElement) {
    const parentRect = parent.getBoundingClientRect();
    const childRect = child.getBoundingClientRect();
    const canvasRect = svgLayer.getBoundingClientRect();

    const x1 = parentRect.left - canvasRect.left + parentRect.width / 2;
    const y1 = parentRect.top - canvasRect.top + parentRect.height / 2;
    const x2 = childRect.left - canvasRect.left + childRect.width / 2;
    const y2 = childRect.top - canvasRect.top + childRect.height / 2;

    line.setAttribute('x1', x1.toString());
    line.setAttribute('y1', y1.toString());
    line.setAttribute('x2', x2.toString());
    line.setAttribute('y2', y2.toString());
}
