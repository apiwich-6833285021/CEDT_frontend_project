// ไฟล์ TopMenu.tsx

import TopMenuItem from './TopMenuItem';
import {getServerSession} from 'next-auth'
import {authOptions} from '../app/api/auth/[...nextauth]/authOptions';
import Link from 'next/link';
import Image from 'next/image';

export default async function TopMenu(){
    const session = await getServerSession(authOptions);
    
    return(
        <div className='h-[60px] bg-blue-900 fixed top-0 left-0 right-0 z-30 border-b border-blue-900 flex flex-row justify-between items-center px-6'>
            
            <div className='flex-1 flex items-center h-full pl-2'>
                <Link href="/" className="hover:opacity-80 transition-opacity">
                    <Image 
                        src="/img/home.png" 
                        alt="Home Logo" 
                        width={40}  
                        height={40} 
                        className="w-auto h-[30px] object-contain" 
                    />
                </Link>
            </div>

            <div className='flex-1 flex flex-row items-center justify-center h-full gap-8 text-white'>
                <TopMenuItem title='Reservation' pageRef='/booking'/>
                <TopMenuItem title='My Reservation' pageRef='/mybooking'/>
                {session?.user?.role === 'admin' && (
                    <TopMenuItem title='status' pageRef='/admin/reservations'/>
                )}
            </div>

            <div className='flex-1 flex flex-row justify-end items-center h-full gap-4 text-white'>
                {session ? (
                    
                    <Link href='/api/auth/signout' className='px-4 py-2 font-semibold text-sm'>
                        Sign-Out
                    </Link>
                ) : (
                    <>
                        <Link href='/login' className='px-4 py-2 font-semibold text-sm'>
                            Login
                        </Link>
                        <Link href='/register' className='px-5 py-2 bg-blue-600 rounded-md text-sm font-semibold hover:bg-blue-700 transition'>
                            Sign-up
                        </Link>
                    </>
                )}
            </div>
            
        </div>
    );
}