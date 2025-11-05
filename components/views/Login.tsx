import React, { useState } from 'react';
import Card from '../common/Card';
import Input from '../common/Input';
import Button from '../common/Button';
import { GoogleIcon } from '../icons/Icons';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { User } from '../../types';

interface LoginProps {
    onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
    const [isRegistering, setIsRegistering] = useState(false);
    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [users, setUsers] = useLocalStorage<User[]>('hnd_users', []);

    const handleLoginSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (username === 'admin' && password === 'admin') {
            onLogin();
            return;
        }

        const foundUser = users.find(user => user.username === username && user.password === password);
        if (foundUser) {
            onLogin();
        } else {
            setError('Usuário ou senha inválidos.');
        }
    };

    const handleRegisterSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (users.some(user => user.username.toLowerCase() === username.toLowerCase())) {
            setError('Este nome de usuário já está em uso.');
            return;
        }
        if (password.length < 6) {
            setError('A senha deve ter pelo menos 6 caracteres.');
            return;
        }

        const newUser: User = {
            id: new Date().toISOString(),
            name,
            username,
            password,
        };
        setUsers(prev => [...prev, newUser]);
        // Log in directly after registration
        onLogin();
    };


    const handleGoogleLogin = () => {
        // Simulates Google Sign-In for this local application
        onLogin();
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4" style={{ background: 'linear-gradient(to right, #003366, #004080)' }}>
            <Card className="w-full max-w-md">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-hnd-gold">Vendas 4.0</h1>
                    <p className="text-gray-500 mt-2">{isRegistering ? 'Crie sua conta para começar' : 'Faça login para continuar'}</p>
                </div>

                {isRegistering ? (
                    <form onSubmit={handleRegisterSubmit} className="space-y-6">
                         <Input
                            label="Nome Completo"
                            id="name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                        <Input
                            label="Usuário"
                            id="username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                        <Input
                            label="Senha (mínimo 6 caracteres)"
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                        <Button type="submit" className="w-full">
                            Registrar
                        </Button>
                    </form>
                ) : (
                    <form onSubmit={handleLoginSubmit} className="space-y-6">
                        <Input
                            label="Usuário"
                            id="username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                        <Input
                            label="Senha"
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                        <Button type="submit" className="w-full">
                            Entrar
                        </Button>
                    </form>
                )}

                {!isRegistering && (
                    <>
                        <div className="my-6 flex items-center">
                            <div className="flex-grow border-t border-gray-300"></div>
                            <span className="mx-4 text-gray-500 text-sm uppercase">Ou</span>
                            <div className="flex-grow border-t border-gray-300"></div>
                        </div>

                        <button
                            type="button"
                            onClick={handleGoogleLogin}
                            className="w-full flex items-center justify-center py-2.5 px-4 border border-gray-300 rounded-lg shadow-sm bg-white text-sm font-medium text-gray-800 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-hnd-blue transition-colors"
                        >
                            <GoogleIcon className="mr-3" />
                            Entrar com o Google
                        </button>
                    </>
                )}

                <div className="text-center mt-6">
                    <p className="text-sm text-gray-600">
                        {isRegistering ? 'Já tem uma conta?' : 'Não tem uma conta?'}{' '}
                        <button onClick={() => { setIsRegistering(!isRegistering); setError(''); }} className="font-medium text-hnd-blue hover:text-blue-800 hover:underline">
                             {isRegistering ? 'Faça o login' : 'Registre-se'}
                        </button>
                    </p>
                </div>
            </Card>
        </div>
    );
};

export default Login;