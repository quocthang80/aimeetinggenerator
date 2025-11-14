
import React from 'react';

interface ActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    children: React.ReactNode;
}

const ActionButton: React.FC<ActionButtonProps> = ({ children, className, ...props }) => {
    return (
        <button
            className={`text-white font-bold py-3 px-6 rounded-lg shadow-md
                        transition duration-300 disabled:cursor-not-allowed
                        flex items-center justify-center ${className}`}
            {...props}
        >
            {children}
        </button>
    );
};

export default ActionButton;
