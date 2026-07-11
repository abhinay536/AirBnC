import FavoriteList from "../components/properties/FavoriteList";
import { getUserId } from "../lib/actions";

const MyFavoritesPage = async () => {
    const userId = await getUserId();

    if (!userId) {
        return (
            <main className="max-w-[1500px] mx-auto px-6 py-12">
                <p>You need to be authenticated to view your favorites.</p>
            </main>
        )
    }

    return (
        <main className="max-w-[1500px] mx-auto px-6 pb-12">
            <h1 className="my-6 text-2xl font-bold">My Favorites</h1>
            
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
                <FavoriteList userId={userId} />
            </div>
        </main>
    )
}

export default MyFavoritesPage;
