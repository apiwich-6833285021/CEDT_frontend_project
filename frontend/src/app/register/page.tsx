"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [tel, setTel] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); 

    const payload = {
      name: name,
      tel: tel,
      email: email,
      password: password,
      role: "user"
    };

    try {
      // 4. ยิง API ไปที่ Backend (อย่าลืมเปลี่ยน URL ให้เป็นพอร์ตของ Backend คุณนะครับ)
      // ตัวอย่างสมมติว่า Backend รันอยู่ที่พอร์ต 5000
      const response = await fetch('http://localhost:5000/api/v1/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        alert("Registration Successful!");
        router.push('/api/auth/signin'); // ถ้าสำเร็จให้เด้งไปหน้า Login
      } else {
        // กรณีฝั่ง Backend ส่ง Error กลับมา (เช่น อีเมลซ้ำ)
        const errorData = await response.json();
        alert(`Registration failed: ${errorData.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      alert("Something went wrong. Please try again later.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-300 flex items-center justify-center p-5 pt-20">
      
      <div className="bg-white w-full max-w-sm rounded-[3rem] p-10 shadow-lg">
        <h1 className="text-3xl font-bold text-center mb-8 text-black">Register</h1>
        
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
            className="mt-4 w-full bg-[#2a2a30] text-white font-semibold py-3 rounded-full hover:bg-black transition"
          >
            Create Account
          </button>

        </form>
      </div>
      
    </div>
  );
}