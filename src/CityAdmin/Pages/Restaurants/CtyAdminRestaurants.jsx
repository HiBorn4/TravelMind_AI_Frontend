import React, { useState, useEffect } from 'react';
import { MapPin, Star, MoreVertical, Pencil, Trash, Clock, Plus, Power } from "lucide-react";
import { Link } from 'react-router-dom';
import { motion } from "framer-motion";
import Search from "./assets/search.png";
import UpdateRestaurentModal from '../../Modals/RestaurentModals/UpdateRestaurentModal';
import AddRestaurentModal from '../../Modals/RestaurentModals/AddRestaurentModal';
import DeleteRestaurentModal from '../../Modals/RestaurentModals/DeleteRestaurentModal';
import AddExcelModal from '../../Modals/AddExcelModal';
import { getRestaurants, toggleRestaurantStatus } from '../../../API/cityAdminService';
import { getCategory } from '../../../API/sAdminService';

function CtyAdminRestaurants() {
    const [deleteRestaurentModal, setDeleteRestaurentModal] = useState(false);
    const [addRestaurentModal, setAddRestaurentModal] = useState(false);
    const [addExcelModal, setAddExcelModal] = useState(false);
    const [updateRestaurentModal, setUpdateRestaurentModal] = useState(false);
    const [openMenuIndex, setOpenMenuIndex] = useState(null);
    const [selectedRestaurentIndex, setSelectedRestaurentIndex] = useState(null);
    
    // API state
    const [restaurants, setRestaurants] = useState([]);
    const [categories, setCategories] = useState(['All']);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    // Fetch restaurants and categories on component mount
    useEffect(() => {
        fetchRestaurants();
        fetchCategories();
    }, []);
    
    const fetchRestaurants = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await getRestaurants();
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

    const [filteredRestaurants, setFilteredRestaurants] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [selectedStatus, setSelectedStatus] = useState("All");

    // Update filtered restaurants when restaurants or filters change
    useEffect(() => {
        filterItems(searchTerm, selectedCategory, selectedStatus);
    }, [restaurants, searchTerm, selectedCategory, selectedStatus]);

    const fetchCategories = async () => {
        try {
            const response = await getCategory();
            if (response.data.success) {
                const restaurantCategories = response.data.data.categories
                    .filter(cat => cat.type === 'restaurant')
                    .map(cat => cat.name);
                setCategories(['All', ...restaurantCategories]);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
            setCategories(['All', 'Restaurant', 'Cafe', 'Bar']);
        }
    };

    const handleSearch = (e) => {
        const term = e.target.value.toLowerCase();
        setSearchTerm(term);
    };

    const handleCategoryFilter = (category) => {
        setSelectedCategory(category);
    };

    const handleStatusFilter = (status) => {
        setSelectedStatus(status);
    };

    const filterItems = (searchTerm, category, status) => {
        let filtered = restaurants;

        if (category !== "All") {
            filtered = filtered.filter(item =>
                item.categories && item.categories.some(cat => cat.name === category)
            );
        }

        if (status !== "All") {
            filtered = filtered.filter(item =>
                status === "Active" ? item.isActive === true : item.isActive === false
            );
        }

        if (searchTerm) {
            filtered = filtered.filter(item =>
                item.name?.toLowerCase().includes(searchTerm) ||
                item.description?.toLowerCase().includes(searchTerm) ||
                item.address?.toLowerCase().includes(searchTerm) ||
                item.category?.name?.toLowerCase().includes(searchTerm)
            );
        }

        setFilteredRestaurants(filtered);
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

    // ---------------- Modal Handlers ----------------
    const openDeleteModal = (index) => {
        setSelectedRestaurentIndex(index);
        setDeleteRestaurentModal(true);
        setOpenMenuIndex(null);
    };
    const closeDeleteModal = () => setDeleteRestaurentModal(false);

    const openUpdateModal = (index) => {
        setSelectedRestaurentIndex(index);
        setUpdateRestaurentModal(true);
        setOpenMenuIndex(null);
    };
    const handleToggleStatus = async (index) => {
        const restaurant = filteredRestaurants[index];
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

    const closeUpdateModal = () => {
        setUpdateRestaurentModal(false);
        // Refresh restaurants after updating
        fetchRestaurants();
    };
    const openAddExcelModal = () => setAddExcelModal(true);
    const closeAddExcelModal = () => setAddExcelModal(false);

    const openAddModal = () => setAddRestaurentModal(true);
    const closeAddModal = () => {
        setAddRestaurentModal(false);
        // Refresh restaurants after adding
        fetchRestaurants();
    };

    const handleDeleteRestaurent = () => {
        // Refresh restaurants after deletion
        fetchRestaurants();
        closeDeleteModal();
    };

    return (
        <div className="bg-transparent lg:ml-[287px] min-h-screen">
            <UpdateRestaurentModal 
                isOpen={updateRestaurentModal} 
                onClose={closeUpdateModal} 
                restaurant={selectedRestaurentIndex !== null ? filteredRestaurants[selectedRestaurentIndex] : null}
            />
            <AddRestaurentModal isOpen={addRestaurentModal} onClose={closeAddModal} />
            <AddExcelModal isOpen={addExcelModal} onClose={closeAddExcelModal} />

            <DeleteRestaurentModal
                isOpen={deleteRestaurentModal}
                onClose={closeDeleteModal}
                onConfirm={handleDeleteRestaurent}
                restaurant={selectedRestaurentIndex !== null ? filteredRestaurants[selectedRestaurentIndex] : null}
            />
            <div className="md:px-6 md:py-4 p-4">
                {/* Header with Search and Add Button */}
                <div className="w-full flex flex-col md:flex-row gap-3 justify-between items-center mb-6">
                    <div className="w-full sm:w-[350px]">
                        <div className="relative">
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={handleSearch}
                                className="bg-white text-black border outline-none border-[#E6E6E8] h-[50px] w-full rounded-lg pl-3 pr-11"
                                placeholder="Search restaurants..."
                            />
                            <img
                                src={Search}
                                alt="Search Icon"
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 w-[18px] opacity-70"
                            />
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={openAddModal}
                            className="bg-[#171716] cursor-pointer text-white px-4 py-3 rounded-lg flex items-center gap-2 hover:bg-[#2a2a2a] transition-colors whitespace-nowrap"
                        >
                            <Plus className="w-4 h-4" />
                            Restaurant
                        </button>
                        <button
                            onClick={openAddExcelModal}
                            className="bg-[#171716] cursor-pointer text-white px-4 py-3 rounded-lg flex items-center gap-2 hover:bg-[#2a2a2a] transition-colors whitespace-nowrap"
                        >
                            Import Excel
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <div className="mb-6 flex items-center gap-4 flex-wrap">
                    {/* Category Filter */}
                    <div className="flex flex-wrap gap-2">
                        {categories.map(category => (
                            <button
                                key={category}
                                onClick={() => handleCategoryFilter(category)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedCategory === category
                                    ? 'bg-[#171716] text-white'
                                    : 'bg-white text-gray-700 hover:bg-gray-100'
                                    }`}
                            >
                                {category}
                            </button>
                        ))}
                    </div>

                    {/* Status Filter Dropdown */}
                    <div className="relative">
                        <select
                            value={selectedStatus}
                            onChange={(e) => handleStatusFilter(e.target.value)}
                            className="px-4 py-2 rounded-lg text-sm font-medium bg-white text-gray-700 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#171716] cursor-pointer"
                        >
                            <option value="All">All Status</option>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>
                </div>

                {/* Loading State - Skeleton Cards */}
                {loading && (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {[...Array(6)].map((_, index) => (
                            <div
                                key={index}
                                className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-200 flex flex-col animate-pulse"
                            >
                                {/* Menu Button Skeleton */}
                                <div className="absolute top-4 right-4 z-10">
                                    <div className="w-9 h-9 bg-gray-200 rounded-full"></div>
                                </div>

                                {/* Image Skeleton */}
                                <div className="relative">
                                    <div className="w-full h-48 bg-gray-200"></div>

                                    {/* Category Badges Skeleton */}
                                    <div className="absolute top-3 left-3 flex gap-2">
                                        <div className="h-6 w-20 bg-gray-300 rounded-full"></div>
                                        <div className="h-6 w-16 bg-gray-300 rounded-full"></div>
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
                                            <div className="h-4 w-32 bg-gray-200 rounded"></div>
                                        </div>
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
                                    </div>

                                    {/* Button Skeleton */}
                                    <div className="h-11 w-full bg-gray-200 rounded-lg mt-auto"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="text-center py-12">
                        <p className="text-red-500 text-lg">{error}</p>
                        <button 
                            onClick={fetchRestaurants}
                            className="mt-4 bg-[#171716] text-white px-4 py-2 rounded-lg hover:bg-[#2a2a2a] transition-colors"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* Restaurants Grid */}
                {!loading && !error && (
                    <motion.div
                        className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                    {filteredRestaurants.map((restaurant, index) => (
                        <motion.div
                            key={restaurant.id}
                            className="bg-white rounded-2xl relative shadow-md overflow-hidden border border-gray-200 flex flex-col hover:shadow-lg transition-shadow duration-300"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                        >
                            {/* Menu Button */}
                            <div className="absolute top-4 right-4 z-10">
                                <button
                                    onClick={() =>
                                        setOpenMenuIndex(openMenuIndex === index ? null : index)
                                    }
                                    className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 cursor-pointer"
                                >
                                    <MoreVertical className="w-5 h-5 text-gray-700" />
                                </button>

                                {/* Popup Menu */}
                                {openMenuIndex === index && (
                                    <div className="absolute right-5 mt-[-10px] w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                                        <button
                                            onClick={() => openUpdateModal(index)}
                                            className="flex items-center gap-2 w-full px-4 py-3 cursor-pointer border-b border-gray-200 border-dashed hover:bg-gray-50"
                                        >
                                            <Pencil className="w-4 h-4" /> Edit
                                        </button>
                                        <button
                                            onClick={() => handleToggleStatus(index)}
                                            className="flex items-center gap-2 w-full px-4 py-3 cursor-pointer border-b border-gray-200 border-dashed hover:bg-gray-50"
                                        >
                                            <Power className="w-4 h-4" />
                                            {restaurant.isActive ? 'Deactivate' : 'Activate'}
                                        </button>
                                        <button
                                            onClick={() => openDeleteModal(index)}
                                            className="flex items-center gap-2 w-full px-4 py-3 cursor-pointer hover:bg-gray-50"
                                        >
                                            <Trash className="w-4 h-4" /> Delete
                                        </button>
                                    </div>
                                )}
                            </div>
                            {/* Image */}
                            <div className="relative">
                                <img
                                    src={restaurant.images?.[0] || '/placeholder-restaurant.jpg'}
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
                                            Unknown
                                        </span>
                                    )}
                                </div>
                                <div className="absolute bottom-3 left-3">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold bg-white ${getPriceColor(restaurant.priceLevel)}`}>
                                        {getPriceLevelLabel(restaurant.priceLevel)}
                                    </span>
                                </div>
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
                                        <span className="text-sm">{restaurant.address}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center text-gray-600 space-x-2">
                                            <Clock className="w-4 h-4" />
                                            <span className="text-sm">
                                                {restaurant.opensAt && restaurant.closesAt ? 
                                                    `${restaurant.opensAt} - ${restaurant.closesAt}` : 
                                                    'Hours not specified'
                                                }
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center text-[#000] space-x-1">
                                        <Star className="w-4 h-4 fill-current" />
                                        <span className="text-sm font-medium">
                                            {restaurant.recommendationWeight || 0}
                                        </span>
                                        <span className="text-xs text-gray-500">recommendation weight</span>
                                    </div>
                                </div>

                                <Link
                                    to={`/cityAdmin/restaurants/${restaurant.id}`}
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
                {!loading && !error && filteredRestaurants.length === 0 && restaurants.length > 0 && (
                    <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">No restaurants found matching your search.</p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && restaurants.length === 0 && (
                    <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">No restaurants available. Add your first restaurant!</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default CtyAdminRestaurants;