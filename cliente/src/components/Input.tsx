// src/components/Input.tsx
import React from 'react';

// Usamos as props nativas de um input HTML para ter autocomplete e todos os benefícios
type InputProps = React.ComponentProps<'input'>;

export default function Input(props: InputProps) {
  return (
    <input
      {...props}
      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
    />
  );
}