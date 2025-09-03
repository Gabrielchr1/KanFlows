// src/components/CreateSpaceModal.tsx
import React, { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import * as Switch from '@radix-ui/react-switch';
import { X } from 'lucide-react';
import { createSpace } from '../api/spaceService'; // Verifique se o caminho está correto
import Button from './Button';
import Input from './Input';
import IconPicker from './IconPicker';

interface CreateSpaceModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSpaceCreated: (newSpace: any) => void;
}

// VALORES INICIAIS para resetar o formulário
const INITIAL_STATE = {
    name: '',
    isPrivate: true,
    icon: 'Briefcase',
    iconColor: '#3b82f6',
};

export default function CreateSpaceModal({ isOpen, onClose, onSpaceCreated }: CreateSpaceModalProps) {
    // --- ESTADO UNIFICADO PARA O FLUXO DE MÚLTIPLOS PASSOS ---
    const [step, setStep] = useState(1);
    const [spaceDetails, setSpaceDetails] = useState(INITIAL_STATE);
    const [error, setError] = useState('');
    
    // Efeito para resetar o estado quando o modal for fechado
    useEffect(() => {
        if (!isOpen) {
            setTimeout(() => { // Pequeno delay para a animação de saída
                setStep(1);
                setSpaceDetails(INITIAL_STATE);
                setError('');
            }, 200);
        }
    }, [isOpen]);

    // --- FUNÇÕES DE LÓGICA DO FLUXO ---

    // PASSO 1 -> PASSO 2
    const handleNextStep = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!spaceDetails.name.trim()) {
            setError('O nome do espaço é obrigatório.');
            return;
        }
        setStep(2);
    };

    // PASSO 2 -> FINALIZAÇÃO
    const handleFinalizeCreation = async (template: 'initial' | 'project_management') => {
        setError('');
        try {
            const dataToSubmit = {
                ...spaceDetails,
                template: template,
            };
            const response = await createSpace(dataToSubmit);
            
            // Sucesso!
            onSpaceCreated(response.data);
            onClose();

        } catch (err) {
            console.error("Falha ao criar o espaço:", err);
            setError('Não foi possível criar o espaço. Tente novamente.');
            setStep(1); // Opcional: volta para o primeiro passo em caso de erro
        }
    };

    return (
        <Dialog.Root open={isOpen} onOpenChange={onClose}>
            <Dialog.Portal>
                <Dialog.Overlay className="bg-black/60 fixed inset-0 animate-in fade-in-0" />
                <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl w-full max-w-md p-6 animate-in fade-in-0 zoom-in-95">
                    
                    {/* RENDERIZAÇÃO CONDICIONAL BASEADA NO PASSO */}
                    
                    {step === 1 && (
                        <>
                            <Dialog.Title className="text-xl font-bold">Criar novo Espaço</Dialog.Title>
                            <Dialog.Description className="text-gray-500 mt-1">Espaços são onde seus quadros e projetos vivem.</Dialog.Description>
                            
                            <form onSubmit={handleNextStep} className="mt-6 space-y-4">
                                <div className="flex items-center space-x-3">
                                    <IconPicker 
                                        value={{ icon: spaceDetails.icon, color: spaceDetails.iconColor }} 
                                        onChange={(value) => setSpaceDetails(prev => ({ ...prev, icon: value.icon, iconColor: value.color }))} 
                                    />
                                    <Input 
                                        type="text" 
                                        placeholder="Nome do Espaço" 
                                        value={spaceDetails.name} 
                                        onChange={e => setSpaceDetails(prev => ({ ...prev, name: e.target.value }))} 
                                        required 
                                        className="flex-1" 
                                    />
                                </div>
                                
                                <div className="flex items-center justify-between bg-gray-100 p-3 rounded-lg">
                                    <div>
                                        <label htmlFor="private-switch" className="font-medium cursor-pointer">Tornar Privado</label>
                                        <p className="text-sm text-gray-500">Apenas membros convidados poderão ver.</p>
                                    </div>
                                    <Switch.Root 
                                        checked={spaceDetails.isPrivate} 
                                        onCheckedChange={checked => setSpaceDetails(prev => ({ ...prev, isPrivate: checked }))} 
                                        id="private-switch" 
                                        className="w-11 h-6 bg-gray-300 rounded-full relative data-[state=checked]:bg-blue-600 transition-colors"
                                    >
                                        <Switch.Thumb className="block w-5 h-5 bg-white rounded-full shadow-lg transform transition-transform duration-100 translate-x-0.5 data-[state=checked]:translate-x-[22px]" />
                                    </Switch.Root>
                                </div>
                                
                                {error && <p className="text-sm text-center text-red-600">{error}</p>}

                                <div className="flex justify-end space-x-3 pt-4">
                                    <Dialog.Close asChild><Button type="button" variant="secondary">Cancelar</Button></Dialog.Close>
                                    <Button type="submit">Próximo</Button>
                                </div>
                            </form>
                        </>
                    )}

                    {step === 2 && (
                         <>
                            <Dialog.Title className="text-xl font-bold">Defina seu fluxo de trabalho</Dialog.Title>
                            <Dialog.Description className="text-gray-500 mt-1">Escolha uma solução pré-configurada ou personalize como quiser.</Dialog.Description>
                            
                            <div className="mt-6 space-y-3">
                                <button onClick={() => handleFinalizeCreation('initial')} className="w-full text-left p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                                    <h3 className="font-semibold">Inicial</h3>
                                    <p className="text-sm text-gray-500">Comece com um quadro em branco, sem colunas definidas.</p>
                                </button>
                                <button onClick={() => handleFinalizeCreation('project_management')} className="w-full text-left p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                                    <h3 className="font-semibold">Gestão de Projetos</h3>
                                    <p className="text-sm text-gray-500">Cria um quadro com as colunas: Urgente, Em andamento, Parada e Finalizado.</p>
                                </button>
                            </div>
                            
                            <div className="flex justify-end pt-4">
                                 <Button type="button" variant="secondary" onClick={() => setStep(1)}>Voltar</Button>
                            </div>
                         </>
                    )}

                    <Dialog.Close asChild>
                        <button className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 rounded-full p-1"> <X className="h-6 w-6" /> </button>
                    </Dialog.Close>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}