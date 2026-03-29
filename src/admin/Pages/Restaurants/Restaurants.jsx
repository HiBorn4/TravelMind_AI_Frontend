import React, { useState, useEffect } from 'react';
import { MapPin, Star, Plus, Clock, Users, ChevronDown, MoreVertical, Pencil, Trash, Download, Power } from "lucide-react";
import { Link } from 'react-router-dom';
import { motion } from "framer-motion";
import DeleteModal from '../../Modals/DeleteModal';
import UpdateRestaurantModal from '../../Modals/RestaurantModals/UpdateRestaurantModal';
import Search from "../CityAdmins/assets/search.png";
import { getRestaurants, deleteRestaurant, getCities, getCategory, toggleRestaurantStatus } from '../../../API/sAdminService';
import DeleteRestaurentModal from '../../../CityAdmin/Modals/RestaurentModals/DeleteRestaurentModal';

function Restaurants() {
    const [restaurants, setRestaurants] = useState([]);
    const [cities, setCities] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [selectedCity, setSelectedCity] = useState("All Cities");
    const [selectedCityId, setSelectedCityId] = useState(null);
    const [selectedStatus, setSelectedStatus] = useState("All");
    const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
    const [deleteModal, setDeleteModal] = useState(false);
    const [updateModal, setUpdateModal] = useState(false);
    const [openMenuIndex, setOpenMenuIndex] = useState(null);
    const [selectedRestaurant, setSelectedRestaurant] = useState(null);

    // Fetch initial data on component mount
    useEffect(() => {
        fetchInitialData();
    }, []);

    // Debounce search term
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 500);

        return () => clearTimeout(timer);
    }, [searchTerm]);

    // Fetch restaurants when filters change
    useEffect(() => {
        fetchRestaurants();
    }, [debouncedSearchTerm, selectedCityId, selectedCategory, selectedStatus]);

    const fetchInitialData = async () => {
        try {
            const [citiesResponse, categoriesResponse] = await Promise.all([
                getCities(true),
                getCategory()
            ]);

            if (citiesResponse.data.success) {
                setCities([{ id: null, name: "All Cities" }, ...citiesResponse.data.data.cities]);
            }

            if (categoriesResponse.data.success) {
                const restaurantCategories = categoriesResponse.data.data.categories
                    .filter(cat => cat.type === 'restaurant')
                    .map(cat => ({ id: cat.id, name: cat.name }));
                setCategories([{ id: null, name: "All" }, ...restaurantCategories]);
            }
        } catch (error) {
            console.error('Error fetching initial data:', error);
            setError('Failed to load initial data');
        }
    };

    const fetchRestaurants = async () => {
        setLoading(true);
        setError('');
        
        try {
            const params = {};
            if (debouncedSearchTerm) params.search = debouncedSearchTerm;
            if (selectedCityId) params.cityId = selectedCityId;
            if (selectedCategory !== "All") {
                const categoryObj = categories.find(cat => cat.name === selectedCategory);
                if (categoryObj?.id) params.categoryId = categoryObj.id;
            }
            if (selectedStatus !== "All") {
                params.isActive = selectedStatus === "Active";
            }
            params.sortBy = 'name';
            params.sortOrder = 'ASC';

            const response = await getRestaurants(params);
            
            if (response.data.success) {
                setRestaurants(response.data.data.restaurants || []);
            } else {
                setError(response.data.message || 'Failed to fetch restaurants');
            }
        } catch (error) {
            console.error('Error fetching restaurants:', error);
            setError('Failed to fetch restaurants. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleCategoryFilter = (categoryName) => {
        setSelectedCategory(categoryName);
    };

    const handleCityFilter = (cityName, cityId) => {
        setSelectedCity(cityName);
        setSelectedCityId(cityId);
        setIsCityDropdownOpen(false);
    };

    const getPriceLevelColor = (priceLevel) => {
        switch(priceLevel?.toLowerCase()) {
            case 'economic': return 'bg-green-100 text-green-800';
            case 'moderate': return 'bg-yellow-100 text-yellow-800';
            case 'luxury': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getCategoryColor = (categoryName) => {
        switch(categoryName?.toLowerCase()) {
            case 'fast food': return 'bg-orange-100 text-orange-800';
            case 'fine dining': return 'bg-purple-100 text-purple-800';
            case 'casual dining': return 'bg-blue-100 text-blue-800';
            case 'cafe': return 'bg-green-100 text-green-800';
            case 'bar': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const openUpdateModal = (restaurant) => {
        setSelectedRestaurant(restaurant);
        setUpdateModal(true);
        setOpenMenuIndex(null);
    };

    const openDeleteModal = (restaurant) => {
        setSelectedRestaurant(restaurant);
        setDeleteModal(true);
        setOpenMenuIndex(null);
    };

   const handleDelete = async () => {
        setDeleteModal(false);
        fetchRestaurants(); // Refresh the list after deletion
    };

    const handleUpdate = () => {
        fetchRestaurants(); // Refresh the list after update
        setUpdateModal(false);
        setSelectedRestaurant(null);
    };

    const handleToggleStatus = async (restaurant) => {
        try {
            const response = await toggleRestaurantStatus(restaurant.id);
            if (response.data.success) {
                // Refresh the list
                await fetchRestaurants();
            }
        } catch (error) {
            console.error('Error toggling restaurant status:', error);
            setError('Failed to toggle restaurant status');
        }
        setOpenMenuIndex(null);
    };

    return (
        <div className="bg-transparent lg:ml-[287px] min-h-screen">
            <div className="md:px-6 md:py-4 p-4">
                {/* Error State */}
                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                        <div className="flex justify-between items-center">
                            <span>{error}</span>
                            <button
                                onClick={fetchRestaurants}
                                className="ml-4 bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                            >
                                Retry
                            </button>
                        </div>
                    </div>
                )}

                {/* Header with Search, Filter and CSV Download */}
                <div className="w-full flex flex-col md:flex-row gap-3 justify-between items-center mb-6">
                    <div className="w-full md:w-2/3">
                        <div className="relative">
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={handleSearch}
                                className="bg-white text-black border outline-none border-[#E6E6E8] h-[50px] w-full rounded-lg pl-3 pr-11"
                                placeholder="Search restaurants by name, city, or cuisine..."
                            />
                            <img
                                src={Search}
                                alt="Search Icon"
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 w-[18px] opacity-70"
                            />
                        </div>
                    </div>
                    
                    <div className="flex gap-3 w-full md:w-auto">
                        {/* CSV Download Button */}
                        <button className="bg-[#EAF892] text-black px-4 py-2 rounded-lg h-[50px] flex items-center gap-2 transition-colors whitespace-nowrap">
                            <Download size={18} />
                            Download CSV
                        </button>
                        
                        {/* City Filter Dropdown */}
                        <div className="relative w-full md:w-[200px]">
                        <button
                            onClick={() => setIsCityDropdownOpen(!isCityDropdownOpen)}
                            className="bg-white text-black border border-[#E6E6E8] h-[50px] w-full rounded-lg pl-3 pr-10 text-left flex items-center justify-between"
                        >
                            <span className="text-sm">{selectedCity}</span>
                            <ChevronDown className={`w-4 h-4 transition-transform ${isCityDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>
                        
                        {isCityDropdownOpen && (
                            <div className="absolute top-12 left-0 right-0 bg-white border border-[#E6E6E8] rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                                {cities.map((city) => (
                                    <button
                                        key={city.id || 'all'}
                                        onClick={() => handleCityFilter(city.name, city.id)}
                                        className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 ${
                                            selectedCity === city.name ? 'bg-gray-100 text-[#171716] font-medium' : 'text-gray-700'
                                        }`}
                                    >
                                        {city.name}
                                    </button>
                                ))}
                            </div>
                        )}
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="mb-6 flex items-center gap-4 flex-wrap">
                    {/* Category Filter */}
                    <div className="flex flex-wrap gap-2">
                        {categories.map(category => (
                            <button
                                key={category.id || 'all'}
                                onClick={() => handleCategoryFilter(category.name)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                    selectedCategory === category.name
                                        ? 'bg-[#171716] text-white'
                                        : 'bg-white text-gray-700 hover:bg-gray-100'
                                }`}
                            >
                                {category.name}
                            </button>
                        ))}
                    </div>

                    {/* Status Filter Dropdown */}
                    <div className="relative">
                        <select
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className="px-4 py-2 rounded-lg text-sm font-medium bg-white text-gray-700 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#171716] cursor-pointer"
                        >
                            <option value="All">All Status</option>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>
                </div>

                {/* Loading indicator - Skeleton Cards */}
                {loading && (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {[...Array(6)].map((_, index) => (
                            <div
                                key={index}
                                className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-200 flex flex-col animate-pulse"
                            >
                                {/* Image Skeleton */}
                                <div className="relative">
                                    <div className="w-full h-48 bg-gray-200"></div>

                                    {/* Category Badges Skeleton */}
                                    <div className="absolute top-3 left-3 flex gap-2">
                                        <div className="h-6 w-20 bg-gray-300 rounded-full"></div>
                                        <div className="h-6 w-16 bg-gray-300 rounded-full"></div>
                                    </div>

                                    {/* Menu Button Skeleton */}
                                    <div className="absolute top-3 right-3">
                                        <div className="w-9 h-9 bg-gray-300 rounded-full"></div>
                                    </div>

                                    {/* Price Level Badge Skeleton */}
                                    <div className="absolute bottom-3 left-3">
                                        <div className="h-6 w-20 bg-gray-300 rounded-full"></div>
                                    </div>
                                </div>

                                {/* Content Skeleton */}
                                <div className="p-5 flex-1 flex flex-col">
                                    {/* Title Skeleton */}
                                    <div className="h-6 w-3/4 bg-gray-200 rounded mb-2"></div>

                                    {/* Description Skeleton */}
                                    <div className="space-y-2 mb-3">
                                        <div className="h-4 w-full bg-gray-200 rounded"></div>
                                        <div className="h-4 w-5/6 bg-gray-200 rounded"></div>
                                    </div>

                                    {/* Restaurant Info Skeleton */}
                                    <div className="mb-4 space-y-2">
                                        {/* Location */}
                                        <div className="flex items-center space-x-2">
                                            <div className="w-4 h-4 bg-gray-200 rounded"></div>
                                            <div className="h-4 w-24 bg-gray-200 rounded"></div>
                                        </div>
                                        {/* Address */}
                                        <div className="h-3 w-32 bg-gray-200 rounded"></div>
                                        {/* Hours */}
                                        <div className="flex items-center space-x-2">
                                            <div className="w-4 h-4 bg-gray-200 rounded"></div>
                                            <div className="h-4 w-28 bg-gray-200 rounded"></div>
                                        </div>
                                        {/* Rating */}
                                        <div className="flex items-center space-x-2">
                                            <div className="w-4 h-4 bg-gray-200 rounded"></div>
                                            <div className="h-4 w-32 bg-gray-200 rounded"></div>
                                        </div>
                                        {/* Tags */}
                                        <div className="flex gap-2">
                                            <div className="h-6 w-24 bg-gray-200 rounded"></div>
                                            <div className="h-6 w-20 bg-gray-200 rounded"></div>
                                        </div>
                                        {/* Accessibility badges */}
                                        <div className="flex gap-2">
                                            <div className="h-6 w-20 bg-gray-200 rounded"></div>
                                            <div className="h-6 w-32 bg-gray-200 rounded"></div>
                                        </div>
                                    </div>

                                    {/* Button Skeleton */}
                                    <div className="h-11 w-full bg-gray-200 rounded-lg mt-auto"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Restaurants Grid */}
                {!loading && restaurants.length > 0 && (
                    <motion.div
                        className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        {restaurants.map((restaurant, index) => (
                        <motion.div
                            key={restaurant.id}
                            className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-200 flex flex-col hover:shadow-lg transition-shadow duration-300"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                        >
                            {/* Image */}
                            <div className="relative">
                                <img
                                    src={restaurant.images && restaurant.images.length > 0 ? restaurant.images[0] : 'https://via.placeholder.com/400x300?text=No+Image'}
                                    alt={restaurant.name}
                                    className="w-full h-48 object-cover"
                                />
                               
                                <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                                    {restaurant.categories && restaurant.categories.length > 0 ? (
                                        restaurant.categories
                                            .sort((a, b) => {
                                                const orderA = a.RestaurantCategory?.displayOrder ?? 999;
                                                const orderB = b.RestaurantCategory?.displayOrder ?? 999;
                                                return orderA - orderB;
                                            })
                                            .map((cat, index) => (
                                                <span key={cat.id || index} className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(cat.name)}`}>
                                                    {cat.name}
                                                </span>
                                            ))
                                    ) : (
                                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                            Uncategorized
                                        </span>
                                    )}
                                </div>

                                {/* Action Menu */}
                                <div className="absolute top-3 right-3">
                                    <button
                                        onClick={() =>
                                            setOpenMenuIndex(openMenuIndex === index ? null : index)
                                        }
                                        className="p-2 rounded-full bg-white/80 hover:bg-white cursor-pointer shadow-sm"
                                    >
                                        <MoreVertical className="w-5 h-5 text-gray-700" />
                                    </button>

                                    {/* Popup Menu */}
                                    {openMenuIndex === index && (
                                        <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                                            <button
                                                onClick={() => openUpdateModal(restaurant)}
                                                className="flex items-center gap-2 w-full px-4 py-3 cursor-pointer border-b border-gray-200 border-dashed hover:bg-gray-50"
                                            >
                                                <Pencil className="w-4 h-4" /> Edit
                                            </button>
                                            <button
                                                onClick={() => handleToggleStatus(restaurant)}
                                                className="flex items-center gap-2 w-full px-4 py-3 cursor-pointer border-b border-gray-200 border-dashed hover:bg-gray-50"
                                            >
                                                <Power className="w-4 h-4" />
                                                {restaurant.isActive ? 'Deactivate' : 'Activate'}
                                            </button>
                                            <button
                                                onClick={() => openDeleteModal(restaurant)}
                                                className="flex items-center gap-2 w-full px-4 py-3 cursor-pointer hover:bg-gray-50"
                                            >
                                                <Trash className="w-4 h-4 text-red-500" /> Delete
                                            </button>
                                        </div>
                                    )}
                                </div>
                                {restaurant.priceLevel && (
                                    <div className="absolute bottom-3 left-3">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriceLevelColor(restaurant.priceLevel)}`}>
                                            {restaurant.priceLevel.charAt(0).toUpperCase() + restaurant.priceLevel.slice(1)}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Content */}
                            <div className="p-5 flex-1 flex flex-col">
                                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                                    {restaurant.name}
                                </h2>
                                <p className="text-sm text-gray-700 flex-1 mb-3 line-clamp-2">
                                    {restaurant.description}
                                </p>

                                {/* Restaurant Info */}
                                <div className="mb-4 space-y-2">
                                    <div className="flex items-center text-gray-600 space-x-2">
                                        <MapPin className="w-4 h-4" />
                                        <span className="text-sm">{restaurant.city?.name || 'Unknown City'}</span>
                                    </div>
                                    <div className="flex items-center text-gray-600 space-x-2 text-xs">
                                        <span>{restaurant.address || 'Address not specified'}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center text-gray-600 space-x-2">
                                            <Clock className="w-4 h-4" />
                                            <span className="text-sm">
                                                {restaurant.opensAt && restaurant.closesAt 
                                                    ? `${restaurant.opensAt} - ${restaurant.closesAt}`
                                                    : 'Hours not specified'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center text-[#000] space-x-1">
                                        <Star className="w-4 h-4 fill-current" />
                                        <span className="text-sm font-medium">
                                            {restaurant.recommendationWeight || 'N/A'}
                                        </span>
                                        <span className="text-xs text-gray-500">recommendation weight</span>
                                    </div>
                                   
                                    {(restaurant.isWheelchairAccessible || restaurant.requiresReservation) && (
                                        <div className="flex gap-2 text-xs">
                                            {restaurant.isWheelchairAccessible && (
                                                <span className="bg-green-100 text-green-700 px-2 py-1 rounded">♿ Accessible</span>
                                            )}
                                            {restaurant.requiresReservation && (
                                                <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded">📞 Reservations Required</span>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <Link
                                    to={`/sadmin/Restaurants/${restaurant.id}`}
                                    state={{ restaurant: restaurant }}
                                    className="w-full bg-[#171716] text-center text-white text-sm font-medium py-3 px-4 rounded-lg transition hover:bg-[#2a2a2a]"
                                >
                                    View Details
                                </Link>
                            </div>
                        </motion.div>
                        ))}
                    </motion.div>
                )}

                {/* No Results */}
                {restaurants.length === 0 && !loading && (
                    <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">No restaurants found matching your search.</p>
                    </div>
                )}
            </div>

           

            <DeleteRestaurentModal
                isOpen={deleteModal}
                onClose={() => setDeleteModal(false)}
                onDelete={handleUpdate}
                restaurant={selectedRestaurant}
                onConfirm={handleDelete}
            />

            
            <UpdateRestaurantModal
                            isOpen={updateModal} 
                            onClose={handleUpdate} 
                            restaurant={selectedRestaurant}
                        />
        </div>
    );
}

export default Restaurants;