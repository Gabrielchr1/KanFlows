// src/App.tsx (Versão Atualizada com Layout)
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import BoardPage from './pages/BoardPage';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './contexts/AuthContext';
import MainLayout from './layouts/MainLayout'; // <-- IMPORTA O LAYOUT
import DashboardPage from './pages/DashboardPage'; // <-- IMPORTA A NOVA PÁGINA
import SpacesPage from './pages/SpacesPage'; // <-- importe
import BoardsListPage from './pages/BoardsListPage';


<Route element={<MainLayout />}>
  {/* ... outras rotas ... */}
  <Route path="/spaces" element={<SpacesPage />} /> {/* <-- adicione */}
</Route>



function App() {
  const { isAuthenticated } = useAuth();

  return (
    // O div principal não é mais necessário aqui, pois o layout controla a tela inteira
    <Routes>
      {/* Rotas Públicas */}
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <LoginPage />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/" /> : <RegisterPage />} />

      {/* Área Protegida com o Layout Principal */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/spaces" element={<SpacesPage />} />
          {/* ROTA NOVA ADICIONADA AQUI */}
          <Route path="/spaces/:spaceId/boards" element={<BoardsListPage />} />
          <Route path="/board/:boardId" element={<BoardPage />} />
          <Route path="/settings" element={<h2>Página de Configurações</h2>} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;