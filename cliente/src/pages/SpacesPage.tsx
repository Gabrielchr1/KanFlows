// src/pages/SpacesPage.tsx
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import { Briefcase, Star, Shield } from 'lucide-react';
import { useAppContext } from '../layouts/MainLayout'; // <-- Nosso novo hook

// Mapeamento de ícones (igual ao do CreateSpaceModal)
const iconComponents: { [key: string]: React.ElementType } = {
    Briefcase, Star, Shield,
    // Adicione os outros ícones que você tem no IconPicker aqui
};

export default function SpacesPage() {
    // A página agora recebe os dados e funções do seu "pai", o MainLayout
    const { spaces, openCreateSpaceModal } = useAppContext();

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Espaços de Trabalho</h1>
                <Button onClick={openCreateSpaceModal}>Criar Espaço</Button>
            </div>

            {spaces.length === 0 ? (
                <div className="text-center py-16 px-6 bg-white rounded-lg shadow-md">
                    <h3 className="text-xl font-semibold text-gray-700">Nenhum espaço encontrado</h3>
                    <p className="text-gray-500 mt-2">Clique em "Criar Espaço" para começar a organizar seu trabalho.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {spaces.map((space) => {
                        const IconComponent = iconComponents[space.icon] || Briefcase;
                        return (
                            <Link to={`/spaces/${space.id}/boards`} key={space.id} className="block bg-white p-6 rounded-lg shadow-md hover:shadow-xl hover:-translate-y-1 transition-all">
                                <div className="flex items-center space-x-4">
                                    <div className="p-3 rounded-lg" style={{ backgroundColor: space.iconColor }}>
                                        <IconComponent className="h-6 w-6 text-white" />
                                    </div>
                                    <div>
                                        <h2 className="font-bold text-lg text-gray-800 truncate">{space.name}</h2>
                                        <p className="text-sm text-gray-500">{space.description || 'Sem descrição'}</p>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
}