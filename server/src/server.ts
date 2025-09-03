// =========================================
// 1. IMPORTAÇÕES E CONFIGURAÇÃO INICIAL
// =========================================
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

interface AuthRequest extends Request {
    userId?: number;
}

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// =========================================
// 2. MIDDLEWARE DE AUTENTICAÇÃO
// =========================================
const verifyToken = (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401); // Unauthorized

    jwt.verify(token, process.env.JWT_SECRET || 'SEGREDO_SUPER_SECRETO_DE_TESTE', (err, user) => {
        if (err) return res.sendStatus(403); // Forbidden
        req.userId = (user as { userId: number }).userId;
        next();
    });
};

// =========================================
// 3. ROTAS DA API (ORGANIZADAS POR RECURSO)
// =========================================



// ROTA NOVA: Para excluir um espaço
app.delete('/api/spaces/:spaceId', verifyToken, async (req: AuthRequest, res: Response) => {
    try {
        const { spaceId } = req.params;
        const userId = req.userId; // ID do usuário logado, vindo do token

        const space = await prisma.space.findUnique({
            where: { id: parseInt(spaceId) },
        });

        // 1. Verifica se o espaço existe
        if (!space) {
            return res.status(404).json({ error: "Espaço não encontrado." });
        }

        // 2. A VERIFICAÇÃO DE SEGURANÇA MAIS IMPORTANTE
        // Garante que o usuário que está tentando deletar é o dono do espaço.
        if (space.ownerId !== userId) {
            return res.status(403).json({ error: "Acesso negado. Você não é o proprietário deste espaço." });
        }

        // 3. Se tudo estiver certo, deleta o espaço (e o Prisma deleta o resto em cascata)
        await prisma.space.delete({
            where: { id: parseInt(spaceId) },
        });

        res.status(204).send(); // Sucesso, sem conteúdo para retornar

    } catch (error) {
        console.error("Erro ao excluir espaço:", error);
        res.status(500).json({ error: 'Não foi possível excluir o espaço.' });
    }
});





// ROTA NOVA: Listar todos os quadros de um espaço específico
app.get('/api/spaces/:spaceId/boards', verifyToken, async (req: AuthRequest, res: Response) => {
    try {
        const { spaceId } = req.params;

        // Verificação de segurança: O usuário logado é o dono do espaço que ele está tentando acessar?
        const space = await prisma.space.findFirst({
            where: {
                id: parseInt(spaceId),
                ownerId: req.userId,
            }
        });

        if (!space) {
            return res.status(404).json({ error: "Espaço não encontrado ou acesso negado." });
        }

        // Se ele for o dono, busca os quadros
        const boards = await prisma.board.findMany({
            where: { spaceId: parseInt(spaceId) },
            orderBy: { id: 'asc' },
        });

        res.json(boards);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar os quadros' });
    }
});




// --- ROTAS DE AUTENTICAÇÃO ---
app.post('/api/auth/register', async (req: Request, res: Response) => {
    try {
        const { email, password, name } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: { email, password: hashedPassword, name },
        });
        res.status(201).json({ message: "Usuário criado com sucesso!", userId: user.id });
    } catch (error) {
        res.status(400).json({ error: "Não foi possível criar o usuário. O e-mail pode já estar em uso." });
    }
});

app.post('/api/auth/login', async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ error: "Credenciais inválidas" });
        }
        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'SEGREDO_SUPER_SECRETO_DE_TESTE', { expiresIn: '1d' });
        res.json({ message: "Login bem-sucedido!", token });
    } catch (error) {
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});









// --- ROTAS DE ESPAÇOS (SPACES) ---
app.get('/api/spaces', verifyToken, async (req: AuthRequest, res: Response) => {
    // ... (seu código GET existente continua igual)
    const spaces = await prisma.space.findMany({
        where: { ownerId: req.userId },
        orderBy: { id: 'asc' },
    });
    res.json(spaces);
});


// ROTA ATUALIZADA PARA CRIAR ESPAÇOS COM TEMPLATES
app.post('/api/spaces', verifyToken, async (req: AuthRequest, res: Response) => {
    try {
        // 1. Extraímos o novo campo 'template' do corpo da requisição.
        const { name, isPrivate, icon, iconColor, template } = req.body;
        
        // 2. Verificamos se o template 'project_management' foi solicitado.
        if (template === 'project_management') {

            // Dados das colunas para o template de Gestão de Projetos
            const projectManagementColumns = [
                { title: 'Urgente', color: '#EF4444', icon: 'flame', order: 0 },
                { title: 'Em andamento', color: '#3B82F6', icon: 'zap', order: 1 },
                { title: 'Parada', color: '#F97316', icon: 'pause', order: 2 },
                { title: 'Finalizado', color: '#22C55E', icon: 'check', order: 3 },
            ];

            // USANDO UMA TRANSAÇÃO PRISMA: Se algo der errado aqui dentro, tudo é desfeito (rollback).
            const newSpace = await prisma.$transaction(async (tx) => {
                // Primeiro, cria o Espaço
                const space = await tx.space.create({
                    data: { name, isPrivate, icon, iconColor, ownerId: req.userId! },
                });

                // Segundo, cria um Quadro padrão dentro do novo Espaço
                const board = await tx.board.create({
                    data: {
                        title: 'Quadro de Projetos',
                        spaceId: space.id,
                    },
                });

                // Terceiro, cria as colunas pré-definidas DENTRO do novo Quadro
                await tx.column.createMany({
                    data: projectManagementColumns.map(col => ({
                        ...col,
                        boardId: board.id,
                    })),
                });
                
                return space; // Retorna o espaço criado
            });

            res.status(201).json(newSpace);

        } else {
            // LÓGICA PADRÃO (template 'initial' ou nenhum template)
            // Cria o Espaço e um Quadro em branco.
            const newSpace = await prisma.$transaction(async (tx) => {
                 const space = await tx.space.create({
                    data: { name, isPrivate, icon, iconColor, ownerId: req.userId! },
                });
                await tx.board.create({
                    data: {
                        title: 'Primeiro Quadro',
                        spaceId: space.id,
                    },
                });
                return space;
            });

            res.status(201).json(newSpace);
        }
    } catch (error) {
        console.error("Erro ao criar espaço com template:", error);
        res.status(500).json({ error: 'Não foi possível criar o espaço.' });
    }
});








