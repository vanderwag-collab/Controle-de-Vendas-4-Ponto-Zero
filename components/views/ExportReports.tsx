
import React, { useState } from 'react';
import Card from '../common/Card';
import Button from '../common/Button';
import Input from '../common/Input';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { exportToExcel, exportToPdf } from '../../services/exportService';
import { Client, Product, Sale, Installment } from '../../types';

type ReportType = 'sales' | 'clients' | 'products' | 'receivables';

const ExportReports: React.FC = () => {
    const [reportType, setReportType] = useState<ReportType>('sales');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const [clients] = useLocalStorage<Client[]>('clients', []);
    const [products] = useLocalStorage<Product[]>('products', []);
    const [sales] = useLocalStorage<Sale[]>('sales', []);
    const [installments] = useLocalStorage<Installment[]>('installments', []);

    const handleExport = (format: 'pdf' | 'excel') => {
        let data: any[] = [];
        let headers: string[] = [];
        let title = '';

        const sDate = startDate ? new Date(startDate + 'T00:00:00') : null;
        const eDate = endDate ? new Date(endDate + 'T23:59:59') : null;

        switch (reportType) {
            case 'clients':
                title = 'Relatório de Clientes';
                headers = ['Nome', 'Celular', 'Aniversário', 'Endereço'];
                data = clients.map(c => [c.name, c.phone, c.birthday, c.address]);
                break;
            case 'products':
                title = 'Relatório de Produtos';
                headers = ['Código', 'Nome', 'Preço'];
                data = products.map(p => [p.code, p.name, p.price]);
                break;
            case 'sales':
                title = 'Relatório de Vendas';
                headers = ['Data', 'Cliente', 'Produtos', 'Total', 'Pagamento'];
                data = sales
                    .filter(s => {
                        const saleDate = new Date(s.date);
                        if(sDate && saleDate < sDate) return false;
                        if(eDate && saleDate > eDate) return false;
                        return true;
                    })
                    .map(s => [
                        new Date(s.date).toLocaleDateString('pt-BR'), 
                        s.clientName, 
                        s.items.map(i => `${i.quantity}x ${i.productName}`).join(', '),
                        s.total, 
                        s.paymentMethod
                    ]);
                break;
            case 'receivables':
                title = 'Relatório de Contas a Receber';
                headers = ['Cliente', 'Vencimento', 'Valor', 'Status'];
                data = installments
                     .filter(i => i.status === 'PENDENTE')
                     .filter(i => {
                        const dueDate = new Date(i.dueDate);
                        if(sDate && dueDate < sDate) return false;
                        if(eDate && dueDate > eDate) return false;
                        return true;
                    })
                    .map(i => [
                        i.clientName,
                        new Date(i.dueDate + 'T00:00:00').toLocaleDateString('pt-BR'),
                        i.amount,
                        i.status
                    ]);
                break;
        }

        if (format === 'pdf') {
            exportToPdf(title, headers, data);
        } else {
            exportToExcel(title, headers, data);
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold text-hnd-blue mb-6">Exportar Relatórios</h1>
            <Card>
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Relatório</label>
                        <select
                            value={reportType}
                            onChange={(e) => setReportType(e.target.value as ReportType)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                        >
                            <option value="sales">Vendas</option>
                            <option value="clients">Clientes</option>
                            <option value="products">Produtos</option>
                            <option value="receivables">Contas a Receber</option>
                        </select>
                    </div>

                    {(reportType === 'sales' || reportType === 'receivables') && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="Data de Início"
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                            />
                            <Input
                                label="Data de Fim"
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                            />
                        </div>
                    )}
                    
                    <div className="flex justify-end gap-4 pt-4">
                        <Button onClick={() => handleExport('pdf')} variant="secondary">Exportar para PDF</Button>
                        <Button onClick={() => handleExport('excel')}>Exportar para Excel</Button>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default ExportReports;
