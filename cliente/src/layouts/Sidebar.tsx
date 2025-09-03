import { NavLink, useNavigate } from "react-router-dom";
import React from 'react';
import { 
    LayoutDashboard, Briefcase, PlusCircle, LogOut, 
    MoreHorizontal, Trash2, Users, Workflow, Factory, Star, 
    Shield, Lightbulb, Heart, Flag, Settings
} from "lucide-react";
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';

// Import limpo, apontando para o AuthContext que corrigimos
import { useAuth } from "../contexts/AuthContext"; 
// Import limpo, apontando para o seu arquivo de serviço correto
import { deleteSpace } from '../api/boardService'; // ou 'spaceService', dependendo de qual você está usando

// Mapeamento de nomes de ícones para componentes
const iconComponents: { [key: string]: React.ElementType } = {
    Briefcase, Users, Workflow, Factory, Star, Shield, Lightbulb, Heart, Flag, Settings
};

// Interface para os dados do espaço, incluindo ownerId
interface SpaceSummary {
    id: number;
    name: string;
    icon: string;
    iconColor: string;
    ownerId: number;
}

// Interface das props do componente
interface SidebarProps {
    spaces: SpaceSummary[];
    onOpenCreateSpaceModal: () => void;
    onSpaceDeleted: (spaceId: number) => void;
}

export default function Sidebar({ spaces, onOpenCreateSpaceModal, onSpaceDeleted }: SidebarProps) {
    const { logout, userId: currentUserId } = useAuth();
    const navigate = useNavigate();

    const linkClasses = "flex items-center space-x-3 px-4 py-2 rounded-lg transition-colors duration-150";
    const activeLinkClasses = "bg-blue-100 text-blue-700 font-semibold";
    const inactiveLinkClasses = "text-gray-600 hover:bg-gray-100";

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleDeleteSpace = async (spaceId: number) => {
        if (!window.confirm("Tem certeza que deseja excluir este espaço e todos os seus quadros? Esta ação não pode ser desfeita.")) {
            return;
        }
        try {
            await deleteSpace(spaceId);
            onSpaceDeleted(spaceId);
        } catch (error) {
            console.error("Falha ao excluir o espaço", error);
        }
    };

    return (
        <aside className="w-64 flex-shrink-0 bg-white border-r border-gray-200 flex flex-col">
            <div className="h-16 flex items-center px-6 border-b border-gray-200">
                <Briefcase className="h-7 w-7 text-blue-600" />
                <span className="ml-3 text-xl font-bold text-gray-800">Mini ClickUp</span>
            </div>

            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                <NavLink to="/" end className={({ isActive }) => `${linkClasses} ${isActive ? activeLinkClasses : inactiveLinkClasses}`}>
                    <LayoutDashboard className="h-5 w-5" />
                    <span>Dashboard</span>
                </NavLink>

                <div className="pt-4">
                    <div className="px-4 mb-2 flex justify-between items-center">
                        <h3 className="text-xs font-semibold text-gray-500 uppercase">Espaços</h3>
                        <button onClick={onOpenCreateSpaceModal} className="text-gray-400 hover:text-blue-600" title="Criar novo espaço">
                            <PlusCircle className="h-5 w-5" />
                        </button>
                    </div>

                    {spaces.map(space => {
                        const IconComponent = iconComponents[space.icon] || Briefcase;
                        const isOwner = currentUserId === space.ownerId;

                        return (
                            <div key={space.id} className="flex items-center group">
                                <NavLink
                                    to={`/spaces/${space.id}/boards`} // ATENÇÃO: Verifique se essa rota leva para o primeiro quadro do espaço
                                    className={({ isActive }) => `${linkClasses} ${isActive ? activeLinkClasses : inactiveLinkClasses} flex-grow`}
                                >
                                    <span className="h-5 w-5 flex items-center justify-center rounded" style={{backgroundColor: space.iconColor}}>
                                        <IconComponent className="h-3 w-3 text-white" />
                                    </span>
                                    <span className="truncate flex-grow">{space.name}</span>
                                </NavLink>

                                {isOwner && (
                                    <DropdownMenu.Root>
                                        <DropdownMenu.Trigger asChild>
                                            <button className="p-1 rounded opacity-0 group-hover:opacity-100 focus:opacity-100 text-gray-500 hover:bg-gray-200 mr-2">
                                                <MoreHorizontal size={16} />
                                            </button>
                                        </DropdownMenu.Trigger>
                                        <DropdownMenu.Portal>
                                            <DropdownMenu.Content sideOffset={5} className="bg-white p-1 shadow-lg rounded z-10">
                                                <DropdownMenu.Item
                                                    onSelect={() => handleDeleteSpace(space.id)}
                                                    className="flex items-center gap-2 p-2 text-sm text-red-500 hover:bg-red-500 hover:text-white cursor-pointer outline-none rounded"
                                                >
                                                    <Trash2 size={14} /> Excluir Espaço
                                                </DropdownMenu.Item>
                                            </DropdownMenu.Content>
                                        </DropdownMenu.Portal>
                                    </DropdownMenu.Root>
                                )}
                            </div>
                        );
                    })}
                </div>
            </nav>

            <div className="p-4 border-t border-gray-200 mt-auto">
                <button onClick={handleLogout} className={`${linkClasses} ${inactiveLinkClasses} w-full`}>
                    <LogOut className="h-5 w-5" />
                    <span>Sair</span>
                </button>
            </div>
        </aside>
    );
}