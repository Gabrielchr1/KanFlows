// src/pages/RegisterPage.tsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../components/Button';
import Input from '../components/Input';
import { registerUser } from '../api/authService';

export default function RegisterPage() {
  // Hook para nos permitir redirecionar o usuário
  const navigate = useNavigate();

  // Estado para armazenar os dados do formulário
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  // Estado para mensagens de erro
  const [error, setError] = useState('');

  // Função para atualizar o estado quando o usuário digita
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value,
    }));
  };

  // Função chamada quando o formulário é enviado
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // Previne o recarregamento da página
    setError(''); // Limpa erros anteriores

    try {
      // Chama nosso authService para fazer a requisição à API
      await registerUser(formData);
      
      // Se der certo, redireciona para a página de login
      navigate('/login');

    } catch (err: any) {
      // Se der erro, pega a mensagem do backend e mostra para o usuário
      setError(err.response?.data?.error || 'Ocorreu um erro. Tente novamente.');
    }
  };

  return (
    <div className="flex items-center justify-center h-full bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-xl">
        <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-800">Crie sua Conta</h2>
            <p className="mt-2 text-sm text-gray-600">Comece a organizar suas tarefas hoje mesmo.</p>
        </div>
        
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="name" className="text-sm font-medium text-gray-700">Nome</label>
            <Input
              id="name"
              name="name"
              type="text"
              required
              placeholder="Seu nome completo"
              value={formData.name}
              onChange={handleChange}
            />
          </div>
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

          {/* Mostra a mensagem de erro, se houver */}
          {error && <p className="text-sm text-center text-red-600">{error}</p>}

          <div>
            <Button type="submit">
              Cadastrar
            </Button>
          </div>
        </form>

        <p className="text-sm text-center text-gray-600">
          Já tem uma conta?{' '}
          <Link to="/login" className="font-medium text-blue-600 hover:underline">
            Faça o login
          </Link>
        </p>
      </div>
    </div>
  );
}