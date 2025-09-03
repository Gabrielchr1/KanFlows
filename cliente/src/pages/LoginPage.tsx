// src/pages/LoginPage.tsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../components/Button';
import Input from '../components/Input';
import { loginUser } from '../api/authService';
import { useAuth } from '../contexts/AuthContext'; // <-- Hook para usar nosso contexto

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth(); // <-- Pegamos a função de login do nosso contexto

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      // Chama a API para fazer login
      const response = await loginUser(formData);
      
      // Se o login for bem-sucedido, a API retorna um token
      const { token } = response.data;

      // Usamos nossa função de contexto para salvar o token e atualizar o estado da aplicação
      login(token);
      
      // Redireciona para a página principal (que ainda vamos criar)
      navigate('/board');

    } catch (err: any) {
      setError(err.response?.data?.error || 'Ocorreu um erro. Tente novamente.');
    }
  };

  return (
    <div className="flex items-center justify-center h-full bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-xl">
        <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-800">Bem-vindo de volta!</h2>
            <p className="mt-2 text-sm text-gray-600">Faça o login para continuar.</p>
        </div>
        
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="email" className="text-sm font-medium text-gray-700">Email</label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              placeholder="seuemail@exemplo.com"
              value={formData.email}
              onChange={handleChange}
            />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-medium text-gray-700">Senha</label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          {error && <p className="text-sm text-center text-red-600">{error}</p>}

          <div>
            <Button type="submit">
              Entrar
            </Button>
          </div>
        </form>

        <p className="text-sm text-center text-gray-600">
          Ainda não tem uma conta?{' '}
          <Link to="/register" className="font-medium text-blue-600 hover:underline">
            Cadastre-se
          </Link>
        </p>
      </div>
    </div>
  );
}