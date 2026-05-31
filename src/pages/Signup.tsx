import React from 'react';
import SignupForm from '../components/auth/SignupForm';

const Signup: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center px-4">
      <SignupForm />
    </div>
  );
};

export default Signup;
