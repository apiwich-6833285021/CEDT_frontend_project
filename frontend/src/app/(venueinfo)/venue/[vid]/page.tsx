import Image from "next/image";
import getVenue from "@/libs/getVenue";

export default async function VenueDetailPage( {params} : {params: Promise<{vid:string}>}){
    const resolvedParams = await params;
    const venueJson = await getVenue(resolvedParams.vid);
    const venue = venueJson.data;

    return(
        <main className="min-h-screen bg-slate-300 pb-20">
            
            <div className="relative w-full h-[80vh] mb-10">
                <Image 
                    src={venue.picture}
                    alt={`${venue.name} Image`}
                    fill 
                    style={{ objectFit: 'cover' }}
                    priority 
                    className="shadow-md"
                />
            </div>

            <div className="w-full flex flex-col items-center px-5">
                <h1 className="text-4xl font-bold font-sans mb-8 text-black text-center">{venue.name}</h1>
                <div className="bg-white w-full max-w-4xl rounded-[3rem] p-10 shadow-lg text-left font-sans space-y-6">
                    
                    <h3 className="text-2xl font-bold mb-6 text-center text-gray-800 border-b pb-4">About this Co-working space</h3>
                    
                    {/* จัดรายละเอียดเป็น 2 คอลัมน์ */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-lg text-gray-700">
                        <div className="flex flex-col">
                            <span className="text-sm text-gray-400 font-semibold uppercase tracking-wide">Name</span>
                            <span className="font-medium text-black">{venue.name}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm text-gray-400 font-semibold uppercase tracking-wide">Address</span>
                            <span className="font-medium text-black">{venue.address}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm text-gray-400 font-semibold uppercase tracking-wide">District</span>
                            <span className="font-medium text-black">{venue.district}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm text-gray-400 font-semibold uppercase tracking-wide">Province</span>
                            <span className="font-medium text-black">{venue.province}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm text-gray-400 font-semibold uppercase tracking-wide">Postal Code</span>
                            <span className="font-medium text-black">{venue.postalcode}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm text-gray-400 font-semibold uppercase tracking-wide">Daily Rate</span>
                            <span className="font-medium text-black text-xl">${venue.dailyrate}</span>
                        </div>
                        <div className="flex flex-col md:col-span-2">
                            <span className="text-sm text-gray-400 font-semibold uppercase tracking-wide">Tel</span>
                            <span className="font-medium text-black">{venue.tel}</span>
                        </div>
                    </div>
                </div>
            </div>
            
        </main>
    );
}