// --- ROTAS DE QUADROS (BOARDS) ---
// Rota para buscar um quadro específico, garantindo que ele pertence ao usuário logado
app.get('/api/board/:boardId', verifyToken, async (req: AuthRequest, res: Response) => {
    try {
        const { boardId } = req.params;
        const board = await prisma.board.findFirst({
            where: {
                id: parseInt(boardId),
                space: { ownerId: req.userId }, // <-- LÓGICA CORRETA: verifica se o dono do espaço é o usuário logado
            },
            include: {
                columns: {
                    orderBy: { id: 'asc' },
                    include: {
                        cards: { orderBy: { order: 'asc' } },
                    },
                },
            },
        });
        if (!board) return res.status(404).json({ error: 'Quadro não encontrado ou acesso negado' });
        res.json(board);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar o quadro' });
    }
});

// Rota para criar um quadro DENTRO de um espaço
app.post('/api/spaces/:spaceId/boards', verifyToken, async (req: AuthRequest, res: Response) => {
    try {
        const { spaceId } = req.params;
        const { title } = req.body;
        
        // Verificação de segurança: o usuário é dono do espaço?
        const space = await prisma.space.findFirst({ where: { id: parseInt(spaceId), ownerId: req.userId }});
        if (!space) return res.status(403).json({ error: "Você não tem permissão para adicionar quadros a este espaço."});
        
        const newBoard = await prisma.board.create({
            data: { title, spaceId: parseInt(spaceId) }
        });
        res.status(201).json(newBoard);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao criar o quadro' });
    }
});


// --- ROTAS DE COLUNAS ---
app.post('/api/boards/:boardId/columns', verifyToken, async (req: AuthRequest, res: Response) => {
    // Aqui também deveríamos verificar se o usuário é dono do boardId
    const { boardId } = req.params;
    const { title } = req.body;
    const newColumn = await prisma.column.create({
        data: { title, boardId: parseInt(boardId) },
        include: { cards: true },
    });
    res.status(201).json(newColumn);
});








// =================================================================
// ROTA NOVA: Para renomear/atualizar uma coluna (PATCH)
// =================================================================
app.patch('/api/columns/:columnId', verifyToken, async (req: AuthRequest, res: Response) => {
    try {
        const { columnId } = req.params;
        const { title } = req.body;

        // Verificação de segurança (importante!): O usuário é dono da coluna?
        const column = await prisma.column.findFirst({
            where: {
                id: parseInt(columnId),
                board: { space: { ownerId: req.userId } }
            }
        });

        if (!column) {
            return res.status(404).json({ error: "Coluna não encontrada ou acesso negado." });
        }

        const updatedColumn = await prisma.column.update({
            where: { id: parseInt(columnId) },
            data: { title },
        });

        res.json(updatedColumn);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao renomear a coluna' });
    }
});




// =================================================================
// ROTA NOVA: Para excluir uma coluna (DELETE)
// =================================================================
app.delete('/api/columns/:columnId', verifyToken, async (req: AuthRequest, res: Response) => {
    try {
        const { columnId } = req.params;

        // Verificação de segurança semelhante à de renomear
        const column = await prisma.column.findFirst({
            where: {
                id: parseInt(columnId),
                board: { space: { ownerId: req.userId } }
            }
        });

        if (!column) {
            return res.status(404).json({ error: "Coluna não encontrada ou acesso negado." });
        }

        await prisma.column.delete({
            where: { id: parseInt(columnId) },
        });

        res.status(204).send(); // 204 No Content é uma resposta padrão para delete bem-sucedido

    } catch (error) {
        res.status(500).json({ error: 'Erro ao excluir a coluna' });
    }
});

















// --- ROTAS DE CARTÕES ---
app.post('/api/columns/:columnId/cards', verifyToken, async (req: AuthRequest, res: Response) => {
    const { columnId } = req.params;
    const { title } = req.body;
    const maxOrderCard = await prisma.card.findFirst({
        where: { columnId: parseInt(columnId) },
        orderBy: { order: 'desc' },
    });
    const newOrder = maxOrderCard ? maxOrderCard.order + 1 : 0;
    const newCard = await prisma.card.create({
        data: { title, columnId: parseInt(columnId), order: newOrder },
    });
    res.status(201).json(newCard);
});


// --- ROTA DE REORDENAÇÃO ---
app.patch('/api/boards/reorder', verifyToken, async (req: AuthRequest, res: Response) => {
    try {
        const { columns } = req.body as { columns: Array<{ id: number, cards: Array<{ id: number, order: number }> }> };
        const updatePromises = columns.flatMap(column =>
            column.cards.map((card, index) =>
                prisma.card.update({
                    where: { id: card.id },
                    data: { columnId: column.id, order: index },
                })
            )
        );
        await prisma.$transaction(updatePromises);
        res.status(200).json({ message: "Quadro reordenado com sucesso." });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao reordenar os cartões' });
    }
});


// =========================================
// 4. INICIALIZAÇÃO DO SERVIDOR (DEVE SER A ÚLTIMA COISA)
// =========================================
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
});
