import React from 'react';
import Navbar from '../components/common/Navbar';
import SignupForm from '../components/auth/SignupForm';

const Signup: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#faf8f5]">
      <Navbar />
      <div className="min-h-screen pt-20 pb-12 flex items-center justify-center px-4">
        <SignupForm />
      </div>
    </div>
  );
};

export default Signup;
