import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Calendar, Users, DollarSign, Heart, Star, Utensils, Home, MapPinned } from 'lucide-react';
import { getUserFavorites } from '../../../API/sAdminService';

const UserFavorites = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [favorites, setFavorites] = useState({ 
        restaurants: [], 
        accommodations: [], 
        attractions: [], 
        itineraries: [] 
    });
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('restaurants'); // 'restaurants', 'accommodations', 'attractions', or 'itineraries'

    useEffect(() => {
        const fetchFavorites = async () => {
            try {
                setLoading(true);
                setError(null);

                const params = new URLSearchParams(location.search);
                const userId = params.get('userId');

                if (!userId) {
                    setError('User ID is required');
                    setLoading(false);
                    return;
                }

                const response = await getUserFavorites(userId);
                
                if (response.data && response.data.success) {
                    const { user: userData, favorites: favoritesData } = response.data.data;
                    setUser(userData);

                    // Separate by favorite type
                    const restaurants = favoritesData.filter(fav => fav.favoriteType === 'restaurant');
                    const accommodations = favoritesData.filter(fav => fav.favoriteType === 'accommodation');
                    const attractions = favoritesData.filter(fav => fav.favoriteType === 'attraction');
                    const itineraries = favoritesData.filter(fav => fav.favoriteType === 'itinerary');

                    setFavorites({ restaurants, accommodations, attractions, itineraries });
                } else {
                    setError('Failed to fetch favorites');
                }
            } catch (err) {
                console.error('Error fetching favorites:', err);
                setError('Failed to fetch user favorites');
            } finally {
                setLoading(false);
            }
        };

        fetchFavorites();
    }, [location.search]);

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getBudgetLabel = (budget) => {
        const budgetMap = {
            'budget': 'Budget Friendly',
            'moderate': 'Moderate',
            'luxury': 'Luxury'
        };
        return budgetMap[budget] || budget;
    };

    const getPriceLevelLabel = (priceLevel) => {
        const priceLevelMap = {
            'budget': 'Budget',
            'moderate': 'Moderate',
            'luxury': 'Luxury'
        };
        return priceLevelMap[priceLevel] || priceLevel;
    };

    const getTravelStyleLabel = (style) => {
        const styleMap = {
            'solo': 'Solo Travel',
            'couple': 'Couple',
            'family': 'Family',
            'friends': 'Friends'
        };
        return styleMap[style] || style;
    };

    if (loading) {
        return (
            <div className="lg:ml-[290px] p-4 md:p-6 ">
                <div className="max-w-7xl mx-auto">
                    {/* Loading Skeleton */}
                    <div className="animate-pulse">
                        <div className="h-8 bg-gray-200 rounded w-3/4 md:w-1/4 mb-4"></div>
                        <div className="h-24 bg-gray-200 rounded mb-6"></div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="h-64 bg-gray-200 rounded-lg"></div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="lg:ml-[290px] p-4 md:p-6 ">
                <div className="max-w-7xl mx-auto">
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm md:text-base">
                        {error}
                    </div>
                    <button
                        onClick={() => navigate(-1)}
                        className="mt-4 flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 text-sm md:text-base"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="lg:ml-[290px] p-4 md:p-6  bg-[#F4F8FC] min-h-screen">
            <div className=" mx-auto">
                {/* Header */}
                <div className="mb-4 md:mb-6">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-3 md:mb-4 text-sm md:text-base"
                    >
                        <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" />
                        Back
                    </button>

                    {/* User Info Card */}
                    {user && (
                        <div className="bg-white rounded-xl shadow-sm p-4 md:p-6 mb-4 md:mb-6">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 md:gap-4">
                                <div className="w-full">
                                    <h1 className="text-xl md:text-2xl font-semibold text-gray-900 break-words">
                                        {user.firstName} {user.lastName}'s Favorites
                                    </h1>
                                    <p className="text-sm md:text-base text-gray-500 mt-1 break-all">{user.email}</p>
                                    <div className="flex flex-wrap items-center gap-2 md:gap-4 mt-2">
                                        <span className="text-xs md:text-sm text-gray-600 flex items-center">
                                            <Heart className="w-3 h-3 md:w-4 md:h-4 inline mr-1" />
                                            {favorites.restaurants.length + favorites.accommodations.length + favorites.attractions.length + favorites.itineraries.length} Total Favorites
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tabs */}
                    <div className="flex gap-2 md:gap-4 border-b border-gray-200 overflow-x-auto scrollbar-hide">
                        <button
                            onClick={() => setActiveTab('restaurants')}
                            className={`pb-2 md:pb-3 px-3 md:px-4 font-medium transition-colors relative whitespace-nowrap text-sm md:text-base ${
                                activeTab === 'restaurants'
                                    ? 'text-blue-600'
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <span className="hidden sm:inline">Restaurants ({favorites.restaurants.length})</span>
                            <span className="sm:hidden">Restaurants</span>
                            {activeTab === 'restaurants' && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
                            )}
                        </button>
                        <button
                            onClick={() => setActiveTab('accommodations')}
                            className={`pb-2 md:pb-3 px-3 md:px-4 font-medium transition-colors relative whitespace-nowrap text-sm md:text-base ${
                                activeTab === 'accommodations'
                                    ? 'text-blue-600'
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <span className="hidden sm:inline">Accommodations ({favorites.accommodations.length})</span>
                            <span className="sm:hidden">Hotels</span>
                            {activeTab === 'accommodations' && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
                            )}
                        </button>
                        <button
                            onClick={() => setActiveTab('attractions')}
                            className={`pb-2 md:pb-3 px-3 md:px-4 font-medium transition-colors relative whitespace-nowrap text-sm md:text-base ${
                                activeTab === 'attractions'
                                    ? 'text-blue-600'
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <span className="hidden sm:inline">Attractions ({favorites.attractions.length})</span>
                            <span className="sm:hidden">Attractions</span>
                            {activeTab === 'attractions' && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
                            )}
                        </button>
                        <button
                            onClick={() => setActiveTab('itineraries')}
                            className={`pb-2 md:pb-3 px-3 md:px-4 font-medium transition-colors relative whitespace-nowrap text-sm md:text-base ${
                                activeTab === 'itineraries'
                                    ? 'text-blue-600'
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <span className="hidden sm:inline">Itineraries ({favorites.itineraries.length})</span>
                            <span className="sm:hidden">Trips</span>
                            {activeTab === 'itineraries' && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
                            )}
                        </button>
                    </div>
                </div>

                {/* Restaurants Tab */}
                {activeTab === 'restaurants' && (
                    <div>
                        {favorites.restaurants.length === 0 ? (
                            <div className="bg-white rounded-xl shadow-sm p-8 md:p-12 text-center">
                                <Utensils className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                                <h3 className="text-base md:text-lg font-medium text-gray-900 mb-2">No Favorite Restaurants</h3>
                                <p className="text-sm md:text-base text-gray-500">This user hasn't added any restaurants to favorites yet.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                                {favorites.restaurants.map((favorite) => (
                                    <div
                                        key={favorite.id}
                                        className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
                                    >
                                        {/* Restaurant Image */}
                                        {favorite.restaurant.images && favorite.restaurant.images.length > 0 ? (
                                            <img
                                                src={favorite.restaurant.images[0]}
                                                alt={favorite.restaurant.name}
                                                className="w-full h-48 object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-48 bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center">
                                                <Utensils className="w-16 h-16 text-white" />
                                            </div>
                                        )}

                                        {/* Restaurant Info */}
                                        <div className="p-5">
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <h3 className="text-xl font-semibold text-gray-900 mb-1">
                                                        {favorite.restaurant.name}
                                                    </h3>
                                                    <p className="text-gray-500 flex items-center gap-1 text-sm">
                                                        <MapPin className="w-4 h-4" />
                                                        {favorite.restaurant.address}
                                                    </p>
                                                </div>
                                                <Heart className="w-5 h-5 text-red-500 fill-current flex-shrink-0" />
                                            </div>

                                            {favorite.restaurant.shortDescription && (
                                                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                                    {favorite.restaurant.shortDescription}
                                                </p>
                                            )}

                                            <div className="flex items-center gap-2 mb-3">
                                                <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
                                                    {getPriceLevelLabel(favorite.restaurant.priceLevel)}
                                                </span>
                                                {favorite.restaurant.requiresReservation && (
                                                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                                                        Reservation Required
                                                    </span>
                                                )}
                                            </div>

                                            <div className="text-xs text-gray-400">
                                                Added on {formatDate(favorite.createdAt)}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Accommodations Tab */}
                {activeTab === 'accommodations' && (
                    <div>
                        {favorites.accommodations.length === 0 ? (
                            <div className="bg-white rounded-xl shadow-sm p-8 md:p-12 text-center">
                                <Home className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                                <h3 className="text-base md:text-lg font-medium text-gray-900 mb-2">No Favorite Accommodations</h3>
                                <p className="text-sm md:text-base text-gray-500">This user hasn't added any accommodations to favorites yet.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                                {favorites.accommodations.map((favorite) => (
                                    <div
                                        key={favorite.id}
                                        className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
                                    >
                                        {/* Accommodation Image */}
                                        {favorite.accommodation.images && favorite.accommodation.images.length > 0 ? (
                                            <img
                                                src={favorite.accommodation.images[0]}
                                                alt={favorite.accommodation.name}
                                                className="w-full h-48 object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-48 bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center">
                                                <Home className="w-16 h-16 text-white" />
                                            </div>
                                        )}

                                        {/* Accommodation Info */}
                                        <div className="p-5">
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <h3 className="text-xl font-semibold text-gray-900 mb-1">
                                                        {favorite.accommodation.name}
                                                    </h3>
                                                    <p className="text-gray-500 flex items-center gap-1 text-sm">
                                                        <MapPin className="w-4 h-4" />
                                                        {favorite.accommodation.address}
                                                    </p>
                                                </div>
                                                <Heart className="w-5 h-5 text-red-500 fill-current flex-shrink-0" />
                                            </div>

                                            {favorite.accommodation.shortDescription && (
                                                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                                    {favorite.accommodation.shortDescription}
                                                </p>
                                            )}

                                            <div className="flex items-center gap-2 mb-3 flex-wrap">
                                                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                                                    {getPriceLevelLabel(favorite.accommodation.priceLevel)}
                                                </span>
                                                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                                                    Max {favorite.accommodation.maxGuests} Guests
                                                </span>
                                            </div>

                                            {favorite.accommodation.amenities && favorite.accommodation.amenities.length > 0 && (
                                                <div className="mb-3">
                                                    <p className="text-xs text-gray-500 mb-1">Amenities:</p>
                                                    <div className="flex flex-wrap gap-1">
                                                        {favorite.accommodation.amenities.slice(0, 3).map((amenity, idx) => (
                                                            <span key={idx} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                                                {amenity}
                                                            </span>
                                                        ))}
                                                        {favorite.accommodation.amenities.length > 3 && (
                                                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                                                +{favorite.accommodation.amenities.length - 3} more
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            <div className="text-xs text-gray-400">
                                                Added on {formatDate(favorite.createdAt)}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Attractions Tab */}
                {activeTab === 'attractions' && (
                    <div>
                        {favorites.attractions.length === 0 ? (
                            <div className="bg-white rounded-xl shadow-sm p-8 md:p-12 text-center">
                                <MapPinned className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                                <h3 className="text-base md:text-lg font-medium text-gray-900 mb-2">No Favorite Attractions</h3>
                                <p className="text-sm md:text-base text-gray-500">This user hasn't added any attractions to favorites yet.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                                {favorites.attractions.map((favorite) => (
                                    <div
                                        key={favorite.id}
                                        className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
                                    >
                                        {/* Attraction Image */}
                                        {favorite.attraction.images && favorite.attraction.images.length > 0 ? (
                                            <img
                                                src={favorite.attraction.images[0]}
                                                alt={favorite.attraction.name}
                                                className="w-full h-48 object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-48 bg-gradient-to-br from-green-400 to-teal-500 flex items-center justify-center">
                                                <MapPinned className="w-16 h-16 text-white" />
                                            </div>
                                        )}

                                        {/* Attraction Info */}
                                        <div className="p-5">
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <h3 className="text-xl font-semibold text-gray-900 mb-1">
                                                        {favorite.attraction.name}
                                                    </h3>
                                                    <p className="text-gray-500 flex items-center gap-1 text-sm">
                                                        <MapPin className="w-4 h-4" />
                                                        {favorite.attraction.address}
                                                    </p>
                                                </div>
                                                <Heart className="w-5 h-5 text-red-500 fill-current flex-shrink-0" />
                                            </div>

                                            {favorite.attraction.shortDescription && (
                                                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                                    {favorite.attraction.shortDescription}
                                                </p>
                                            )}

                                            <div className="flex items-center gap-2 mb-3 flex-wrap">
                                                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                                                    {getPriceLevelLabel(favorite.attraction.priceLevel)}
                                                </span>
                                                {favorite.attraction.durationMinutes && (
                                                    <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                                                        {Math.floor(favorite.attraction.durationMinutes / 60)}h {favorite.attraction.durationMinutes % 60}m
                                                    </span>
                                                )}
                                            </div>

                                            <div className="text-xs text-gray-400">
                                                Added on {formatDate(favorite.createdAt)}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Itineraries Tab */}
                {activeTab === 'itineraries' && (
                    <div>
                        {favorites.itineraries.length === 0 ? (
                            <div className="bg-white rounded-xl shadow-sm p-8 md:p-12 text-center">
                                <Calendar className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
                                <h3 className="text-base md:text-lg font-medium text-gray-900 mb-2">No Favorite Itineraries</h3>
                                <p className="text-sm md:text-base text-gray-500">This user hasn't added any itineraries to favorites yet.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                                {favorites.itineraries.map((favorite) => (
                                    <div
                                        key={favorite.id}
                                        className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
                                    >
                                        {/* Itinerary Header */}
                                        <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-5 text-white">
                                            <div className="flex items-start justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    <MapPin className="w-5 h-5" />
                                                    <h3 className="text-lg font-semibold">
                                                        {favorite.itinerary.city.name}
                                                    </h3>
                                                </div>
                                                <Heart className="w-5 h-5 fill-current" />
                                            </div>
                                            <p className="text-blue-100 text-sm">
                                                {favorite.itinerary.city.country}
                                            </p>
                                        </div>

                                        {/* Itinerary Details */}
                                        <div className="p-5 space-y-3">
                                            <div className="flex items-center gap-2 text-gray-600">
                                                <Calendar className="w-4 h-4" />
                                                <span className="text-sm">
                                                    {formatDate(favorite.itinerary.startDate)} - {formatDate(favorite.itinerary.endDate)}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2 text-gray-600">
                                                <Users className="w-4 h-4" />
                                                <span className="text-sm">
                                                    {favorite.itinerary.numberOfTravelers} {favorite.itinerary.numberOfTravelers === 1 ? 'Traveler' : 'Travelers'}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                                                    {getBudgetLabel(favorite.itinerary.budget)}
                                                </span>
                                                <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                                                    {getTravelStyleLabel(favorite.itinerary.travelStyle)}
                                                </span>
                                            </div>

                                            <div className="pt-3 border-t">
                                                <button
                                                    onClick={() => navigate(`/sadmin/users/${user.id}/itineraries?itineraryId=${favorite.itinerary.id}`)}
                                                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                                                >
                                                    View Itinerary
                                                </button>
                                            </div>

                                            <div className="text-xs text-gray-400">
                                                Added on {formatDate(favorite.createdAt)}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserFavorites;
