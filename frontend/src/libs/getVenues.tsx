export default async function getVenues(): Promise<VenueJson> {
    const response = await fetch('https://be-coop.vercel.app/api/v1/coops');
    if(!response.ok) {
        throw new Error('Failed to fetch coops');
    }
    return await response.json();
}
