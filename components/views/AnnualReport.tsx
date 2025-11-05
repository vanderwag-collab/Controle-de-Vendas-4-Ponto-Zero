
import React, { useMemo, useState } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { Sale, Installment, DailyAction } from '../../types';
import Card from '../common/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';
import { exportToPdf } from '../../services/exportService';

declare const jspdf: any;

const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

const Reports: React.FC = () => {
    const [sales] = useLocalStorage<Sale[]>('sales', []);
    const [installments] = useLocalStorage<Installment[]>('installments', []);
    const [isActionsModalOpen, setIsActionsModalOpen] = useState(false);
    const [actionsStartDate, setActionsStartDate] = useState('');
    const [actionsEndDate, setActionsEndDate] = useState('');

    const reportData = useMemo(() => {
        const currentYear = new Date().getFullYear();
        const data = Array.from({ length: 12 }, (_, i) => ({
            month: new Date(currentYear, i).toLocaleString('pt-BR', { month: 'short' }),
            monthNum: i + 1,
            vendas: 0,
            recebido: 0,
            pendente: 0,
        }));

        sales.forEach(sale => {
            const saleDate = new Date(sale.date);
            if (saleDate.getFullYear() === currentYear) {
                const monthIndex = saleDate.getMonth();
                data[monthIndex].vendas += sale.total;
            }
        });

        installments.forEach(inst => {
            const dueDate = new Date(inst.dueDate);
            if (dueDate.getFullYear() === currentYear) {
                const monthIndex = dueDate.getMonth();
                if (inst.status === 'PAGO') {
                    data[monthIndex].recebido += inst.amount;
                } else {
                    data[monthIndex].pendente += inst.amount;
                }
            }
        });

        return data;
    }, [sales, installments]);
    
    const totalAnnualSales = useMemo(() => reportData.reduce((sum, month) => sum + month.vendas, 0), [reportData]);
    const totalAnnualReceived = useMemo(() => reportData.reduce((sum, month) => sum + month.recebido, 0), [reportData]);
    const totalAnnualPending = useMemo(() => reportData.reduce((sum, month) => sum + month.pendente, 0), [reportData]);
    
    const getDailyActionsReportData = () => {
        const actions: DailyAction[] = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('daily_actions_')) {
                try {
                    const items = JSON.parse(localStorage.getItem(key) || '[]');
                    if (Array.isArray(items)) {
                        actions.push(...items);
                    }
                } catch (e) {
                    console.error("Failed to parse daily actions from local storage", e);
                }
            }
        }

        const sDate = actionsStartDate ? new Date(actionsStartDate + 'T00:00:00') : null;
        const eDate = actionsEndDate ? new Date(actionsEndDate + 'T23:59:59') : null;
        
        return actions.filter(action => {
            const actionDate = new Date(action.date + 'T00:00:00');
            if (sDate && actionDate < sDate) return false;
            if (eDate && actionDate > eDate) return false;
            return true;
        }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime() || a.id - b.id);
    };

    const handleExportActions = async (format: 'pdf' | 'whatsapp') => {
        const actions = getDailyActionsReportData();
        if (actions.length === 0) {
            alert("Nenhuma ação encontrada para o período selecionado.");
            return;
        }

        const title = 'Acompanhamento das Ações Diárias';
        const headers = ['Data', 'Ação #', 'Observação'];
        const body = actions.map(a => [
            new Date(a.date + 'T00:00:00').toLocaleDateString('pt-BR'), 
            a.id.toString(),
            a.note
        ]);
        
        if (format === 'pdf') {
            exportToPdf(title, headers, body);
        } else if (format === 'whatsapp') {
             const { jsPDF } = jspdf;
             const doc = new jsPDF();
             doc.text(title, 14, 16);
             (doc as any).autoTable({ startY: 20, head: [headers], body, styles: { halign: 'left' }, headStyles: { fillColor: [0, 51, 102] } });
             
             const pdfBlob = doc.output('blob');
             const pdfFile = new File([pdfBlob], 'acompanhamento_acoes.pdf', { type: 'application/pdf' });
             
             if (navigator.share) {
                 try {
                     await navigator.share({
                         files: [pdfFile],
                         title: 'Acompanhamento das Ações Diárias',
                         text: 'Relatório de acompanhamento de ações diárias.'
                     });
                 } catch (error) {
                     console.error('Erro ao compartilhar:', error);
                     alert('O compartilhamento foi cancelado ou falhou.');
                 }
             } else {
                 alert('Seu navegador não suporta o compartilhamento de arquivos. O download do PDF será iniciado para que você possa compartilhar manualmente.');
                 doc.save('acompanhamento_acoes.pdf');
             }
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold text-hnd-blue mb-6">Relatórios</h1>
            <Card>
                <h2 className="text-xl font-bold text-hnd-blue mb-4">Desempenho de Vendas - {new Date().getFullYear()}</h2>
                <div style={{ width: '100%', height: 400 }}>
                    <ResponsiveContainer>
                        <BarChart data={reportData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis tickFormatter={(value) => formatCurrency(value as number)} />
                            <Tooltip formatter={(value) => formatCurrency(value as number)} />
                            <Legend />
                            <Bar dataKey="vendas" fill="#003366" name="Total Vendido" />
                            <Bar dataKey="recebido" fill="#22c55e" name="Total Recebido" />
                            <Bar dataKey="pendente" fill="#ef4444" name="Pendente" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                 <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                    <div className="p-4 bg-hnd-blue text-white rounded-lg">
                        <h3 className="font-semibold">Vendas no Ano</h3>
                        <p className="text-2xl font-bold">{formatCurrency(totalAnnualSales)}</p>
                    </div>
                     <div className="p-4 bg-green-500 text-white rounded-lg">
                        <h3 className="font-semibold">Recebido no Ano</h3>
                        <p className="text-2xl font-bold">{formatCurrency(totalAnnualReceived)}</p>
                    </div>
                     <div className="p-4 bg-red-500 text-white rounded-lg">
                        <h3 className="font-semibold">Pendente no Ano</h3>
                        <p className="text-2xl font-bold">{formatCurrency(totalAnnualPending)}</p>
                    </div>
                </div>
            </Card>
            <Card className="mt-6">
                <h2 className="text-xl font-bold text-hnd-blue mb-4">Acompanhamento das Ações Diárias</h2>
                <p className="text-gray-600 mb-4">Gere e compartilhe um relatório detalhado de suas ações diárias para um período específico.</p>
                <Button onClick={() => setIsActionsModalOpen(true)}>
                    Acompanhamento das Ações Diárias
                </Button>
            </Card>

            <Modal isOpen={isActionsModalOpen} onClose={() => setIsActionsModalOpen(false)} title="Acompanhamento das Ações Diárias">
                <div className="space-y-4">
                    <p>Selecione o período para gerar o relatório.</p>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input label="Data de Início" id="start-date" type="date" value={actionsStartDate} onChange={e => setActionsStartDate(e.target.value)} />
                        <Input label="Data de Fim" id="end-date" type="date" value={actionsEndDate} onChange={e => setActionsEndDate(e.target.value)} />
                    </div>
                    <div className="flex justify-end gap-4 pt-4">
                        <Button variant="secondary" onClick={() => handleExportActions('pdf')}>Exportar PDF</Button>
                        <Button onClick={() => handleExportActions('whatsapp')}>Compartilhar</Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default Reports;
