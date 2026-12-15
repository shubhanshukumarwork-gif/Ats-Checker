import React from 'react';
import clsx from 'clsx';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  padding?: 'sm' | 'md' | 'lg';
}

const Card: React.FC<CardProps> = ({
  children,
  className,
  hover = false,
  padding = 'md',
}) => {
  const paddings = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div
      className={clsx(
        'bg-white rounded-2xl border border-[#e6e0d4] shadow-[0_1px_3px_rgba(20,40,34,0.04)]',
        hover &&
          'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(20,40,34,0.08)] hover:border-[#cfd7d2]',
        paddings[padding],
        className
      )}
    >
      {children}
    </div>
  );
};

export default Card;
