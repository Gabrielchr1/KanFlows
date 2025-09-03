// src/pages/BoardsListPage.tsx
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getBoardsBySpaceId, createBoard } from '../api/boardService';
import { Trello } from 'lucide-react'; // Ícone para os quadros
import Input from '../components/Input';
import Button from '../components/Button';

// Tipo para os dados de um quadro
interface Board {
    id: number;
    title: string;
}

export default function BoardsListPage() {
    const { spaceId } = useParams<{ spaceId: string }>();
    const [boards, setBoards] = useState<Board[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [newBoardTitle, setNewBoardTitle] = useState('');

    useEffect(() => {
        if (!spaceId) return;
        getBoardsBySpaceId(spaceId)
            .then(response => setBoards(response.data))
            .catch(error => console.error("Erro ao buscar quadros", error))
            .finally(() => setLoading(false));
    }, [spaceId]);

    const handleCreateBoard = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newBoardTitle.trim() || !spaceId) return;

        try {
            const response = await createBoard(spaceId, newBoardTitle.trim());
            setBoards(prevBoards => [...prevBoards, response.data]); // Adiciona o novo quadro à lista
            setNewBoardTitle('');
            setIsCreating(false);
        } catch (error) {
            console.error("Erro ao criar o quadro", error);
        }
    };

    if (loading) return <div className="p-8">Carregando quadros...</div>;

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Quadros</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Mapeia e exibe os quadros existentes */}
                {boards.map(board => (
                    <Link to={`/board/${board.id}`} key={board.id} className="block bg-white p-6 rounded-lg shadow-md hover:shadow-xl hover:-translate-y-1 transition-all">
                        <div className="flex items-center space-x-3">
                            <Trello className="h-6 w-6 text-blue-500" />
                            <h2 className="font-bold text-lg text-gray-800 truncate">{board.title}</h2>
                        </div>
                    </Link>
                ))}

                {/* Formulário para criar um novo quadro */}
                <div className="bg-gray-100 p-6 rounded-lg border-2 border-dashed border-gray-300">
                    {!isCreating ? (
                        <button onClick={() => setIsCreating(true)} className="w-full h-full flex flex-col items-center justify-center text-gray-500 hover:text-blue-600">
                            <PlusCircle className="h-8 w-8 mb-2" />
                            <span className="font-semibold">Criar novo quadro</span>
                        </button>
                    ) : (
                        <form onSubmit={handleCreateBoard}>
                            <h3 className="font-semibold mb-2">Novo Quadro</h3>
                            <Input
                                value={newBoardTitle}
                                onChange={e => setNewBoardTitle(e.target.value)}
                                placeholder="Nome do seu quadro..."
                                autoFocus
                            />
                            <div className="mt-3 flex items-center space-x-2">
                                <Button type="submit">Criar</Button>
                                <button type="button" onClick={() => setIsCreating(false)} className="text-sm text-gray-600 hover:underline">
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}

// Adicione este componente simples no final do arquivo, pois o usamos no formulário
function PlusCircle(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>
  );
}