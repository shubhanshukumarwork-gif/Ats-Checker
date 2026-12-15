import React from 'react';
import clsx from 'clsx';

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  isLoading?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
}

const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  isLoading = false,
  onClick,
  type = 'button',
  className,
}) => {
  const baseStyles =
    'font-medium rounded-xl transition-all duration-150 inline-flex items-center justify-center cursor-pointer active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100';

  const variants = {
    primary:
      'bg-[#0f6b56] text-white hover:bg-[#0b5343] shadow-xs hover:shadow-sm disabled:opacity-50',
    secondary: 'bg-[#142822] text-white hover:bg-[#1f3b33] disabled:opacity-50',
    outline:
      'border border-[#cbd5cf] bg-white text-[#142822] hover:border-[#0f6b56] hover:bg-[#f2f8f5] disabled:opacity-50',
    ghost: 'text-[#4a5953] hover:bg-[#efeae0] hover:text-[#142822] disabled:opacity-50',
  };

  const sizes = {
    sm: 'px-3.5 py-2 text-sm',
    md: 'px-5 py-2.5 text-sm sm:text-base',
    lg: 'px-7 py-3.5 text-base',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={clsx(
        baseStyles,
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className
      )}
    >
      {isLoading ? (
        <>
          <svg
            className="animate-spin -ml-1 mr-2.5 h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          Working...
        </>
      ) : (
        children
      )}
    </button>
  );
};

export default Button;
