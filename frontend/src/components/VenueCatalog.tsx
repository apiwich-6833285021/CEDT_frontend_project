import Card from "./Card";
import Link from "next/link";
import getVenues from "@/libs/getVenues";

export default async function VenueCatalog( {venuesJson}:{venuesJson: Promise<VenueJson>}){ 
    const venues = await getVenues();
    return(
        <>
            <div className="text-center text-lg text-gray-500 mb-8 font-medium">
                Explore {venues.count} venues in our catalog
            </div>
            
            <div style={{margin : "10px", display : "flex", flexDirection : "row",
                flexWrap : "wrap", justifyContent : "space-around", alignContent : "space-around"}}>
                {
                    venues.data.map((venue:VenueItem) =>
                        <Link key={venue.id} href={`/venue/${venue.id}`} className="w-1/5">
                            <Card venueName={venue.name} imgSrc={venue.picture}/>
                        </Link>
                    )
                }
                </div>
            </>
        );
}