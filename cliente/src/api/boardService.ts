import apiClient from './axiosConfig';

// Tipagem para a estrutura de reordenação para deixar o código mais seguro
interface ReorderColumn {
    id: number;
    cards: Array<{ id: number }>;
}

// =========================================
// Funções de Espaços (Spaces)
// =========================================
export const getSpaces = () => apiClient.get('/spaces');


export const createSpace = (data: {
    name: string;
    isPrivate: boolean;
    icon: string;
    iconColor: string;
    template?: 'initial' | 'project_management';
}) => apiClient.post('/spaces', data);



/** Exclui um espaço pelo seu ID. */
export const deleteSpace = (spaceId: number) => {
    return apiClient.delete(`/spaces/${spaceId}`);
};




// =========================================
// Funções de Quadros (Boards)
// =========================================

/** Busca todos os quadros dentro de um espaço específico. */
export const getBoardsBySpaceId = (spaceId: string) => {
    return apiClient.get(`/spaces/${spaceId}/boards`);
};

/** Busca os dados completos de um único quadro pelo seu ID. */
export const getBoardById = (boardId: string) => {
    return apiClient.get(`/board/${boardId}`);
};

/** Cria um novo quadro dentro de um espaço específico. */
export const createBoard = (spaceId: string, title: string) => {
    return apiClient.post(`/spaces/${spaceId}/boards`, { title });
};

/** Atualiza a ordem dos cartões e suas colunas no backend. */
export const reorderBoard = (columns: ReorderColumn[]) => {
    return apiClient.patch(`/boards/reorder`, { columns });
};


// =========================================
// Funções de Colunas (Columns)
// =========================================

/** Cria uma nova coluna dentro de um quadro específico. */
export const createColumn = (boardId: string, title: string) => {
    return apiClient.post(`/boards/${boardId}/columns`, { title });
};


// =========================================
// Funções de Cartões (Cards)
// =========================================

/** Cria um novo cartão dentro de uma coluna específica. */
// ATUALIZADO: Adicionamos o parâmetro 'priority'
export const createCard = (columnId: number, title: string, priority: string) => {
    // E enviamos ele no corpo da requisição
    return apiClient.post(`/columns/${columnId}/cards`, { title, priority });
};


/** Exclui uma coluna pelo seu ID. */
export const deleteColumn = (columnId: number) => {
    return apiClient.delete(`/columns/${columnId}`);
};


/** Atualiza os dados de uma coluna (ex: título). */
export const updateColumn = (columnId: number, data: { title: string }) => {
    return apiClient.patch(`/columns/${columnId}`, data);
};