import React, { useState, useMemo } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { Client, Installment } from '../../types';
import Button from '../common/Button';
import Input from '../common/Input';
import Modal from '../common/Modal';
import { PlusIcon, PencilIcon, TrashIcon, CheckCircleIcon, WhatsAppIcon } from '../icons/Icons';
import Card from '../common/Card';
import { View } from '../../App';

const ClientForm: React.FC<{ client?: Client | null; onSave: (client: Client) => void; onCancel: () => void; }> = ({ client, onSave, onCancel }) => {
    const [formData, setFormData] = useState<Omit<Client, 'id'>>({
        name: client?.name || '',
        phone: client?.phone || '',
        birthday: client?.birthday || '',
        address: client?.address || ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ id: client?.id || new Date().toISOString(), ...formData });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Nome" name="name" value={formData.name} onChange={handleChange} required />
            <Input label="Celular" name="phone" value={formData.phone} onChange={handleChange} required />
            <Input label="Data de Aniversário" name="birthday" type="date" value={formData.birthday} onChange={handleChange} />
            <Input label="Endereço" name="address" value={formData.address} onChange={handleChange} />
            <div className="flex justify-end gap-4 pt-4">
                <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
                <Button type="submit">Salvar Cliente</Button>
            </div>
        </form>
    );
};

const ReceivablesModal: React.FC<{
    client: Client;
    installments: Installment[];
    onClose: () => void;
    onMarkAsPaid: (installmentId: string) => void;
}> = ({ client, installments, onClose, onMarkAsPaid }) => {
    const pendingInstallments = useMemo(() =>
        installments.filter(inst => inst.clientId === client.id && inst.status === 'PENDENTE').sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()),
        [installments, client.id]
    );
    
    const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    const formatDate = (dateString: string) => new Date(dateString + 'T00:00:00').toLocaleDateString('pt-BR');

    return (
        <Modal isOpen={true} onClose={onClose} title={`Receber de ${client.name}`}>
            {pendingInstallments.length > 0 ? (
                <ul className="space-y-4">
                    {pendingInstallments.map(inst => (
                        <li key={inst.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div>
                                <p className="font-semibold text-gray-800">Parcela {inst.installmentNumber}/{inst.totalInstallments}</p>
                                <p className="text-gray-600"><span className="font-bold">{formatCurrency(inst.amount)}</span> - Vencimento: {formatDate(inst.dueDate)}</p>
                            </div>
                            <Button onClick={() => onMarkAsPaid(inst.id)} className="mt-2 sm:mt-0 bg-green-500 hover:bg-green-600 focus:ring-green-500">
                                <CheckCircleIcon className="mr-2 h-5 w-5" />
                                Marcar como recebido
                            </Button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-gray-500 text-center py-4">Nenhuma parcela pendente para este cliente.</p>
            )}
        </Modal>
    );
};

const Clients: React.FC<{ setCurrentView: (view: View) => void }> = ({ setCurrentView }) => {
    const [clients, setClients] = useLocalStorage<Client[]>('clients', []);
    const [installments, setInstallments] = useLocalStorage<Installment[]>('installments', []);
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [editingClient, setEditingClient] = useState<Client | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [receivingClient, setReceivingClient] = useState<Client | null>(null);

    const handleSaveClient = (client: Client) => {
        if (editingClient) {
            setClients(prev => prev.map(c => c.id === client.id ? client : c));
        } else {
            setClients(prev => [...prev, client]);
        }
        setIsFormModalOpen(false);
        setEditingClient(null);
    };

    const handleEdit = (client: Client) => {
        setEditingClient(client);
        setIsFormModalOpen(true);
    };

    const handleDelete = (clientId: string) => {
        if (window.confirm('Tem certeza que deseja excluir este cliente?')) {
            setClients(prev => prev.filter(c => c.id !== clientId));
        }
    };

    const handleMarkInstallmentAsPaid = (installmentId: string) => {
        setInstallments(prev =>
            prev.map(inst =>
                inst.id === installmentId ? { ...inst, status: 'PAGO', paidDate: new Date().toISOString().split('T')[0] } : inst
            )
        );
    };

    const handleWhatsApp = (phone: string) => {
        const cleanPhone = phone.replace(/\D/g, '');
        const whatsappUrl = `https://wa.me/55${cleanPhone}`; 
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    };

    const handleBuy = (clientId: string) => {
        localStorage.setItem('preselectedClientIdForSale', clientId);
        setCurrentView('SALE');
    };

    const filteredClients = useMemo(() =>
        clients.filter(client =>
            client.name.toLowerCase().includes(searchTerm.toLowerCase())
        ).sort((a,b) => a.name.localeCompare(b.name)),
    [clients, searchTerm]);

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-hnd-blue">Gerenciar Clientes</h1>
                <Button onClick={() => { setEditingClient(null); setIsFormModalOpen(true); }}>
                    <PlusIcon />
                    Novo Cliente
                </Button>
            </div>
            
            <Card className="mb-6 bg-hnd-blue text-white">
                <h2 className="text-lg font-semibold">Total de Clientes Cadastrados</h2>
                <p className="text-3xl font-bold">{clients.length}</p>
            </Card>

            <Card className="mb-6">
                <Input
                    label="Buscar Cliente"
                    id="search"
                    placeholder="Digite o nome para buscar..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </Card>

            <Card>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-4 font-semibold">Nome</th>
                                <th className="p-4 font-semibold">Celular</th>
                                <th className="p-4 font-semibold text-center">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredClients.map(client => (
                                <tr key={client.id} className="border-b hover:bg-gray-50">
                                    <td className="p-4 align-middle">
                                        <p className="font-bold text-lg text-hnd-blue">{client.name}</p>
                                    </td>
                                    <td className="p-4 align-middle text-gray-700">{client.phone}</td>
                                    <td className="p-4 align-middle">
                                        <div className="flex justify-center items-center gap-2 flex-wrap">
                                            <Button onClick={() => handleBuy(client.id)} className="px-2 py-1 text-xs">Comprar</Button>
                                            <Button onClick={() => setReceivingClient(client)} variant="secondary" className="px-2 py-1 text-xs">Receber</Button>
                                            <Button onClick={() => handleWhatsApp(client.phone)} className="bg-green-500 hover:bg-green-600 focus:ring-green-500 px-2 py-1 text-xs"><WhatsAppIcon/>WhatsApp</Button>
                                            <Button variant="secondary" onClick={() => handleEdit(client)} className="p-2 h-8 w-8"><PencilIcon /></Button>
                                            <Button variant="danger" onClick={() => handleDelete(client.id)} className="p-2 h-8 w-8"><TrashIcon /></Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                 {filteredClients.length === 0 && <p className="text-center text-gray-500 py-8">Nenhum cliente encontrado.</p>}
            </Card>
            
            <Modal
                isOpen={isFormModalOpen}
                onClose={() => setIsFormModalOpen(false)}
                title={editingClient ? 'Editar Cliente' : 'Novo Cliente'}
            >
                <ClientForm
                    client={editingClient}
                    onSave={handleSaveClient}
                    onCancel={() => { setIsFormModalOpen(false); setEditingClient(null); }}
                />
            </Modal>

            {receivingClient && (
                <ReceivablesModal 
                    client={receivingClient}
                    installments={installments}
                    onClose={() => setReceivingClient(null)}
                    onMarkAsPaid={handleMarkInstallmentAsPaid}
                />
            )}
        </div>
    );
};

export default Clients;