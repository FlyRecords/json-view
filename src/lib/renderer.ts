import type { DataNode } from './parser';
import interact from 'interactjs';

// Estado para conexiones: guardamos la referencia al padre, al hijo y a la línea SVG
const connections: { parent: HTMLElement, child: HTMLElement, line: SVGLineElement }[] = [];
let svgLayer: SVGSVGElement;

export function renderTree(node: DataNode): HTMLElement {
    const canvas = document.createElement('div');
    canvas.classList.add('canvas-container', 'relative', 'w-full', 'h-full');
    canvas.style.minWidth = '2000px'; // Aseguramos dimensiones mínimas para el canvas
    canvas.style.minHeight = '2000px';
    
    // Limpiamos conexiones previas al renderizar nuevo árbol
    connections.length = 0;

    // Capa SVG para las líneas con dimensiones explícitas
    svgLayer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgLayer.classList.add('absolute', 'inset-0', 'pointer-events-none', 'z-0');
    svgLayer.style.width = '100%';
    svgLayer.style.height = '100%';
    canvas.appendChild(svgLayer);

    const rootCard = createCard(node, 100, 100, canvas);
    canvas.appendChild(rootCard);
    return canvas;
}

function createCard(node: DataNode, x: number, y: number, canvas: HTMLElement): HTMLElement {
    const card = document.createElement('div');
    card.classList.add('semantic-component', `type-${node.type}`, 'brutalist-border', 'absolute', 'bg-black', 'z-10');
    // Usamos transform para el arrastre, así que iniciamos con translate
    card.style.transform = `translate(${x}px, ${y}px)`;
    card.setAttribute('data-x', x.toString());
    card.setAttribute('data-y', y.toString());
    card.style.width = '250px';
    card.style.touchAction = 'none';

    // Arrastre con interact.js
    interact(card).draggable({
        listeners: {
            move(event) {
                const target = event.target as HTMLElement;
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
                // Posicionamiento relativo al padre actual
                const currentX = parseFloat(card.getAttribute('data-x') || '0');
                const currentY = parseFloat(card.getAttribute('data-y') || '0');

                node.children.forEach((child, index) => {
                    const childCard = createCard(child, currentX + 300, currentY + (index * 150), canvas);
                    canvas.appendChild(childCard);
                    
                    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                    line.setAttribute('stroke', '#FFFFFF');
                    line.setAttribute('stroke-width', '1');
                    line.setAttribute('stroke-dasharray', '4'); // Estilo línea delgada
                    svgLayer.appendChild(line);
                    
                    connections.push({ parent: card, child: childCard, line });
                    updateLine(card, childCard, line);
                });
                childrenRendered = true;
                title.textContent += ' [-]';
            } else {
                card.classList.toggle('collapsed');
                // Ocultar/mostrar líneas si el padre colapsa
                const parentConnections = connections.filter(c => c.parent === card);
                parentConnections.forEach(c => {
                    c.line.style.display = card.classList.contains('collapsed') ? 'none' : 'block';
                    c.child.style.display = card.classList.contains('collapsed') ? 'none' : 'block';
                });
            }
        });
    } else {
        card.classList.add('data-field');
        card.innerHTML = `<span class="key">${node.key}: </span><span class="value">${node.value}</span>`;
    }
    
    return card;
}

function updateLine(parent: HTMLElement, child: HTMLElement, line: SVGLineElement) {
    // Calculamos la posición real dentro del lienzo
    const pX = parseFloat(parent.getAttribute('data-x') || '0');
    const pY = parseFloat(parent.getAttribute('data-y') || '0');
    const cX = parseFloat(child.getAttribute('data-x') || '0');
    const cY = parseFloat(child.getAttribute('data-y') || '0');

    const x1 = pX + parent.offsetWidth / 2;
    const y1 = pY + parent.offsetHeight / 2;
    const x2 = cX + child.offsetWidth / 2;
    const y2 = cY + child.offsetHeight / 2;

    line.setAttribute('x1', x1.toString());
    line.setAttribute('y1', y1.toString());
    line.setAttribute('x2', x2.toString());
    line.setAttribute('y2', y2.toString());
}
