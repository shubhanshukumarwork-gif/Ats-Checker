import React from 'react';
import Navbar from '../components/common/Navbar';
import ForgotPasswordForm from '../components/auth/ForgotPasswordForm';

const ForgotPassword: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#faf8f5]">
      <Navbar />
      <div className="min-h-screen pt-20 pb-12 flex items-center justify-center px-4">
        <ForgotPasswordForm />
      </div>
    </div>
  );
};

export default ForgotPassword;
