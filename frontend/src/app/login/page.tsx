"use client";

import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const res = await signIn("credentials", {
      email: email,
      password: password,
      redirect: false,
    });

    if (res?.error) {
      setError("Invalid email or password");
    } else {
      router.push("/");
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen bg-slate-300 flex items-center justify-center p-5 pt-20">
      <div className="bg-white w-full max-w-sm rounded-[3rem] p-10 shadow-lg text-center">
        
        <h1 className="text-3xl font-bold text-center mb-8 text-black">Log in</h1>
        
        {error && <p className="text-red-500 font-bold text-sm mb-4">{error}</p>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <input 
            type="email" 
            placeholder="Email" 
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
            className="mt-4 w-full bg-[#2a2a30] text-white font-semibold py-3 rounded-full hover:bg-black transition"
          >
            Login
          </button>
        </form>

        <div className="mt-8 text-gray-500 text-sm">
          Don't have an account?{' '}
          <Link href="/register" className="text-gray-800 font-semibold underline underline-offset-2 hover:text-black">
            Register
          </Link>
        </div>

      </div>
    </div>
  );
}