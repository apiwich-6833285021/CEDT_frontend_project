'use client'
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image'
import { useSession } from 'next-auth/react'

export default function Banner(){
    const covers = ['/img/cover.jpg','/img/cover2.jpg','/img/cover3.jpg']
    const [index, setIndex] = useState(0)
    const router = useRouter()

    const {data:session} = useSession();

    return(
        <div className="relative h-screen w-full cursor-pointer" onClick={() => {setIndex(index+1)}}>
            
            <Image src={covers[index%3]}
                alt='cover'
                fill={true}
                priority
                objectFit='cover'
                className="z-0"
            />
            
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 z-10">
                <div className="text-center text-white mb-8">
                    <h1 className='text-6xl font-bold font-sans drop-shadow-lg mb-4'>Co-Working Space</h1>
                    <h3 className='text-2xl font-sans drop-shadow-md'>Discover and book the perfect space in just a few clicks</h3>
                </div>

                <button 
                    className="bg-[#2a2a30] text-white font-semibold py-4 px-8 rounded-full hover:bg-black transition shadow-lg text-lg z-30"
                    onClick={(e) => {
                        e.stopPropagation(); 
                        router.push('/venue');
                    }}
                >
                    Select Your Co-working space
                </button>
            </div>

            {session?.user?.name ? (
                <div className="absolute z-30 bottom-10 left-1/2 -translate-x-1/2 font-semibold text-white text-2xl drop-shadow-md pointer-events-none">
                    Welcome, {session.user.name}!
                </div>
            ) : null}
            
        </div>
    );
}