import React, { useState, useMemo } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { Product } from '../../types';
import Button from '../common/Button';
import Input from '../common/Input';
import Modal from '../common/Modal';
import { PlusIcon, PencilIcon, TrashIcon } from '../icons/Icons';
import Card from '../common/Card';

const ProductForm: React.FC<{ product?: Product | null; onSave: (product: Product) => void; onCancel: () => void; }> = ({ product, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        code: product?.code || '',
        name: product?.name || '',
        price: (product?.price ?? 0).toString(),
        quantity: (product?.quantity ?? 0).toString(),
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ 
            id: product?.id || new Date().toISOString(), 
            code: formData.code,
            name: formData.name,
            price: parseFloat(formData.price) || 0,
            quantity: parseInt(formData.quantity, 10) || 0,
        });
    };

    const handleNumericFocus = (e: React.FocusEvent<HTMLInputElement>) => {
        if (e.target.value === '0') {
            setFormData(prev => ({ ...prev, [e.target.name]: '' }));
        }
    };

    const handleNumericBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        if (e.target.value === '') {
            setFormData(prev => ({ ...prev, [e.target.name]: '0' }));
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Código do Produto" name="code" value={formData.code} onChange={handleChange} required />
            <Input label="Nome do Produto" name="name" value={formData.name} onChange={handleChange} required />
            <Input 
                label="Valor de Venda" 
                name="price" 
                type="number" 
                step="0.01" 
                value={formData.price} 
                onChange={handleChange} 
                onFocus={handleNumericFocus}
                onBlur={handleNumericBlur}
                required 
            />
            <Input 
                label="Quantidade em Estoque" 
                name="quantity" 
                type="number" 
                value={formData.quantity} 
                onChange={handleChange} 
                onFocus={handleNumericFocus}
                onBlur={handleNumericBlur}
                required 
            />
            <div className="flex justify-end gap-4 pt-4">
                <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
                <Button type="submit">Salvar Produto</Button>
            </div>
        </form>
    );
};

const Products: React.FC = () => {
    const [products, setProducts] = useLocalStorage<Product[]>('products', []);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const handleSaveProduct = (product: Product) => {
        if (editingProduct) {
            setProducts(prev => prev.map(p => p.id === product.id ? product : p));
        } else {
            setProducts(prev => [...prev, product]);
        }
        setIsModalOpen(false);
        setEditingProduct(null);
    };

    const handleEdit = (product: Product) => {
        setEditingProduct(product);
        setIsModalOpen(true);
    };

    const handleDelete = (productId: string) => {
        if (window.confirm('Tem certeza que deseja excluir este produto?')) {
            setProducts(prev => prev.filter(p => p.id !== productId));
        }
    };

    const filteredProducts = useMemo(() =>
        products.filter(product =>
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.code.toLowerCase().includes(searchTerm.toLowerCase())
        ), [products, searchTerm]
    );
    
    const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

    const stockSummary = useMemo(() => {
        const productsInStock = products.filter(p => p.quantity > 0).sort((a, b) => a.name.localeCompare(b.name));
        const totalValue = productsInStock.reduce((sum, product) => sum + (product.price * product.quantity), 0);
        return { productsInStock, totalValue };
    }, [products]);

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-hnd-blue">Gerenciar Produtos</h1>
                <div className="flex gap-4">
                    <Button onClick={() => setIsSummaryModalOpen(true)} variant="secondary">
                        Resumo do Estoque
                    </Button>
                    <Button onClick={() => { setEditingProduct(null); setIsModalOpen(true); }}>
                        <PlusIcon />
                        Novo Produto
                    </Button>
                </div>
            </div>
            <Card>
                <Input
                    label="Buscar Produto"
                    id="search"
                    placeholder="Digite o nome ou código para buscar..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="mb-4"
                />
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-4 font-semibold">Código</th>
                                <th className="p-4 font-semibold">Nome</th>
                                <th className="p-4 font-semibold">Valor</th>
                                <th className="p-4 font-semibold">Estoque</th>
                                <th className="p-4 font-semibold">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProducts.map(product => (
                                <tr key={product.id} className="border-b hover:bg-gray-50">
                                    <td className="p-4">{product.code}</td>
                                    <td className="p-4">{product.name}</td>
                                    <td className="p-4">{formatCurrency(product.price)}</td>
                                    <td className="p-4">{product.quantity}</td>
                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            <Button variant="secondary" onClick={() => handleEdit(product)} className="p-2"><PencilIcon /></Button>
                                            <Button variant="danger" onClick={() => handleDelete(product.id)} className="p-2"><TrashIcon /></Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredProducts.length === 0 && <p className="text-center text-gray-500 py-8">Nenhum produto encontrado.</p>}
            </Card>
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingProduct ? 'Editar Produto' : 'Novo Produto'}
            >
                <ProductForm
                    product={editingProduct}
                    onSave={handleSaveProduct}
                    onCancel={() => { setIsModalOpen(false); setEditingProduct(null); }}
                />
            </Modal>
             <Modal
                isOpen={isSummaryModalOpen}
                onClose={() => setIsSummaryModalOpen(false)}
                title="Resumo do Estoque"
            >
                <div className="space-y-4">
                    <div className="overflow-y-auto max-h-[60vh]">
                         <table className="w-full text-left">
                            <thead className="bg-gray-100 sticky top-0">
                                <tr>
                                    <th className="p-3 font-semibold text-center">Qtd.</th>
                                    <th className="p-3 font-semibold">Produto</th>
                                    <th className="p-3 font-semibold text-right">Valor Unit.</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stockSummary.productsInStock.map(product => (
                                    <tr key={product.id} className="border-b">
                                        <td className="p-3 text-center text-gray-900">{product.quantity}</td>
                                        <td className="p-3 text-gray-900">{product.name}</td>
                                        <td className="p-3 text-right text-gray-900">{formatCurrency(product.price)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {stockSummary.productsInStock.length === 0 && (
                        <p className="text-center text-gray-500 py-4">Nenhum produto em estoque.</p>
                    )}
                    <div className="mt-4 pt-4 border-t text-right">
                        <h3 className="text-lg font-bold text-hnd-blue">
                            Valor Total do Estoque: {formatCurrency(stockSummary.totalValue)}
                        </h3>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default Products;