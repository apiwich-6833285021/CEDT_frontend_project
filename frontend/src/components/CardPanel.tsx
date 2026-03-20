'use client'
import * as React from 'react';
import { useReducer } from "react";
import Card from "./Card";
import { Rating } from '@mui/material';
import Link from "next/link";

export default function CardPanel(){

    const compareReducer = ( compareMap:Map<string, number>, action:{type:string, venueName:string, rating:number})=>{
        switch(action.type){
            case 'add' : {
                const newMap = new Map (compareMap)
                newMap.set(action.venueName, action.rating)
                return newMap
            }
            case 'remove' : {
                const newMap = new Map (compareMap)
                newMap.delete(action.venueName)
                return newMap
            }
            default : return compareMap
        }
    }

    const initialMap = new Map<string, number>([
        ['The Bloom Pavilion', 0],
        ['Spark Space', 0],
        ['The Grand Table', 0]
    ]);

    const [compareMap, dispatchCompare] = useReducer(compareReducer, initialMap)

    const mockVenueRepo = [
        {vid : "001", name : "The Bloom Pavilion", image : "/img/bloom.jpg"},
        {vid : "002", name : "Spark Space", image : "/img/sparkspace.jpg"},
        {vid : "003", name : "The Grand Table", image : "/img/grandtable.jpg"}
    ];

    return(
        <div>
            <div style={{margin : "20px", display : "flex", flexDirection : "row",
            flexWrap : "wrap", justifyContent : "space-around", alignContent : "space-around"}}>
            {
                mockVenueRepo.map((venue) =>
                    <Link key={venue.vid} href={`/venue/${venue.vid}`} className="w-1/5">
                        <Card venueName={venue.name} imgSrc={venue.image}
                        onCompare={(venue: string, rating: number) => 
                        dispatchCompare({type: 'add', venueName: venue, rating: rating})}
                        />
                     </Link>
                )
            }
            </div>
            <div className="w-full text-xl font-medium px-5" >Venue List with Ratings : {compareMap.size}</div>
            {Array.from(compareMap).map( ( [venue, rating] )=>
                <div
                    className='px-7'
                    key={venue} 
                    data-testid={venue}
                    onClick={()=>dispatchCompare({type:'remove', venueName:venue, rating: rating})}>
                    {venue} : {rating}
                </div>)}
        </div>
    );
}