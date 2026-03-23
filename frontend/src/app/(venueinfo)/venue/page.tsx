import getVenues from "@/libs/getVenues";
import VenueCatalog from "@/components/VenueCatalog";

export default function CardPage(){
    const venues = getVenues();
    
    return(
        <main className="min-h-screen bg-slate-300 flex items-start justify-center p-5 pt-20 pb-10"> 
            <div className="w-full max-w p-10  min-h-[500px]">
                <h1 className="text-4xl font-bold text-center mb-5 text-black">Select Co-working space</h1>
                <VenueCatalog venuesJson={venues} />
            </div>
        </main>
    );
}