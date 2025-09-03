// src/pages/HomePage.tsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getBoards, createBoard } from '../api/boardService'; // <-- Importa createBoard
import Button from '../components/Button';
import Input from '../components/Input';

interface Board {
  id: number;
  title: string;
}

export default function HomePage() {
  const navigate = useNavigate();
  const [statusMessage, setStatusMessage] = useState('Verificando seus quadros...');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newBoardTitle, setNewBoardTitle] = useState('');

  // Lógica para buscar os quadros existentes
  useEffect(() => {
    const fetchUserBoards = async () => {
      try {
        const response = await getBoards();
        const boards = response.data as Board[];

        if (boards.length > 0) {
          navigate(`/board/${boards[0].id}`);
        } else {
          setStatusMessage('Você ainda não tem quadros. Crie um para começar!');
          setShowCreateForm(true); // Mostra o formulário de criação
        }
      } catch (err) {
        setStatusMessage('Ocorreu um erro ao buscar seus quadros.');
      }
    };

    fetchUserBoards();
  }, [navigate]);

  // Lógica para criar um novo quadro
  const handleCreateBoard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBoardTitle.trim()) return;

    try {
        const response = await createBoard(newBoardTitle.trim());
        const newBoard = response.data as Board;
        navigate(`/board/${newBoard.id}`); // Redireciona para o quadro recém-criado
    } catch (error) {
        setStatusMessage('Não foi possível criar o quadro. Tente novamente.');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-4">
      <h2 className="text-2xl font-semibold text-gray-700">{statusMessage}</h2>
      
      {/* Formulário de criação de quadro, que aparece quando não há quadros */}
      {showCreateForm && (
        <form onSubmit={handleCreateBoard} className="mt-8 w-full max-w-sm p-6 bg-white rounded-lg shadow-md">
            <h3 className="text-lg font-medium text-gray-800 mb-4">Crie seu primeiro quadro</h3>
            <div className="space-y-4">
                <Input
                    type="text"
                    value={newBoardTitle}
                    onChange={(e) => setNewBoardTitle(e.target.value)}
                    placeholder="Ex: Projetos da Semana"
                    autoFocus
                />
                <Button type="submit">
                    Criar Quadro
                </Button>
            </div>
        </form>
      )}
    </div>
  );
}