import React, { useState, useEffect } from 'react';
import { MapPin, Star, Plus, MoreVertical, Pencil, Clock, Trash, Power } from "lucide-react";
import { Link } from 'react-router-dom';
import { motion } from "framer-motion";
import Search from "./assets/search.png";
import UpdateTouristAttractionModal from '../../Modals/TouristAttractionsModals/UpdateTouristAttractionModal';
import AddTouristAttractionModal from '../../Modals/TouristAttractionsModals/AddTouristAttractionModal';
import DeleteTouristAttractionModal from '../../Modals/TouristAttractionsModals/DeleteTouristAttractionModal';
import AddExcelModal from '../../Modals/AddExcelModal';
import { getTouristAttractions, toggleTouristicAttractionStatus } from '../../../API/cityAdminService';
import { getCategory } from '../../../API/sAdminService';

function CtyAdminTouristAttractions() {
    const [deleteTouristAttractionModal, setDeleteTouristAttractionModal] = useState(false);
    const [addTouristAttractionModal, setAddTouristAttractionModal] = useState(false);
    const [addExcelModal, setAddExcelModal] = useState(false);
    const [updateTouristAttractionModal, setUpdateTouristAttractionModal] = useState(false);
    const [openMenuIndex, setOpenMenuIndex] = useState(null);
    const [selectedTouristAttraction, setSelectedTouristAttraction] = useState(null);
    
    // API states
    const [attractions, setAttractions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [categories, setCategories] = useState(['All']);
    
    // Filter states
    const [filteredAttractions, setFilteredAttractions] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [selectedStatus, setSelectedStatus] = useState("All");

     const getPriceLevelColor = (priceLevel) => {
        switch(priceLevel?.toLowerCase()) {
            case 'economic': return 'bg-green-100 text-green-800';
            case 'moderate': return 'bg-yellow-100 text-yellow-800';
            case 'luxury': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    // Fetch data on component mount
    useEffect(() => {
        fetchAttractions();
        fetchCategories();
    }, []);

    // Update filtered attractions when attractions, searchTerm, selectedCategory, or selectedStatus changes
    useEffect(() => {
        filterItems(searchTerm, selectedCategory, selectedStatus);
    }, [attractions, searchTerm, selectedCategory, selectedStatus]);

    const fetchAttractions = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await getTouristAttractions();
            if (response.data.success) {
                setAttractions(response.data.data.touristicAttractions || []);
            } else {
                setError(response.data.message || 'Failed to fetch tourist attractions');
            }
        } catch (error) {
            console.error('Error fetching tourist attractions:', error);
            setError('Failed to fetch tourist attractions. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await getCategory();
            if (response.data.success) {
                // Filter for tourist attraction type categories
                const attractionCategories = response.data.data.categories
                    .filter(cat => cat.type === 'attraction')
                    .map(cat => cat.name);
                setCategories(['All', ...attractionCategories]);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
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
        let filtered = attractions;

        if (category !== "All") {
            filtered = filtered.filter(item => item.category?.name === category);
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
                item.city?.name?.toLowerCase().includes(searchTerm) ||
                item.category?.name?.toLowerCase().includes(searchTerm)
            );
        }

        setFilteredAttractions(filtered);
    };

    const getCategoryColor = (category) => {
        switch (category) {
            case 'Architecture': return 'bg-blue-100 text-blue-800';
            case 'Historical': return 'bg-amber-100 text-amber-800';
            case 'Royal Heritage': return 'bg-purple-100 text-purple-800';
            case 'UNESCO Heritage': return 'bg-green-100 text-green-800';
            case 'Nature': return 'bg-emerald-100 text-emerald-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    // ---------------- Modal Handlers ----------------
    const openDeleteModal = (attraction) => {
        setSelectedTouristAttraction(attraction);
        setDeleteTouristAttractionModal(true);
        setOpenMenuIndex(null);
    };
    const closeDeleteModal = () => {
        setDeleteTouristAttractionModal(false);
        setSelectedTouristAttraction(null);
    };

    const openUpdateModal = (attraction) => {
        setSelectedTouristAttraction(attraction);
        setUpdateTouristAttractionModal(true);
        setOpenMenuIndex(null);
    };
    const closeUpdateModal = () => {
        setUpdateTouristAttractionModal(false);
        setSelectedTouristAttraction(null);
    };

    const openAddExcelModal = () => setAddExcelModal(true);
    const closeAddExcelModal = () => setAddExcelModal(false);

    const openAddModal = () => setAddTouristAttractionModal(true);
    const closeAddModal = () => {
        setAddTouristAttractionModal(false);
        fetchAttractions(); // Refresh data after adding
    };

    const handleUpdateSuccess = () => {
        closeUpdateModal();
        fetchAttractions(); // Refresh data after updating
    };

    const handleDeleteSuccess = () => {
        closeDeleteModal();
        fetchAttractions(); // Refresh data after deleting
    };

    const handleToggleStatus = async (attraction) => {
        try {
            const response = await toggleTouristicAttractionStatus(attraction.id);
            if (response.data.success) {
                await fetchAttractions();
            }
        } catch (error) {
            console.error('Error toggling attraction status:', error);
            setError('Failed to toggle attraction status');
        }
        setOpenMenuIndex(null);
    };

    if (loading) {
        return (
            <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen">
                <div className="md:px-6 md:py-4 p-4">
                    {/* Header Skeleton */}
                    <div className="w-full flex flex-col md:flex-row gap-3 justify-between items-center mb-6 animate-pulse">
                        <div className="w-full sm:w-[350px] h-[50px] bg-white rounded-lg"></div>
                        <div className="flex gap-3">
                            <div className="w-40 h-[50px] bg-gray-200 rounded-lg"></div>
                            <div className="w-32 h-[50px] bg-gray-200 rounded-lg"></div>
                        </div>
                    </div>

                    {/* Category Filter Skeleton */}
                    <div className="mb-6 flex flex-wrap gap-2 items-center animate-pulse">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="w-20 h-10 bg-gray-200 rounded-lg"></div>
                        ))}
                        <div className="w-32 h-10 bg-gray-200 rounded-lg"></div>
                    </div>

                    {/* Attractions Grid Skeleton */}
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

                                    {/* Category Badge Skeleton */}
                                    <div className="absolute top-3 left-3">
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

                                    {/* Attraction Info Skeleton */}
                                    <div className="mb-4 space-y-2">
                                        {/* Location */}
                                        <div className="flex items-center space-x-2">
                                            <div className="w-4 h-4 bg-gray-200 rounded"></div>
                                            <div className="h-4 w-24 bg-gray-200 rounded"></div>
                                        </div>
                                        {/* Duration */}
                                        <div className="flex items-center space-x-2">
                                            <div className="w-4 h-4 bg-gray-200 rounded"></div>
                                            <div className="h-4 w-20 bg-gray-200 rounded"></div>
                                        </div>
                                        {/* Hours */}
                                        <div className="h-4 w-36 bg-gray-200 rounded"></div>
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
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen flex flex-col items-center justify-center">
                <p className="text-red-500 text-lg mb-4">{error}</p>
                <button 
                    onClick={fetchAttractions}
                    className="bg-[#171716] text-white px-4 py-2 rounded-lg hover:bg-[#2a2a2a] transition-colors"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="bg-transparent lg:ml-[287px] min-h-screen">
            <UpdateTouristAttractionModal 
                isOpen={updateTouristAttractionModal} 
                onClose={handleUpdateSuccess}
                touristAttraction={selectedTouristAttraction}
            />
            <AddTouristAttractionModal isOpen={addTouristAttractionModal} onClose={closeAddModal} />
            <AddExcelModal isOpen={addExcelModal} onClose={closeAddExcelModal} />
            <DeleteTouristAttractionModal
                isOpen={deleteTouristAttractionModal}
                onClose={closeDeleteModal}
                touristAttraction={selectedTouristAttraction}
                onConfirm={handleDeleteSuccess}
            />
            <div className="md:px-6 md:py-4 p-4">
                {/* Header with Search and Add Button */}
                <div className="w-full flex flex-col md:flex-row gap-3 justify-between items-center mb-6">
                    <div className="w-full sm:w-[350px]">
                        <div className="relative">
                            <input
                                type="text"
                                className="bg-white text-black border outline-none border-[#E6E6E8] h-[50px] w-full rounded-lg pl-3 pr-11"
                                placeholder="Search tourist attractions..."
                                value={searchTerm}
                                onChange={handleSearch}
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
                            TouristAttraction
                        </button>
                        <button
                            onClick={openAddExcelModal}
                            className="bg-[#171716] cursor-pointer text-white px-4 py-3 rounded-lg flex items-center gap-2 hover:bg-[#2a2a2a] transition-colors whitespace-nowrap"
                        >
                            Import Excel
                        </button>
                    </div>
                </div>

                {/* Category Filter */}
                <div className="mb-6 flex flex-wrap gap-2 items-center">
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
                    <select
                        value={selectedStatus}
                        onChange={(e) => handleStatusFilter(e.target.value)}
                        className="px-4 py-2 rounded-lg text-sm font-medium bg-white text-gray-700 border border-gray-300"
                    >
                        <option value="All">All Status</option>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                    </select>
                </div>

                {/* Attractions Grid */}
                <motion.div
                    className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    {filteredAttractions.map((attraction, index) => (
                        <motion.div
                            key={attraction.id}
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
                                            onClick={() => openUpdateModal(attraction)}
                                            className="flex items-center gap-2 w-full px-4 py-3 cursor-pointer border-b border-gray-200 border-dashed hover:bg-gray-50"
                                        >
                                            <Pencil className="w-4 h-4" /> Edit
                                        </button>
                                        <button
                                            onClick={() => handleToggleStatus(attraction)}
                                            className="flex items-center gap-2 w-full px-4 py-3 cursor-pointer border-b border-gray-200 border-dashed hover:bg-gray-50"
                                        >
                                            <Power className="w-4 h-4" />
                                            {attraction.isActive ? 'Deactivate' : 'Activate'}
                                        </button>
                                        <button
                                            onClick={() => openDeleteModal(attraction)}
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
                                    src={attraction.images?.[0] || '/placeholder-attraction.jpg'}
                                    alt={attraction.name}
                                    className="w-full h-48 object-cover"
                                />

                                <div className="absolute top-3 left-3">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(attraction.category?.name)}`}>
                                        {attraction.category?.name || 'General'}
                                    </span>
                                </div>
                                 {attraction.priceLevel && (
                                    <div className="absolute bottom-3 left-3">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriceLevelColor(attraction.priceLevel)}`}>
                                            {attraction.priceLevel.charAt(0).toUpperCase() + attraction.priceLevel.slice(1)}
                                        </span>
                                    </div>
                                )}

                            </div>

                            {/* Content */}
                            <div className="p-5 flex-1 flex flex-col">
                                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                                    {attraction.name}
                                </h2>
                                <p className="text-sm text-gray-700 flex-1 mb-3 line-clamp-2">
                                    {attraction.description || attraction.shortDescription}
                                </p>

                                {/* Attraction Info */}
                                <div className="mb-4 space-y-2">
                                    <div className="flex items-center text-gray-600 space-x-2">
                                        <MapPin className="w-4 h-4" />
                                        <span className="text-sm">{attraction.city?.name || 'City'}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center text-gray-600 space-x-2">
                                            <Clock className="w-4 h-4" />
                                            <span className="text-sm">{attraction.durationMinutes ? `${attraction.durationMinutes} min` : 'Duration TBD'}</span>
                                        </div>

                                    </div>
                                    <div className="flex items-center text-gray-600 space-x-2">
                                        <span className="text-sm">Hours: {attraction.opensAt && attraction.closesAt ? `${attraction.opensAt} - ${attraction.closesAt}` : 'Check locally'}</span>
                                    </div>
                                    <div className="flex items-center text-[#000] space-x-1">
                                        <Star className="w-4 h-4 fill-current" />
                                        <span className="text-sm font-medium">
                                            {attraction.recommendationWeight || 3}
                                        </span>
                                        <span className="text-xs text-gray-500">recommendation weight</span>
                                    </div>
                                </div>

                                <Link
                                    to={`/cityAdmin/tourist-attractions/${attraction.id}`}
                                    className="w-full bg-[#171716] text-center text-white text-sm font-medium py-3 px-4 rounded-lg transition hover:bg-[#2a2a2a]"
                                >
                                    View Details
                                </Link>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                {/* No Results */}
                {filteredAttractions.length === 0 && (
                    <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">No tourist attractions found matching your search.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default CtyAdminTouristAttractions;