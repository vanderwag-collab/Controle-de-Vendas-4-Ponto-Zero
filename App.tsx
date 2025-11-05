import React, { useState, useCallback } from 'react';
import Login from './components/views/Login';
import Clients from './components/views/Clients';
import Products from './components/views/Products';
import Sale from './components/views/Sale';
import Reports from './components/views/AnnualReport';
import ExportReports from './components/views/ExportReports';
import DailyActions from './components/views/DailyActions';
import Observations from './components/views/Observations';
import SupportMaterials from './components/views/SupportMaterials';
import { UserIcon, ProductIcon, SaleIcon, DashboardIcon, ReportIcon, ExportIcon, LogoutIcon, ChecklistIcon, NoteIcon, LinkIcon } from './components/icons/Icons';
// FIX: Import the Dashboard component to resolve 'Cannot find name' error.
import Dashboard from './components/views/Dashboard';

export type View = 'DASHBOARD' | 'CLIENTS' | 'PRODUCTS' | 'SALE' | 'REPORTS' | 'EXPORT' | 'DAILY_ACTIONS' | 'OBSERVATIONS' | 'SUPPORT_MATERIALS';

const NavItem: React.FC<{ icon: React.ReactNode; label: string; isActive: boolean; onClick: () => void }> = ({ icon, label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`flex items-center w-full p-3 my-1 rounded-lg transition-colors duration-200 ${isActive ? 'bg-hnd-gold text-white' : 'text-gray-300 hover:bg-hnd-blue/50 hover:text-white'}`}
    >
        {icon}
        <span className="ml-4 font-semibold">{label}</span>
    </button>
);

const App: React.FC = () => {
    const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
    const [currentView, setCurrentView] = useState<View>('DASHBOARD');

    const handleLogin = useCallback(() => {
        setIsLoggedIn(true);
        setCurrentView('DASHBOARD');
    }, []);

    const handleLogout = useCallback(() => {
        setIsLoggedIn(false);
    }, []);

    if (!isLoggedIn) {
        return <Login onLogin={handleLogin} />;
    }

    const renderView = () => {
        switch (currentView) {
            case 'DASHBOARD':
                return <Dashboard />;
            case 'CLIENTS':
                return <Clients setCurrentView={setCurrentView} />;
            case 'PRODUCTS':
                return <Products />;
            case 'SALE':
                return <Sale />;
            case 'DAILY_ACTIONS':
                return <DailyActions />;
            case 'OBSERVATIONS':
                return <Observations />;
            case 'REPORTS':
                return <Reports />;
            case 'EXPORT':
                return <ExportReports />;
            case 'SUPPORT_MATERIALS':
                return <SupportMaterials />;
            default:
                return <Dashboard />;
        }
    };

    const navItems: { view: View; label: string; icon: React.ReactNode }[] = [
        { view: 'DASHBOARD', label: 'Painel', icon: <DashboardIcon /> },
        { view: 'CLIENTS', label: 'Clientes', icon: <UserIcon /> },
        { view: 'PRODUCTS', label: 'Produtos', icon: <ProductIcon /> },
        { view: 'SALE', label: 'Vender', icon: <SaleIcon /> },
        { view: 'DAILY_ACTIONS', label: 'Ações Diárias', icon: <ChecklistIcon /> },
        { view: 'OBSERVATIONS', label: 'Observações', icon: <NoteIcon /> },
        { view: 'SUPPORT_MATERIALS', label: 'Matérias de Apoio', icon: <LinkIcon /> },
        { view: 'REPORTS', label: 'Relatórios', icon: <ReportIcon /> },
        { view: 'EXPORT', label: 'Exportar', icon: <ExportIcon /> },
    ];
    
    return (
        <div className="flex h-screen bg-gray-100 font-sans">
            <aside className="w-64 bg-hnd-blue text-white flex flex-col p-4">
                <div className="text-center py-4 mb-6">
                    <h1 className="text-2xl font-bold text-hnd-gold">Vendas 4.0</h1>
                </div>
                <nav className="flex-grow">
                    {navItems.map(item => (
                        <NavItem
                            key={item.view}
                            label={item.label}
                            icon={item.icon}
                            isActive={currentView === item.view}
                            onClick={() => setCurrentView(item.view)}
                        />
                    ))}
                </nav>
                 <div className="mt-auto">
                     <button
                        onClick={handleLogout}
                        className="flex items-center w-full p-3 my-1 rounded-lg transition-colors duration-200 text-gray-300 hover:bg-red-500 hover:text-white"
                    >
                        <LogoutIcon />
                        <span className="ml-4 font-semibold">Sair</span>
                    </button>
                </div>
            </aside>
            <main className="flex-1 p-6 md:p-10 overflow-y-auto">
                {renderView()}
            </main>
        </div>
    );
};

export default App;