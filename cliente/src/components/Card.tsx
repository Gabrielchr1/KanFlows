// src/components/Card.tsx

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Interface para os dados do cartão
interface CardData {
    id: number;
    title: string;
    order: number;
}

interface CardProps {
    card: CardData;
}

export default function Card({ card }: CardProps) {
    // ESTE É O HOOK ESSENCIAL DO @dnd-kit
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging, // Útil para estilizar o cartão enquanto ele é arrastado
    } = useSortable({
        id: `card-${card.id}`, // ID único para o elemento arrastável
        data: { // Passando os dados completos do cartão para o contexto DND
            type: 'Card',
            card,
        }
    });

    // Estilos que criam a animação suave de movimento
    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        // Deixa o card original semi-transparente enquanto o DragOverlay o exibe
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        // 1. ref={setNodeRef}: Diz ao DND qual elemento DOM é este cartão
        // 2. style={style}: Aplica os estilos de animação
        // 3. {...attributes} e {...listeners}: Permitem que o DND controle o arraste (clique, toque, etc.)
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className="bg-white p-3 rounded-md shadow-sm border"
        >
            {card.title}
        </div>
    );
}