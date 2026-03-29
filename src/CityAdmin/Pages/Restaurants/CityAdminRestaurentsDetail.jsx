import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    MapPin, Star, Phone, Mail, Globe, Utensils, ChevronLeft, Edit, Trash2, Clock, Users
} from 'lucide-react';
import UpdateRestaurentModal from '../../Modals/RestaurentModals/UpdateRestaurentModal';
import DeleteRestaurentModal from '../../Modals/RestaurentModals/DeleteRestaurentModal';
import { getRestaurantById } from '../../../API/cityAdminService';

function CityAdminRestaurentsDetail() {
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [restaurant, setRestaurant] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { id } = useParams();

    // Fetch restaurant data on component mount
    useEffect(() => {
        if (id) {
            fetchRestaurantDetails();
        }
    }, [id]);

    const fetchRestaurantDetails = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await getRestaurantById(id);
            if (response.data.success) {
                setRestaurant(response.data.data.restaurant);
            } else {
                setError(response.data.message || 'Failed to fetch restaurant details');
            }
        } catch (error) {
            console.error('Error fetching restaurant details:', error);
            if (error.response?.status === 404) {
                setError('Restaurant not found');
            } else if (error.response?.status === 403) {
                setError('Access denied: You can only view restaurants in your assigned city');
            } else {
                setError('Failed to fetch restaurant details. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const getPriceLevelLabel = (priceLevel) => {
        switch (priceLevel) {
            case 'economic': return 'Economic';
            case 'moderate': return 'Moderate';
            case 'luxury': return 'Luxury';
            default: return 'Unknown';
        }
    };
    
    const getPriceColor = (priceLevel) => {
        switch (priceLevel) {
            case 'economic': return 'text-green-600 bg-green-100';
            case 'moderate': return 'text-yellow-600 bg-yellow-100';
            case 'luxury': return 'text-red-600 bg-red-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };

    const getCategoryColor = (categoryName) => {
        const colors = [
            'bg-blue-100 text-blue-800',
            'bg-green-100 text-green-800', 
            'bg-yellow-100 text-yellow-800',
            'bg-purple-100 text-purple-800',
            'bg-indigo-100 text-indigo-800',
            'bg-pink-100 text-pink-800'
        ];
        const index = (categoryName?.length || 0) % colors.length;
        return colors[index] || 'bg-gray-100 text-gray-800';
    };

    const handleUpdateSuccess = () => {
        setIsUpdateModalOpen(false);
        fetchRestaurantDetails(); // Refresh data after update
    };

    const handleDeleteSuccess = () => {
        setIsDeleteModalOpen(false);
        navigate('/cityAdmin/restaurants'); // Navigate back to list after delete
    };

    // Loading state
    if (loading) {
        return (
            <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen">
                <div className="p-6">
                    <div className="flex items-center justify-center h-64">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#171716] mx-auto mb-4"></div>
                            <p className="text-gray-600">Loading restaurant details...</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen">
                <div className="p-6">
                    <div className="flex items-center justify-center h-64">
                        <div className="text-center">
                            <p className="text-red-600 text-lg mb-4">{error}</p>
                            <button
                                onClick={() => navigate('/cityAdmin/restaurants')}
                                className="bg-[#171716] text-white px-4 py-2 rounded-lg hover:bg-[#2a2a2a] transition-colors"
                            >
                                Back to Restaurants
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // No restaurant found
    if (!restaurant) {
        return (
            <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen">
                <div className="p-6">
                    <div className="flex items-center justify-center h-64">
                        <div className="text-center">
                            <p className="text-gray-600 text-lg mb-4">Restaurant not found</p>
                            <button
                                onClick={() => navigate('/cityAdmin/restaurants')}
                                className="bg-[#171716] text-white px-4 py-2 rounded-lg hover:bg-[#2a2a2a] transition-colors"
                            >
                                Back to Restaurants
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-transparent lg:ml-[287px] min-h-screen">
            <UpdateRestaurentModal 
                isOpen={isUpdateModalOpen} 
                onClose={handleUpdateSuccess}
                restaurant={restaurant}
            />
            <DeleteRestaurentModal 
                isOpen={isDeleteModalOpen} 
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDeleteSuccess}
                restaurant={restaurant}
            />

            <div className="p-6">
                {/* Header with Back Button and Actions */}
                <div className="flex justify-between items-center mb-6">
                    <button
                        onClick={() => navigate('/cityAdmin/restaurants')}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                    >
                        <ChevronLeft className="w-5 h-5" />
                        <span>Back to Restaurants</span>
                    </button>

                    <div className="flex gap-3">
                        <button
                            onClick={() => setIsUpdateModalOpen(true)}
                            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            <Edit className="w-4 h-4" />
                            Edit
                        </button>
                        <button
                            onClick={() => setIsDeleteModalOpen(true)}
                            className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                        >
                            <Trash2 className="w-4 h-4" />
                            Delete
                        </button>
                    </div>
                </div>

                {/* Restaurant Details */}
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                    {/* Image Gallery */}
                    {restaurant.images && restaurant.images.length > 0 && (
                        <div className="relative">
                            <img
                                src={restaurant.images[selectedImageIndex]}
                                alt={restaurant.name}
                                className="w-full h-96 object-cover"
                            />
                            
                            {/* Image Navigation */}
                            {restaurant.images.length > 1 && (
                                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
                                    <div className="flex gap-2 bg-black/50 rounded-lg p-2">
                                        {restaurant.images.map((_, index) => (
                                            <button
                                                key={index}
                                                onClick={() => setSelectedImageIndex(index)}
                                                className={`w-3 h-3 rounded-full transition-all ${
                                                    index === selectedImageIndex
                                                        ? 'bg-white'
                                                        : 'bg-white/50 hover:bg-white/70'
                                                }`}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Category and Price Level Badges */}
                            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                                {restaurant.categories && restaurant.categories.length > 0 && (
                                    restaurant.categories.map((cat, index) => (
                                        <span key={cat.id || index} className={`px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(cat.name)}`}>
                                            {cat.name}
                                        </span>
                                    ))
                                )}
                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPriceColor(restaurant.priceLevel)}`}>
                                    {getPriceLevelLabel(restaurant.priceLevel)}
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Restaurant Information */}
                    <div className="p-8">
                        {/* Title and Rating */}
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                                    {restaurant.name}
                                </h1>
                                <div className="flex items-center gap-4 text-gray-600">
                                    <div className="flex items-center gap-1">
                                        <MapPin className="w-4 h-4" />
                                        <span>{restaurant.address}</span>
                                    </div>
                                    {restaurant.city && (
                                        <span>• {restaurant.city.name}</span>
                                    )}
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="flex items-center gap-1 text-[#000]">
                                    <Star className="w-5 h-5 fill-current" />
                                    <span className="text-xl font-bold">
                                        {restaurant.recommendationWeight || 0}
                                    </span>
                                </div>
                                <span className="text-sm text-gray-500">recommendation</span>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="mb-8">
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">About</h2>
                             {restaurant.shortDescription && (
                                <p className="text-gray-600 text-sm italic">
                                    {restaurant.shortDescription}
                                </p>
                            )}
                            <p className="text-gray-700 leading-relaxed mb-4">
                                {restaurant.description}
                            </p>
                           
                        </div>

                        {/* Restaurant Features Grid */}
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
                            {/* Categories */}
                            {restaurant.categories && restaurant.categories.length > 0 && (
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                        <Utensils className="w-5 h-5 text-[#000]" />
                                        Categories
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {restaurant.categories
                                            .sort((a, b) => {
                                                const orderA = a.RestaurantCategory?.displayOrder ?? 999;
                                                const orderB = b.RestaurantCategory?.displayOrder ?? 999;
                                                return orderA - orderB;
                                            })
                                            .map((cat, index) => (
                                                <span
                                                    key={cat.id || index}
                                                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                                                >
                                                    {cat.name}
                                                </span>
                                            ))}
                                    </div>
                                </div>
                            )}

                            {/* Travel Styles */}
                            {restaurant.travelStyles && restaurant.travelStyles.length > 0 && (
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                        <Users className="w-5 h-5 text-[#000]" />
                                        Travel Styles
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {restaurant.travelStyles.map((style, index) => (
                                            <span
                                                key={index}
                                                className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium capitalize"
                                            >
                                                {style}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Weekly Schedule */}
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                    <Clock className="w-5 h-5 text-[#000]" />
                                    Weekly Schedule
                                </h3>
                                {restaurant.weeklySchedule ? (
                                    <div className="space-y-2 text-sm">
                                        {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(day => (
                                            <div key={day} className="flex justify-between items-start">
                                                <span className="font-medium capitalize min-w-[100px]">{day}:</span>
                                                <span className="text-gray-600 text-right flex-1">
                                                    {restaurant.weeklySchedule[day]?.isOpen ? (
                                                        restaurant.weeklySchedule[day].periods.map((period, idx) => (
                                                            <div key={idx}>
                                                                {period.openTime} - {period.closeTime}
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <span className="text-gray-400">Closed</span>
                                                    )}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-600">Schedule not specified</p>
                                )}
                            </div>

                            {/* Seasonal Availability */}
                            {restaurant.seasonalAvailability && restaurant.seasonalAvailability.seasons && restaurant.seasonalAvailability.seasons.length > 0 && (
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-3">Seasonal Availability</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {restaurant.seasonalAvailability.seasons.map(season => (
                                            <span key={season} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm capitalize">
                                                {season}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Average Price */}
                            {restaurant.averagePrice && (
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-3">Average Price</h3>
                                    <p className="text-2xl font-bold text-[#000]">
                                        {restaurant.averagePrice} RON
                                    </p>
                                </div>
                            )}

                            {/* Features */}
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-3">Features</h3>
                                <div className="space-y-2 text-sm">
                                    {restaurant.isWheelchairAccessible && (
                                        <div className="flex items-center gap-2 text-green-600">
                                            <span>✓</span>
                                            <span>Wheelchair Accessible</span>
                                        </div>
                                    )}
                                    {restaurant.requiresReservation && (
                                        <div className="flex items-center gap-2 text-blue-600">
                                            <span>ℹ</span>
                                            <span>Reservation Required</span>
                                        </div>
                                    )}
                                    {!restaurant.isWheelchairAccessible && !restaurant.requiresReservation && (
                                        <p className="text-gray-500">No special features</p>
                                    )}
                                </div>
                            </div>

                            {/* Accessibility Info */}
                            {/* {restaurant.accessibilityInfo && (
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-3">Accessibility</h3>
                                    <p className="text-sm text-gray-600">{restaurant.accessibilityInfo}</p>
                                </div>
                            )} */}
                        </div>

                        {/* Contact Information */}
                        <div className="border-t pt-8">
                            <h2 className="text-xl font-semibold text-gray-900 mb-6">Contact Information</h2>
                            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {restaurant.phone && (
                                    <div className="flex items-center gap-3">
                                        <Phone className="w-5 h-5 text-[#000]" />
                                        <div>
                                            <p className="font-medium text-gray-900">Phone</p>
                                            <p className="text-gray-600">{restaurant.phone}</p>
                                        </div>
                                    </div>
                                )}

                                {restaurant.email && (
                                    <div className="flex items-center gap-3">
                                        <Mail className="w-5 h-5 text-[#000]" />
                                        <div>
                                            <p className="font-medium text-gray-900">Email</p>
                                            <p className="text-gray-600">{restaurant.email}</p>
                                        </div>
                                    </div>
                                )}

                                {restaurant.website && (
                                    <div className="flex items-center gap-3">
                                        <Globe className="w-5 h-5 text-[#000]" />
                                        <div>
                                            <p className="font-medium text-gray-900">Website</p>
                                            <a
                                                href={restaurant.website}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-[#000] hover:underline"
                                            >
                                                Visit Website
                                            </a>
                                        </div>
                                    </div>
                                )}

                                {restaurant.googleMapUrl && (
                                    <div className="flex items-center gap-3">
                                        <MapPin className="w-5 h-5 text-[#000]" />
                                        <div>
                                            <p className="font-medium text-gray-900">Location</p>
                                            <a
                                                href={restaurant.googleMapUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-[#000] hover:underline"
                                            >
                                                View on Maps
                                            </a>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CityAdminRestaurentsDetail;