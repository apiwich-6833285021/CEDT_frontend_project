export default async function getVenue(id: string) {
    const response = await fetch(`https://be-coop.vercel.app/api/v1/coops/${id}`);
    
    if(!response.ok) {
        throw new Error('Failed to fetch venue');
    }
    return await response.json();
}