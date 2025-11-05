
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { Client, Product, SaleItem, Sale as SaleType, Installment, PaymentMethod } from '../../types';
import Card from '../common/Card';
import Button from '../common/Button';
import Input from '../common/Input';
import { TrashIcon } from '../icons/Icons';

const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

const Sale: React.FC = () => {
    const [clients] = useLocalStorage<Client[]>('clients', []);
    const [products, setProducts] = useLocalStorage<Product[]>('products', []);
    const [sales, setSales] = useLocalStorage<SaleType[]>('sales', []);
    const [installments, setInstallments] = useLocalStorage<Installment[]>('installments', []);

    const [searchTerm, setSearchTerm] = useState('');
    const [cart, setCart] = useState<SaleItem[]>([]);
    const [selectedClientId, setSelectedClientId] = useState<string>('');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('PIX');
    const [installmentData, setInstallmentData] = useState<{ count: number; dueDates: string[] }>({ count: 1, dueDates: [new Date().toISOString().split('T')[0]] });

    useEffect(() => {
        const preselectedId = localStorage.getItem('preselectedClientIdForSale');
        if (preselectedId) {
            setSelectedClientId(preselectedId);
            localStorage.removeItem('preselectedClientIdForSale');
        }
    }, []);

    const filteredProducts = useMemo(() =>
        searchTerm ? products.filter(p =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.code.toLowerCase().includes(searchTerm.toLowerCase())
        ) : [],
    [products, searchTerm]);

    const addToCart = useCallback((product: Product) => {
        const productInStock = products.find(p => p.id === product.id);
        if (!productInStock || productInStock.quantity <= 0) {
            alert('Produto fora de estoque.');
            return;
        }

        setCart(prev => {
            const existingItem = prev.find(item => item.productId === product.id);
            const currentQuantityInCart = existingItem ? existingItem.quantity : 0;
            
            if (currentQuantityInCart >= productInStock.quantity) {
                alert('Não há mais estoque disponível para este produto.');
                return prev;
            }

            if (existingItem) {
                return prev.map(item => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item);
            }
            return [...prev, { productId: product.id, productName: product.name, quantity: 1, unitPrice: product.price }];
        });
    }, [products]);

    const updateQuantity = (productId: string, quantity: number) => {
        const productInStock = products.find(p => p.id === productId);
        if (!productInStock) return;

        if (quantity < 1) {
             removeFromCart(productId);
             return;
        }

        if (quantity > productInStock.quantity) {
            alert(`Estoque máximo para este produto é ${productInStock.quantity}.`);
            setCart(prev => prev.map(item => item.productId === productId ? { ...item, quantity: productInStock.quantity } : item));
            return;
        }

        setCart(prev => prev.map(item => item.productId === productId ? { ...item, quantity } : item));
    };

    const removeFromCart = (productId: string) => {
        setCart(prev => prev.filter(item => item.productId !== productId));
    };

    const cartTotal = useMemo(() => cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0), [cart]);

    const handleInstallmentCountChange = (count: number) => {
        if (count < 1 || count > 5) return;
        const newDueDates = Array.from({ length: count }, (_, i) => {
            const date = new Date();
            date.setMonth(date.getMonth() + i + 1);
            return date.toISOString().split('T')[0];
        });
        setInstallmentData({ count, dueDates: newDueDates });
    };

    const handleDueDateChange = (index: number, date: string) => {
        const newDueDates = [...installmentData.dueDates];
        newDueDates[index] = date;
        setInstallmentData(prev => ({ ...prev, dueDates: newDueDates }));
    };

    const handleCloseSale = () => {
        if (!selectedClientId || cart.length === 0) {
            alert('Selecione um cliente e adicione produtos ao carrinho.');
            return;
        }

        const selectedClient = clients.find(c => c.id === selectedClientId);
        if(!selectedClient) return;

        // Deduct from stock
        const newProducts = [...products];
        let stockSufficient = true;
        cart.forEach(item => {
            const productIndex = newProducts.findIndex(p => p.id === item.productId);
            if (productIndex > -1) {
                if(newProducts[productIndex].quantity >= item.quantity) {
                    newProducts[productIndex].quantity -= item.quantity;
                } else {
                    stockSufficient = false;
                }
            } else {
                 stockSufficient = false;
            }
        });

        if (!stockSufficient) {
            alert('Erro: Estoque insuficiente para um ou mais itens no carrinho.');
            return;
        }


        const newSaleId = new Date().toISOString();
        const newSale: SaleType = {
            id: newSaleId,
            clientId: selectedClientId,
            clientName: selectedClient.name,
            items: cart,
            total: cartTotal,
            paymentMethod,
            date: new Date().toISOString().split('T')[0]
        };
        setSales(prev => [...prev, newSale]);

        if (paymentMethod === 'PARCELADO') {
            const installmentAmount = cartTotal / installmentData.count;
            const newInstallments: Installment[] = installmentData.dueDates.map((dueDate, i) => ({
                id: `${newSaleId}-inst-${i + 1}`,
                saleId: newSaleId,
                clientId: selectedClientId,
                clientName: selectedClient.name,
                installmentNumber: i + 1,
                totalInstallments: installmentData.count,
                amount: installmentAmount,
                dueDate,
                status: 'PENDENTE',
            }));
            setInstallments(prev => [...prev, ...newInstallments]);
        }

        setProducts(newProducts);

        // Reset state
        setCart([]);
        setSearchTerm('');
        setSelectedClientId('');
        setPaymentMethod('PIX');
        setInstallmentData({ count: 1, dueDates: [new Date().toISOString().split('T')[0]] });
        alert('Venda finalizada com sucesso!');
    };


    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
                <h1 className="text-3xl font-bold text-hnd-blue mb-6">Realizar Venda</h1>
                <Card>
                    <Input
                        label="Buscar Produto por nome ou código"
                        id="product-search"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    {searchTerm && (
                        <div className="mt-4 border rounded-md max-h-60 overflow-y-auto">
                            {filteredProducts.length > 0 ? (
                                filteredProducts.map(p => (
                                    <div key={p.id} className="flex justify-between items-center p-3 hover:bg-gray-100 border-b">
                                        <span>{p.name} ({p.code}) - {formatCurrency(p.price)} <span className="text-sm text-gray-500">(Estoque: {p.quantity})</span></span>
                                        <Button onClick={() => addToCart(p)} disabled={p.quantity <= 0}>
                                            {p.quantity > 0 ? 'Adicionar' : 'Esgotado'}
                                        </Button>
                                    </div>
                                ))
                            ) : (<p className="p-3 text-gray-500">Nenhum produto encontrado.</p>)}
                        </div>
                    )}
                </Card>
                 <Card className="mt-6">
                    <h2 className="text-xl font-bold text-hnd-blue mb-4">Carrinho</h2>
                    <div className="space-y-4">
                        {cart.map(item => (
                            <div key={item.productId} className="flex justify-between items-center p-2 bg-gray-50 rounded-md">
                                <div className="flex-1">
                                    <p className="font-semibold">{item.productName}</p>
                                    <p className="text-sm text-gray-600">{formatCurrency(item.unitPrice)}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                     <Input label="" id={`qty-${item.productId}`} type="number" value={item.quantity} onChange={e => updateQuantity(item.productId, parseInt(e.target.value, 10))} className="w-16 text-center" />
                                    <p className="w-24 text-right font-semibold">{formatCurrency(item.unitPrice * item.quantity)}</p>
                                    <Button variant="danger" className="p-2" onClick={() => removeFromCart(item.productId)}><TrashIcon /></Button>
                                </div>
                            </div>
                        ))}
                    </div>
                    {cart.length === 0 && <p className="text-gray-500">O carrinho está vazio.</p>}
                </Card>
            </div>

            <div>
                 <h2 className="text-2xl font-bold text-hnd-blue mb-6 invisible lg:visible">Resumo</h2>
                <Card>
                    <h3 className="text-xl font-bold text-hnd-blue mb-4">Total: {formatCurrency(cartTotal)}</h3>
                    
                    <div className="space-y-4">
                         <div>
                            <label htmlFor="client-select" className="block text-sm font-medium text-gray-700 mb-1">Cliente</label>
                            <select id="client-select" value={selectedClientId} onChange={e => setSelectedClientId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-hnd-blue focus:border-hnd-blue sm:text-sm">
                                <option value="">Selecione um cliente</option>
                                {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        
                        <div>
                            <label htmlFor="payment-method" className="block text-sm font-medium text-gray-700 mb-1">Forma de Pagamento</label>
                            <select id="payment-method" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value as PaymentMethod)} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-hnd-blue focus:border-hnd-blue sm:text-sm">
                                <option value="PIX">PIX</option>
                                <option value="DINHEIRO">Dinheiro</option>
                                <option value="CRÉDITO">Crédito</option>
                                <option value="DÉBITO">Débito</option>
                                <option value="PARCELADO">Parcelado</option>
                            </select>
                        </div>

                        {paymentMethod === 'PARCELADO' && (
                            <div>
                                <Input
                                    label="Número de Parcelas (até 5)"
                                    id="installments"
                                    type="number"
                                    min="1"
                                    max="5"
                                    value={installmentData.count}
                                    onChange={e => handleInstallmentCountChange(parseInt(e.target.value, 10))}
                                />
                                <div className="space-y-2 mt-2">
                                    {installmentData.dueDates.map((date, i) => (
                                        <Input
                                            key={i}
                                            label={`Vencimento Parcela ${i + 1}`}
                                            id={`due-date-${i}`}
                                            type="date"
                                            value={date}
                                            onChange={e => handleDueDateChange(i, e.target.value)}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                        
                        <Button className="w-full" onClick={handleCloseSale} disabled={!selectedClientId || cart.length === 0}>
                            Fechar Venda
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default Sale;
