// src/components/Button.tsx
import React from 'react';

// 1. ATUALIZANDO AS PROPS
// Dizemos que nosso botão aceita todas as props de um botão normal,
// MAIS a nossa prop opcional 'variant'.
interface ButtonProps extends React.ComponentProps<'button'> {
  variant?: 'primary' | 'secondary';
}

export default function Button({ variant = 'primary', ...props }: ButtonProps) {
  // 2. SEPARANDO OS ESTILOS
  
  // Estilos que TODOS os botões terão, independente da cor.
  const baseStyles = 'w-full px-4 py-2 font-semibold rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition disabled:opacity-50';

  // Estilos específicos para cada variante.
  const variantStyles = {
    primary: 'text-white bg-blue-600 hover:bg-blue-700 focus:ring-blue-500',
    secondary: 'text-gray-800 bg-gray-200 hover:bg-gray-300 focus:ring-gray-400', // <-- Nossa nova variante!
  };
  
  // 3. APLICANDO OS ESTILOS DINAMICAMENTE
  // Juntamos os estilos base com o estilo da variante escolhida.
  // Também adicionamos props.className para caso você queira passar mais classes de fora.
  const finalClassName = `${baseStyles} ${variantStyles[variant]} ${props.className || ''}`;

  return (
    <button
      {...props} // Passa todas as outras props (onClick, type, etc.)
      className={finalClassName}
    />
  );
}