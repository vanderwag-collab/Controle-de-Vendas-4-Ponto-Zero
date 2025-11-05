
import React, { useState, useMemo } from 'react';
import Card from '../common/Card';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { Product, Sale, Installment } from '../../types';
import Button from '../common/Button';
import { CheckCircleIcon } from '../icons/Icons';

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

const StatCard: React.FC<{ title: string; value: string; color: string }> = ({ title, value, color }) => (
    <Card className={`text-white ${color}`}>
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="text-3xl font-bold mt-2">{value}</p>
    </Card>
);

const Dashboard: React.FC = () => {
    const [products] = useLocalStorage<Product[]>('products', []);
    const [sales] = useLocalStorage<Sale[]>('sales', []);
    const [installments, setInstallments] = useLocalStorage<Installment[]>('installments', []);
    
    const now = new Date();
    const [currentMonth, setCurrentMonth] = useState(now.getMonth() + 1);
    const [currentYear, setCurrentYear] = useState(now.getFullYear());

    const totalStockValue = useMemo(() => {
        return products.reduce((sum, product) => sum + product.price, 0);
    }, [products]);

    const totalMonthlySales = useMemo(() => {
        return sales
            .filter(sale => {
                const saleDate = new Date(sale.date);
                return saleDate.getMonth() + 1 === currentMonth && saleDate.getFullYear() === currentYear;
            })
            .reduce((sum, sale) => sum + sale.total, 0);
    }, [sales, currentMonth, currentYear]);

    const totalReceivable = useMemo(() => {
        return installments
            .filter(inst => inst.status === 'PENDENTE')
            .reduce((sum, inst) => sum + inst.amount, 0);
    }, [installments]);
    
    const today = new Date().toISOString().split('T')[0];
    const dueToday = useMemo(() => {
        return installments.filter(inst => inst.dueDate === today && inst.status === 'PENDENTE');
    }, [installments, today]);

    const handleMarkAsReceived = (installmentId: string) => {
        setInstallments(prev =>
            prev.map(inst =>
                inst.id === installmentId ? { ...inst, status: 'PAGO', paidDate: new Date().toISOString().split('T')[0] } : inst
            )
        );
    };
    
    const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setCurrentMonth(Number(e.target.value));
    };

    const handleYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setCurrentYear(Number(e.target.value));
    };

    return (
        <div>
            <h1 className="text-3xl font-bold text-hnd-blue mb-6">Painel de Controle</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                <StatCard title="Valor Total do Estoque" value={formatCurrency(totalStockValue)} color="bg-blue-500" />
                <StatCard title="Total a Receber" value={formatCurrency(totalReceivable)} color="bg-yellow-500" />
                <Card className="bg-green-500 text-white">
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="text-lg font-semibold">Vendas Mensais</h3>
                        <div className="flex gap-2">
                             <select value={currentMonth} onChange={handleMonthChange} className="bg-green-600 text-white rounded p-1 text-sm">
                                {Array.from({ length: 12 }, (_, i) => i + 1).map(month => <option key={month} value={month}>{new Date(0, month - 1).toLocaleString('pt-BR', { month: 'short' })}</option>)}
                            </select>
                            <input type="number" value={currentYear} onChange={handleYearChange} className="bg-green-600 text-white rounded p-1 w-20 text-sm"/>
                        </div>
                    </div>
                    <p className="text-3xl font-bold">{formatCurrency(totalMonthlySales)}</p>
                </Card>
            </div>
            
            <Card className="border-2 border-red-500">
                <h2 className="text-2xl font-bold text-red-600 mb-4">💰 A receber hoje: {dueToday.length}</h2>
                {dueToday.length > 0 ? (
                     <ul className="space-y-4">
                        {dueToday.map(inst => (
                            <li key={inst.id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div>
                                    <p className="font-bold text-hnd-blue">{inst.clientName}</p>
                                    <p className="text-gray-600">Parcela {inst.installmentNumber}/{inst.totalInstallments} - <span className="font-semibold">{formatCurrency(inst.amount)}</span></p>
                                </div>
                                <Button onClick={() => handleMarkAsReceived(inst.id)} className="mt-2 md:mt-0 bg-green-500 hover:bg-green-600 focus:ring-green-500">
                                    <CheckCircleIcon className="mr-2 h-5 w-5" />
                                    Marcar como recebido
                                </Button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-gray-500">Nenhum recebimento para hoje.</p>
                )}
            </Card>
        </div>
    );
};

export default Dashboard;
