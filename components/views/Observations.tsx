import React, { useMemo } from 'react';
import { DailyAction } from '../../types';
import Card from '../common/Card';

const Observations: React.FC = () => {
    const allActions = useMemo(() => {
        const actions: DailyAction[] = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('daily_actions_')) {
                try {
                    const items = JSON.parse(localStorage.getItem(key) || '[]');
                    // FIX: Add defensive check to ensure items from localStorage is an array before spreading.
                    if (Array.isArray(items)) {
                        actions.push(...items);
                    }
                } catch (e) {
                    console.error("Failed to parse daily actions from local storage", e);
                }
            }
        }
        return actions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, []);

    const groupedActions = useMemo(() => {
        return allActions.reduce((acc, action) => {
            const date = action.date;
            if (!acc[date]) {
                acc[date] = [];
            }
            acc[date].push(action);
            return acc;
        }, {} as Record<string, DailyAction[]>);
    }, [allActions]);

    const formatDate = (dateString: string) => {
        const date = new Date(dateString + 'T00:00:00');
        return date.toLocaleDateString('pt-BR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-hnd-blue mb-6">Observações das Ações Diárias</h1>
            {Object.keys(groupedActions).length > 0 ? (
                <div className="space-y-6">
                    {/* FIX: Changed from Object.entries to Object.keys to avoid type inference issues with 'actions' being 'unknown'. */}
                    {Object.keys(groupedActions).map((date) => (
                        <Card key={date}>
                            <h2 className="text-xl font-bold text-hnd-blue mb-4 border-b pb-2">{formatDate(date)}</h2>
                            <ul className="space-y-3">
                                {groupedActions[date].sort((a,b) => a.id - b.id).map(action => (
                                    <li key={`${date}-${action.id}`} className="p-3 bg-gray-50 rounded-md">
                                        <p className="font-semibold text-gray-800">Ação #{action.id}:</p>
                                        <p className="text-gray-600 pl-2">{action.note}</p>
                                    </li>
                                ))}
                            </ul>
                        </Card>
                    ))}
                </div>
            ) : (
                <Card>
                    <p className="text-center text-gray-500 py-8">Nenhuma observação encontrada.</p>
                </Card>
            )}
        </div>
    );
};

export default Observations;