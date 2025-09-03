// src/layouts/MainLayout.tsx
import { Outlet, useOutletContext } from "react-router-dom";
import Sidebar from "./Sidebar";
import { useEffect, useState } from "react";
import { getSpaces } from "../api/spaceService";
import CreateSpaceModal from "../components/CreateSpaceModal";

// 1. Definimos um tipo para o contexto que passaremos para as páginas filhas
type AppContextType = {
    spaces: any[];
    handleSpaceCreated: (newSpace: any) => void;
    openCreateSpaceModal: () => void;
};

export default function MainLayout() {
    // 2. A lógica que estava na SpacesPage agora vive aqui!
    const [spaces, setSpaces] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchSpaces = () => {
        getSpaces()
            .then(response => setSpaces(response.data))
            .catch(error => console.error("Erro ao buscar espaços", error))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchSpaces();
    }, []);

    const handleSpaceCreated = (newSpace: any) => {
        setSpaces(prevSpaces => [...prevSpaces, newSpace]);
    };

    // 3. Funções que serão passadas para os componentes filhos
    const openCreateSpaceModal = () => setIsModalOpen(true);
    const closeCreateSpaceModal = () => setIsModalOpen(false);

    if (loading) return <div>Carregando...</div>;

    return (
        <div className="flex h-screen bg-gray-50">
            <Sidebar 
                spaces={spaces} 
                onOpenCreateSpaceModal={openCreateSpaceModal} 
            />
            <main className="flex-1 overflow-y-auto">
                {/* 4. O <Outlet> agora passa o contexto para as páginas filhas */}
                <Outlet context={{ spaces, handleSpaceCreated, openCreateSpaceModal } satisfies AppContextType} />
            </main>
            
            {/* O Modal agora é renderizado aqui, controlado pelo MainLayout */}
            <CreateSpaceModal 
                isOpen={isModalOpen} 
                onClose={closeCreateSpaceModal}
                onSpaceCreated={handleSpaceCreated}
            />
        </div>
    );
}

// 5. Um hook customizado para facilitar o acesso ao contexto nas páginas filhas
export function useAppContext() {
    return useOutletContext<AppContextType>();
}