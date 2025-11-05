
import React, { useState, useMemo } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { DailyAction } from '../../types';
import Card from '../common/Card';
import Button from '../common/Button';
import Modal from '../common/Modal';

const DailyActions: React.FC = () => {
    const today = new Date().toISOString().split('T')[0];
    const [actions, setActions] = useLocalStorage<DailyAction[]>(`daily_actions_${today}`, []);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentActionId, setCurrentActionId] = useState<number | null>(null);
    const [note, setNote] = useState('');

    const completedActions = useMemo(() => new Set(actions.map(a => a.id)), [actions]);

    const handleButtonClick = (id: number) => {
        const existingAction = actions.find(a => a.id === id);
        setNote(existingAction?.note || '');
        setCurrentActionId(id);
        setIsModalOpen(true);
    };

    const handleSaveNote = () => {
        if (currentActionId === null || !note.trim()) return;

        setActions(prev => {
            const existing = prev.find(a => a.id === currentActionId);
            if (existing) {
                return prev.map(a => a.id === currentActionId ? { ...a, note } : a);
            }
            return [...prev, { id: currentActionId, note, date: today }];
        });

        setIsModalOpen(false);
        setNote('');
        setCurrentActionId(null);
    };

    const completionPercentage = useMemo(() => {
        return completedActions.size * 10;
    }, [completedActions]);

    return (
        <div>
            <h1 className="text-3xl font-bold text-hnd-blue mb-6">Ações Diárias</h1>
            <Card className="mb-6">
                <h2 className="text-xl font-bold text-hnd-blue mb-2">Progresso de Hoje</h2>
                <div className="w-full bg-gray-200 rounded-full h-4">
                    <div
                        className="bg-green-500 h-4 rounded-full transition-all duration-500"
                        style={{ width: `${completionPercentage}%` }}
                    ></div>
                </div>
                <p className="text-center font-semibold mt-2 text-gray-700">
                    Hoje você realizou {completionPercentage}% das ações diárias.
                </p>
            </Card>

            <Card>
                <h2 className="text-xl font-bold text-hnd-blue mb-4">Marque suas ações concluídas</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                    {Array.from({ length: 10 }, (_, i) => i + 1).map(id => (
                        <button
                            key={id}
                            onClick={() => handleButtonClick(id)}
                            className={`p-4 h-24 flex items-center justify-center text-2xl font-bold text-white rounded-lg shadow-md transition-transform transform hover:scale-105 ${
                                completedActions.has(id) ? 'bg-green-500' : 'bg-red-500'
                            }`}
                        >
                            {id}
                        </button>
                    ))}
                </div>
            </Card>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={`Observação da Ação #${currentActionId}`}
            >
                <div className="space-y-4">
                    <textarea
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        rows={4}
                        className="w-full p-2 border border-gray-300 rounded-md"
                        placeholder="Escreva sua observação aqui..."
                    />
                    <div className="flex justify-end gap-4">
                        <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
                        <Button onClick={handleSaveNote}>Salvar</Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default DailyActions;
