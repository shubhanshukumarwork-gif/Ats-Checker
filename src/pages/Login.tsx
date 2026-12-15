import React from 'react';
import Navbar from '../components/common/Navbar';
import LoginForm from '../components/auth/LoginForm';

const Login: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#faf8f5]">
      <Navbar />
      <div className="min-h-screen pt-20 pb-12 flex items-center justify-center px-4">
        <LoginForm />
      </div>
    </div>
  );
};

export default Login;
