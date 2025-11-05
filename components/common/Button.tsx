
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    children: React.ReactNode;
    variant?: 'primary' | 'secondary' | 'danger';
    className?: string;
}

const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', className = '', ...props }) => {
    const baseClasses = "px-4 py-2 rounded-lg font-semibold text-white transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed";

    const variantClasses = {
        primary: 'bg-hnd-blue hover:bg-blue-800 focus:ring-hnd-blue',
        secondary: 'bg-gray-500 hover:bg-gray-600 focus:ring-gray-500',
        danger: 'bg-red-600 hover:bg-red-700 focus:ring-red-600',
    };

    return (
        <button className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...props}>
            {children}
        </button>
    );
};

export default Button;
