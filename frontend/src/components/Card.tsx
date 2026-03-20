'use client'
import { useState } from 'react';
import styles from './card.module.css'
import Image from 'next/image'
import InteractiveCard from './InteractiveCard';
import Rating from '@mui/material/Rating';
import { on } from 'events';

export default function Card({ venueName, imgSrc, onCompare} : { venueName : string, imgSrc : string, onCompare?:Function}){
    const [value, setValue] = useState<number | null>(0);

    return(
        <InteractiveCard contentName={ venueName }>
            <div className='w-full h-[70%] relative rounded-t-lg'>
                <Image src={imgSrc}
                alt='Place Picture'
                fill={true}
                className='object-cover rounded-t-lg'
                />
            </div>
            <div className='w-full h-[15%] font-sans font-medium text-taupe-700 text-lg p-[10px]' data-testid={venueName + " Name"}>
                {venueName}
            </div>
            {
                onCompare?
                <Rating
                className='w-full h-[15%] p-[10px]'
                name={venueName + " Rating"}
                id={venueName + " Rating"}
                data-testid ={venueName + " Rating"}
                value={value}
                onClick={(e)=>e.stopPropagation()}
                onChange={(event, newValue) => {
                    setValue(newValue);
                    onCompare(venueName, newValue ?? 0);
                }}
                /> : ' '
            }
            
        </InteractiveCard>
    );
}