import React, { useState, useEffect } from 'react';
import { MapPin, Star, Plus, MoreVertical, Pencil, Trash, Power } from "lucide-react";
import UpdateAccomodationModal from '../../Modals/AccomodationModals/UpdateAccomodationModal';
import AddAccomodationModal from '../../Modals/AccomodationModals/AddAccomodationModal';
import DeleteAccomodationModal from '../../Modals/AccomodationModals/DeleteAccomodationModal';
import { getAccommodations, toggleAccommodationStatus } from '../../../API/cityAdminService';

import Search from "./assets/search.png";
import { Link } from 'react-router-dom';
import AddExcelModal from '../../Modals/AddExcelModal';

function CtyAdminAccommodations() {
    const [deleteAccomodationModal, setDeleteAccomodationModal] = useState(false);
    const [addAccomodationModal, setAddAccomodationModal] = useState(false);
    const [addExcelModal, setAddExcelModal] = useState(false);

    const [updateAccomodationModal, setUpdateAccomodationModal] = useState(false);
    const [openMenuIndex, setOpenMenuIndex] = useState(null);
    const [selectedAccomodationIndex, setSelectedAccomodationIndex] = useState(null);
    
    // API state
    const [accommodations, setAccommodations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    // Fetch accommodations on component mount
    useEffect(() => {
        fetchAccommodations();
    }, []);

     const getPriceLevelColor = (priceLevel) => {
        switch(priceLevel?.toLowerCase()) {
            case 'economic': return 'bg-green-100 text-green-800';
            case 'moderate': return 'bg-yellow-100 text-yellow-800';
            case 'luxury': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    
    const fetchAccommodations = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await getAccommodations();
            if (response.data.success) {
                setAccommodations(response.data.data.accommodations || []);
            } else {
                setError(response.data.message || 'Failed to fetch accommodations');
            }
        } catch (error) {
            console.error('Error fetching accommodations:', error);
            setError('Failed to fetch accommodations. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const [filteredAccommodations, setFilteredAccommodations] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [selectedStatus, setSelectedStatus] = useState("All");

    // Update filtered accommodations when accommodations or filters change
    useEffect(() => {
        filterItems(searchTerm, selectedCategory, selectedStatus);
    }, [accommodations, searchTerm, selectedCategory, selectedStatus]);

    // Get unique categories from accommodations
    const categories = ["All", ...new Set(accommodations.map(acc => acc.category?.name).filter(Boolean))];

    const handleSearch = (e) => {
        const term = e.target.value.toLowerCase();
        setSearchTerm(term);
        filterItems(term, selectedCategory, selectedStatus);
    };

    const handleCategoryFilter = (category) => {
        setSelectedCategory(category);
        filterItems(searchTerm, category, selectedStatus);
    };

    const handleStatusFilter = (status) => {
        setSelectedStatus(status);
        filterItems(searchTerm, selectedCategory, status);
    };

    const filterItems = (searchTerm, category, status) => {
        let filtered = accommodations;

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
                item.name.toLowerCase().includes(searchTerm) ||
                item.description.toLowerCase().includes(searchTerm) ||
                item.address?.toLowerCase().includes(searchTerm) ||
                item.city?.name?.toLowerCase().includes(searchTerm) ||
                item.category?.name?.toLowerCase().includes(searchTerm)
            );
        }

        setFilteredAccommodations(filtered);
    };

    const getCategoryColor = (type) => {
        const lowerType = type?.toLowerCase() || '';
        if (lowerType.includes('hotel')) return 'bg-blue-100 text-blue-800';
        if (lowerType.includes('hostel')) return 'bg-green-100 text-green-800';
        if (lowerType.includes('boutique')) return 'bg-purple-100 text-purple-800';
        if (lowerType.includes('apartment')) return 'bg-yellow-100 text-yellow-800';
        if (lowerType.includes('villa')) return 'bg-indigo-100 text-indigo-800';
        return 'bg-gray-100 text-gray-800';
    };

    // ---------------- Modal Handlers ----------------
    const openDeleteModal = (index) => {
        setSelectedAccomodationIndex(index);
        setDeleteAccomodationModal(true);
        setOpenMenuIndex(null);
    };
    const closeDeleteModal = () => setDeleteAccomodationModal(false);

    const openUpdateModal = (index) => {
        setSelectedAccomodationIndex(index);
        setUpdateAccomodationModal(true);
        setOpenMenuIndex(null);
    };
    const closeUpdateModal = () => {
        setUpdateAccomodationModal(false);
        fetchAccommodations();
    };

    const handleToggleStatus = async (index) => {
        const accommodation = filteredAccommodations[index];
        try {
            const response = await toggleAccommodationStatus(accommodation.id);
            if (response.data.success) {
                await fetchAccommodations();
            }
        } catch (error) {
            console.error('Error toggling accommodation status:', error);
            setError('Failed to toggle accommodation status');
        }
        setOpenMenuIndex(null);
    };

    const openAddExcelModal = () => setAddExcelModal(true);
    const closeAddExcelModal = () => setAddExcelModal(false);

    const openAddModal = () => setAddAccomodationModal(true);
    const closeAddModal = () => {
        setAddAccomodationModal(false);
        // Refresh accommodations after adding
        fetchAccommodations();
    };

    // Remove old handleDeleteAccomodation - now handled in modal

    const handleViewDetails = (acc) => {
        console.log('Navigate to accommodation details:', acc.name);
    };

    return (
        <div className="bg-transparent lg:ml-[287px] min-h-screen">
            <UpdateAccomodationModal 
                isOpen={updateAccomodationModal} 
                onClose={closeUpdateModal}
                accommodation={selectedAccomodationIndex !== null ? filteredAccommodations[selectedAccomodationIndex] : null}
                onUpdate={fetchAccommodations}
            />
            <AddAccomodationModal isOpen={addAccomodationModal} onClose={closeAddModal} />
            <AddExcelModal isOpen={addExcelModal} onClose={closeAddExcelModal} />
            <DeleteAccomodationModal
                isOpen={deleteAccomodationModal}
                onClose={closeDeleteModal}
                accommodation={selectedAccomodationIndex !== null ? filteredAccommodations[selectedAccomodationIndex] : null}
                onDelete={() => {
                    fetchAccommodations();
                    closeDeleteModal();
                }}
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
                                placeholder="Search accommodations..."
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
                            Accomodation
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

                {/* Loading State - Skeleton Cards */}
                {loading ? (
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

                                    {/* Location and Rating Skeleton */}
                                    <div className="mb-4 space-y-2">
                                        {/* Location */}
                                        <div className="flex items-center space-x-2">
                                            <div className="w-4 h-4 bg-gray-200 rounded"></div>
                                            <div className="h-4 w-24 bg-gray-200 rounded"></div>
                                        </div>
                                        {/* Rating & Price */}
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-2">
                                                <div className="w-4 h-4 bg-gray-200 rounded"></div>
                                                <div className="h-4 w-8 bg-gray-200 rounded"></div>
                                            </div>
                                            <div className="text-right">
                                                <div className="h-6 w-20 bg-gray-200 rounded mb-1"></div>
                                                <div className="h-3 w-16 bg-gray-200 rounded"></div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Button Skeleton */}
                                    <div className="h-11 w-full bg-gray-200 rounded-lg mt-auto"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    <div className="text-center py-12">
                        <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                            {error}
                        </div>
                        <button 
                            onClick={fetchAccommodations}
                            className="mt-4 px-4 py-2 bg-[#EAF892] text-white rounded-lg hover:bg-[#006666] transition-colors"
                        >
                            Retry
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Accommodations Grid */}
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredAccommodations.map((acc, index) => (
                        <div
                            key={acc.id}
                            className="bg-white rounded-2xl relative shadow-md overflow-hidden border border-gray-200 flex flex-col hover:shadow-lg transition-shadow duration-300"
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
                                            {acc.isActive ? 'Deactivate' : 'Activate'}
                                        </button>
                                        <button
                                            onClick={() => openDeleteModal(index)}
                                            className="flex items-center gap-2 w-full px-4 py-3 cursor-pointer"
                                        >
                                            <Trash className="w-4 h-4" /> Delete
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Image */}
                            <div className="relative">
                                <img
                                    src={acc.images && acc.images.length > 0 && acc.images[0] }
                                    alt={acc.name}
                                    className="w-full h-48 object-cover"
                                   
                                />

                                <div className="absolute top-3 left-3">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(acc.category?.name)}`}>
                                        {acc.category?.name || 'Unknown'}
                                    </span>
                                </div>

                                 {acc.priceLevel && (
                                    <div className="absolute bottom-3 left-3">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriceLevelColor(acc.priceLevel)}`}>
                                            {acc.priceLevel.charAt(0).toUpperCase() + acc.priceLevel.slice(1)}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Content */}
                            <div className="p-5 flex-1 flex flex-col">
                                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                                    {acc.name}
                                </h2>
                                <p className="text-sm text-gray-700 flex-1 mb-3 line-clamp-2">
                                    {acc.description}
                                </p>

                                {/* Location and Rating */}
                                <div className="mb-4 space-y-2">
                                    <div className="flex items-center text-gray-600 space-x-2">
                                        <MapPin className="w-4 h-4" />
                                        <span className="text-sm">{acc.city?.name || 'Unknown City'}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center text-[#000] space-x-1">
                                            <Star className="w-4 h-4 fill-current" />
                                            <span className="text-sm font-medium">
                                                {acc.recommendationWeight}
                                            </span>
                                        </div>
                                        {acc.pricePerNight && (
                                            <div className="text-right">
                                                <span className="text-lg font-bold text-gray-900">
                                                    {acc.pricePerNight} RON
                                                </span>
                                                <span className="text-xs text-gray-500 block">per night</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <Link
                                    to={`/cityAdmin/accommodations/${acc.id}`}
                                    className="w-full bg-[#171716] text-center text-white text-sm font-medium py-3 px-4 rounded-lg transition hover:bg-[#2a2a2a]"
                                >
                                    View Details
                                </Link>
                            </div>
                        </div>
                    ))}
                        </div>

                        {/* No Results */}
                        {filteredAccommodations.length === 0 && (
                            <div className="text-center py-12">
                                <p className="text-gray-500 text-lg">No accommodations found.</p>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default CtyAdminAccommodations;