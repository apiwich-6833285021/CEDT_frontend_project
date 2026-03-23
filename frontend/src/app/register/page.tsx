"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import userRegister from '@/libs/userRegister';

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [tel, setTel] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setError('');

    try {
      setIsLoading(true);
      const response = await userRegister(name, email, tel, password);
      alert("Registration Successful!");
      router.push('/login');
    } catch (error) {
      console.error('Registration error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-300 flex items-center justify-center p-5 pt-20">
      
      <div className="bg-white w-full max-w-sm rounded-[3rem] p-10 shadow-lg">
        <h1 className="text-3xl font-bold text-center mb-8 text-black">Register</h1>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          
          <input 
            type="text" 
            placeholder="Name" 
            required
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            className="w-full bg-[#dcdcdc] text-black px-6 py-3 rounded-full outline-none focus:ring-2 focus:ring-gray-400 placeholder-gray-500"
          />
          
          <input 
            type="email" 
            placeholder="Email" 
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-[#dcdcdc] text-black px-6 py-3 rounded-full outline-none focus:ring-2 focus:ring-gray-400 placeholder-gray-500"
          />
          
          <input 
            type="tel" 
            placeholder="Tel" 
            required
            value={tel}
            onChange={(e) => setTel(e.target.value)}
            className="w-full bg-[#dcdcdc] text-black px-6 py-3 rounded-full outline-none focus:ring-2 focus:ring-gray-400 placeholder-gray-500"
          />
          
          <input 
            type="password" 
            placeholder="Password" 
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-[#dcdcdc] text-black px-6 py-3 rounded-full outline-none focus:ring-2 focus:ring-gray-400 placeholder-gray-500"
          />

          <button 
            type="submit" 
            disabled={isLoading}
            className="mt-4 w-full bg-[#2a2a30] text-white font-semibold py-3 rounded-full hover:bg-black transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>

        </form>
      </div>
      
    </div>
  );
}