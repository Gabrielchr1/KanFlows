// src/pages/DashboardPage.tsx
export default function DashboardPage() {
    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
            <p className="mt-2 text-gray-600">Bem-vindo ao seu painel, Gabriel!</p>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Exemplo de cards de um dashboard */}
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="font-semibold text-lg">Tarefas Ativas</h3>
                    <p className="text-4xl font-bold mt-2">12</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="font-semibold text-lg">Projetos</h3>
                    <p className="text-4xl font-bold mt-2">3</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="font-semibold text-lg">Equipe</h3>
                    <p className="text-4xl font-bold mt-2">1</p>
                </div>
            </div>
        </div>
    );
}