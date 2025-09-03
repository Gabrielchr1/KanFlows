import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import * as Popover from '@radix-ui/react-popover';
import { 
    Flame, Zap, PauseCircle, CheckCircle, 
    MoreHorizontal, Pencil, Trash2, Flag 
} from 'lucide-react';

import Card from './Card';

// Função auxiliar para converter um hex para rgba, permitindo opacidade
const hexToRgba = (hex: string, alpha: number = 1) => {
    hex = hex.replace('#', '');
    if (hex.length === 3) {
        hex = hex.split('').map(char => char + char).join('');
    }
    const bigint = parseInt(hex, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

// Mapa para renderizar ícones dinamicamente
const iconMap: { [key: string]: typeof Flame } = {
    flame: Flame,
    zap: Zap,
    pause: PauseCircle,
    check: CheckCircle,
};

// Constante para as opções de prioridade
const priorities = [
    { name: 'Urgente', value: 'urgent', color: '#EF4444' },
    { name: 'Alta', value: 'high', color: '#F97316' },
    { name: 'Normal', value: 'normal', color: '#3B82F6' },
    { name: 'Baixa', value: 'low', color: '#888888' },
];

// --- Interfaces ---
interface CardData {
    id: number;
    title: string;
    order: number;
    priority?: string;
}
interface ColumnData {
    id: number;
    title: string;
    cards: CardData[];
    color?: string;
    icon?: string;
}
interface ColumnProps {
    column: ColumnData;
    onCreateCard: (columnId: number, title: string, priority: string) => void;
    onDeleteColumn: (columnId: number) => void;
    onRenameColumn: (columnId: number, newTitle: string) => void;
}

export default function Column({ column, onCreateCard, onDeleteColumn, onRenameColumn }: ColumnProps) {
    const { setNodeRef } = useDroppable({ id: `column-${column.id}` });
    const IconComponent = column.icon ? iconMap[column.icon] : null;

    // Estados para o formulário de criação de cartão
    const [isAddingCard, setIsAddingCard] = useState(false);
    const [newCardTitle, setNewCardTitle] = useState('');
    const [newCardPriority, setNewCardPriority] = useState('normal');

    // Estados para a edição do título da coluna
    const [isEditing, setIsEditing] = useState(false);
    const [editedTitle, setEditedTitle] = useState(column.title);
    
    // Lógica de cores para o cabeçalho
    const mainColor = column.color || '#888888'; // Cor principal (vibrante)
    const backgroundColor = hexToRgba(mainColor, 1); // Cor de fundo (suave)

    // Funções de manipulação
    const handleAddCard = (e: React.FormEvent) => {
        e.preventDefault();
        if (newCardTitle.trim()) {
            onCreateCard(column.id, newCardTitle.trim(), newCardPriority);
            setIsAddingCard(false);
            setNewCardTitle('');
            setNewCardPriority('normal');
        }
    };
    const handleRenameSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editedTitle.trim() && editedTitle.trim() !== column.title) {
            onRenameColumn(column.id, editedTitle.trim());
        }
        setIsEditing(false);
    };

    return (
        // ATUALIZADO: Removemos o 'style' com a borda
        <div 
            ref={setNodeRef} 
            className="bg-gray-100 w-72 rounded-lg p-3 flex-shrink-0 h-fit shadow-sm"
        >
            {/* --- CABEÇALHO DA COLUNA COM TÍTULO E MENU --- */}
            <div className="flex items-center justify-between mb-4">
                {isEditing ? (
                    <form onSubmit={handleRenameSubmit} className="flex-grow mr-2">
                        <input
                            type="text"
                            value={editedTitle}
                            onChange={(e) => setEditedTitle(e.target.value)}
                            onBlur={handleRenameSubmit}
                            className="font-semibold text-gray-800 p-1 w-full border-2 border-blue-500 rounded outline-none"
                            autoFocus
                        />
                    </form>
                ) : (
                    // ATUALIZADO: Novo estilo de "pílula"
                    <div 
                        className="flex items-center gap-2 px-2 py-1 rounded-md"
                        style={{ backgroundColor: backgroundColor }}
                        onDoubleClick={() => setIsEditing(true)}
                    >
                        {IconComponent && (
                        <span style={{ color: "#FFFFFF" }}>
                            <IconComponent size={20} />
                        </span>
                        )}

                        <h2 className="font-semibold text-sm" style={{ color: "#FFFFFF" }}>
                            {column.title}
                        </h2>
                        <span className="text-sm font-medium" style={{ color: hexToRgba("#FFFFFF", 0.5) }}>
                            {column.cards.length}
                        </span>
                    </div>
                )}

                <DropdownMenu.Root>
                    <DropdownMenu.Trigger asChild>
                        <button className="p-1 rounded text-gray-500 hover:bg-gray-300 hover:text-gray-700 flex-shrink-0">
                            <MoreHorizontal size={20} />
                        </button>
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                        <DropdownMenu.Content className="bg-white rounded-md shadow-lg p-1 text-sm z-10" sideOffset={5}>
                            <DropdownMenu.Item onSelect={() => setIsEditing(true)} className="flex items-center gap-2 p-2 rounded hover:bg-blue-500 hover:text-white cursor-pointer outline-none">
                                <Pencil size={14} /> Renomear
                            </DropdownMenu.Item>
                            <DropdownMenu.Item onSelect={() => onDeleteColumn(column.id)} className="flex items-center gap-2 p-2 rounded text-red-500 hover:bg-red-500 hover:text-white cursor-pointer outline-none">
                                <Trash2 size={14} /> Excluir Coluna
                            </DropdownMenu.Item>
                        </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                </DropdownMenu.Root>
            </div>

            {/* --- LISTA DE CARTÕES --- */}
            <SortableContext items={column.cards.map(c => `card-${c.id}`)} strategy={verticalListSortingStrategy}>
                <div className="space-y-3">
                    {column.cards.map(card => <Card key={card.id} card={card} />)}
                </div>
            </SortableContext>
            
            {/* --- FORMULÁRIO DE CRIAÇÃO DE CARTÃO --- */}
            {isAddingCard ? (
                <form onSubmit={handleAddCard} className="mt-3 p-2 bg-white rounded-lg shadow">
                    <textarea
                        value={newCardTitle}
                        onChange={(e) => setNewCardTitle(e.target.value)}
                        placeholder="Digite o título da tarefa..."
                        className="w-full p-2 border-none rounded text-sm outline-none resize-none"
                        autoFocus
                    />
                    <div className="mt-2 flex justify-between items-center">
                        <div>
                            <button type="submit" className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700">Adicionar</button>
                            <button type="button" onClick={() => setIsAddingCard(false)} className="px-3 py-1 text-sm text-gray-600 hover:bg-gray-200 rounded">Cancelar</button>
                        </div>
                        <Popover.Root>
                            <Popover.Trigger asChild>
                                <button type="button" className="p-1.5 hover:bg-gray-200 rounded-full" title="Definir prioridade">
                                    <Flag size={16} color={priorities.find(p => p.value === newCardPriority)?.color} />
                                </button>
                            </Popover.Trigger>
                            <Popover.Portal>
                                <Popover.Content className="bg-white p-2 rounded shadow-lg z-10" sideOffset={5}>
                                    {priorities.map(p => (
                                        <div key={p.value} onClick={() => setNewCardPriority(p.value)} className="flex items-center gap-2 p-1.5 hover:bg-gray-100 rounded cursor-pointer">
                                            <Flag size={16} color={p.color} />
                                            <span className="text-sm text-gray-700">{p.name}</span>
                                        </div>
                                    ))}
                                    <Popover.Arrow className="fill-white"/>
                                </Popover.Content>
                            </Popover.Portal>
                        </Popover.Root>
                    </div>
                </form>
            ) : (
                <button onClick={() => setIsAddingCard(true)} className="mt-3 w-full text-left text-gray-500 hover:text-gray-700 p-2 rounded hover:bg-gray-200 transition-colors">
                    + Adicionar uma tarefa
                </button>
            )}
        </div>
    );
}