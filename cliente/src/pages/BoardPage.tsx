import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { 
    getBoardById, createCard, createColumn, reorderBoard, 
    deleteColumn, updateColumn 
} from '../api/boardService';
import * as Dnd from '@dnd-kit/core';
import Column from '../components/Column';
import Card from '../components/Card';

// --- Interfaces (tipos de dados) ---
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
interface BoardData {
  id: number;
  title: string;
  columns: ColumnData[];
}

export default function BoardPage() {
  const { boardId } = useParams<{ boardId: string }>();
  const [board, setBoard] = useState<BoardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState('');
  const [activeCard, setActiveCard] = useState<CardData | null>(null);

  // --- BUSCA INICIAL DOS DADOS ---
  useEffect(() => {
    if (!boardId) return;
    const fetchBoard = async () => {
      try {
        setLoading(true);
        const response = await getBoardById(boardId);
        const boardData = response.data;
        boardData.columns.forEach((column: ColumnData) => {
            column.cards.sort((a, b) => a.order - b.order);
        });
        setBoard(boardData);
      } catch (err) { setError('Não foi possível carregar o quadro.') } 
      finally { setLoading(false) }
    };
    fetchBoard();
  }, [boardId]);
  
  // --- FUNÇÕES DE MANIPULAÇÃO DE DADOS (COMPLETAS) ---

  const handleCreateCard = async (columnId: number, title: string, priority: string) => {
    if (!board) return;
    try {
      const response = await createCard(columnId, title, priority);
      const newCard = response.data;
      setBoard(currentBoard => {
          if (!currentBoard) return null;
          const newColumns = currentBoard.columns.map(column => {
              if (column.id === columnId) return { ...column, cards: [...column.cards, newCard] };
              return column;
          });
          return { ...currentBoard, columns: newColumns };
      });
    } catch (err) {
      console.error("Erro ao criar o cartão:", err);
      setError('Não foi possível adicionar o cartão. Tente novamente.');
    }
  };

  const handleCreateColumn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!board || !boardId || !newColumnTitle.trim()) return;
    try {
      const response = await createColumn(boardId, newColumnTitle.trim());
      const newColumn = response.data;
      if (!newColumn.cards) newColumn.cards = [];
      setBoard(currentBoard => {
          if (!currentBoard) return null;
          return { ...currentBoard, columns: [...currentBoard.columns, newColumn] };
      });
      setNewColumnTitle('');
      setIsAddingColumn(false);
    } catch (err) {
      console.error("Erro ao criar a coluna:", err);
      setError('Não foi possível adicionar a coluna. Tente novamente.');
    }
  };

  const handleRenameColumn = async (columnId: number, newTitle: string) => {
    try {
      await updateColumn(columnId, { title: newTitle });
      setBoard(currentBoard => {
          if (!currentBoard) return null;
          return {
              ...currentBoard,
              columns: currentBoard.columns.map(col => 
                  col.id === columnId ? { ...col, title: newTitle } : col
              )
          };
      });
    } catch (err) {
      console.error("Erro ao renomear a coluna:", err);
      setError("Não foi possível renomear a coluna.");
    }
  };

  const handleDeleteColumn = async (columnId: number) => {
    if (!window.confirm("Tem certeza que deseja excluir esta coluna e todos os seus cartões?")) {
        return;
    }
    try {
      await deleteColumn(columnId);
      setBoard(currentBoard => {
          if (!currentBoard) return null;
          return {
              ...currentBoard,
              columns: currentBoard.columns.filter(col => col.id !== columnId)
          };
      });
    } catch (err) {
      console.error("Erro ao excluir a coluna:", err);
      setError("Não foi possível excluir a coluna.");
    }
  };

  // --- LÓGICA DO DRAG AND DROP (COMPLETA) ---
  const handleDragStart = (event: Dnd.DragStartEvent) => {
    if (event.active.data.current?.type === 'Card') {
      setActiveCard(event.active.data.current.card);
    }
  };
  const handleDragCancel = () => setActiveCard(null);

  const handleDragEnd = (event: Dnd.DragEndEvent) => {
    setActiveCard(null);
    const { active, over } = event;
    if (!over || !board || active.id === over.id) return;
    
    setBoard(prevBoard => {
        if (!prevBoard) return null;
        
        const activeCardData = prevBoard.columns.flatMap(c => c.cards).find(c => `card-${c.id}` === String(active.id));
        if (!activeCardData) return prevBoard;

        const newColumns = prevBoard.columns.map(col => ({ ...col, cards: [...col.cards] }));
        
        const sourceColumnIndex = newColumns.findIndex(col => col.cards.some(c => c.id === activeCardData.id));
        const cardIndexInSource = newColumns[sourceColumnIndex].cards.findIndex(c => c.id === activeCardData.id);
        
        const [removedCard] = newColumns[sourceColumnIndex].cards.splice(cardIndexInSource, 1);
        
        const overId = String(over.id);
        const destinationColumnIndex = newColumns.findIndex(col => `column-${col.id}` === overId || col.cards.some(c => `card-${c.id}` === overId));
        if (destinationColumnIndex === -1) return prevBoard;
        
        const overIsAColumn = overId.startsWith('column-');
        const overCardIndex = overIsAColumn 
            ? newColumns[destinationColumnIndex].cards.length 
            : newColumns[destinationColumnIndex].cards.findIndex(c => `card-${c.id}` === overId);
        
        newColumns[destinationColumnIndex].cards.splice(overCardIndex, 0, removedCard);
        
        const updatedColumnsForApi = newColumns.map(col => ({
            id: col.id,
            cards: col.cards.map((card, index) => ({ id: card.id, order: index }))
        }));
        
        reorderBoard(updatedColumnsForApi).catch(err => {
            console.error("Falha ao salvar a reordenação", err);
            setBoard(board); 
        });

        return { ...prevBoard, columns: newColumns };
    });
  };

  if (loading) return <div className="p-8">Carregando...</div>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;
  if (!board) return <div className="p-8">Quadro não encontrado.</div>;

  return (
    <Dnd.DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd} onDragCancel={handleDragCancel}>
      <div className="p-8 h-full flex flex-col bg-gray-50">
        <h1 className="text-3xl font-bold mb-6 flex-shrink-0 text-gray-800">{board.title}</h1>
        <main className="flex gap-4 h-full overflow-x-auto pb-4">
          
          {board.columns.map(column => (
              <Column 
                  key={column.id} 
                  column={column} 
                  onCreateCard={handleCreateCard}
                  onDeleteColumn={handleDeleteColumn}
                  onRenameColumn={handleRenameColumn}
              />
          ))}

          <div className="w-72 flex-shrink-0">
              {isAddingColumn ? (
                  <form onSubmit={handleCreateColumn} className="bg-gray-200 p-2 rounded-lg">
                      <input
                          type="text"
                          value={newColumnTitle}
                          onChange={(e) => setNewColumnTitle(e.target.value)}
                          placeholder="Digite o título da lista..."
                          className="w-full p-2 border-blue-400 border-2 rounded"
                          autoFocus
                      />
                      <div className="mt-2 space-x-2">
                          <button type="submit" className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700">Adicionar Lista</button>
                          <button type="button" onClick={() => setIsAddingColumn(false)} className="px-3 py-1 bg-gray-300 rounded hover:bg-gray-400">Cancelar</button>
                      </div>
                  </form>
              ) : (
                  <button onClick={() => setIsAddingColumn(true)} className="w-full text-left text-gray-500 bg-white bg-opacity-50 hover:bg-opacity-70 p-3 rounded-lg font-medium">
                      + Adicionar outra lista
                  </button>
              )}
          </div>
        </main>
      </div>
      <Dnd.DragOverlay>
          {activeCard ? <Card card={activeCard} /> : null}
      </Dnd.DragOverlay>
    </Dnd.DndContext>
  );
}