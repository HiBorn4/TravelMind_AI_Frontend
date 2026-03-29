import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Plus, MoreVertical, Pencil, Trash, Ticket, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import { useLocation, useNavigate } from 'react-router-dom';
import Search from "./assets/search.png";
import AddFestivalModal from '../../Modals/FestivalModals/AddFestivalModal';
import UpdateFestivalModal from '../../Modals/FestivalModals/UpdateFestivalModal';
import DeleteFestivalModal from '../../Modals/FestivalModals/DeleteFestivalModal';
import { getFestivals } from '../../../API/cityAdminService';

function Festivals() {
    const location = useLocation();
    const navigate = useNavigate();
    
    const [deleteFestivalModal, setDeleteFestivalModal] = useState(false);
    const [addFestivalModal, setAddFestivalModal] = useState(false);
    const [updateFestivalModal, setUpdateFestivalModal] = useState(false);
    const [openMenuIndex, setOpenMenuIndex] = useState(null);
    const [selectedFestivalIndex, setSelectedFestivalIndex] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    
    const [festivals, setFestivals] = useState([]);
    const [filteredFestivals, setFilteredFestivals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [expandedDescriptions, setExpandedDescriptions] = useState({});

    // Fetch festivals on component mount
    useEffect(() => {
        fetchFestivals();
    }, []);

    const fetchFestivals = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await getFestivals();
            if (response.data.success) {
                const fetchedFestivals = response.data.data.festivalEvents || [];
                setFestivals(fetchedFestivals);
                setFilteredFestivals(fetchedFestivals);
            } else {
                setError(response.data.message || 'Failed to fetch festivals');
            }
        } catch (error) {
            console.error('Error fetching festivals:', error);
            setError('Failed to fetch festivals. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Update filtered festivals when festivals change
    useEffect(() => {
        handleSearch({ target: { value: searchTerm } });
    }, [festivals]);

    const handleSearch = (e) => {
        const term = e.target.value.toLowerCase();
        setSearchTerm(term);
        
        const filtered = festivals.filter(festival =>
            festival.name.toLowerCase().includes(term) ||
            festival.description.toLowerCase().includes(term)
        );
        setFilteredFestivals(filtered);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    // Modal Handlers
    const openDeleteModal = (index) => {
        setSelectedFestivalIndex(index);
        setDeleteFestivalModal(true);
        setOpenMenuIndex(null);
    };
    const closeDeleteModal = () => setDeleteFestivalModal(false);

    const openUpdateModal = (index) => {
        setSelectedFestivalIndex(index);
        setUpdateFestivalModal(true);
        setOpenMenuIndex(null);
    };
    const closeUpdateModal = () => setUpdateFestivalModal(false);

    const openAddModal = () => setAddFestivalModal(true);
    const closeAddModal = () => setAddFestivalModal(false);

    const handleDeleteFestival = () => {
        fetchFestivals(); // Refresh the list after deletion
        closeDeleteModal();
    };

    const handleFestivalAdded = () => {
        fetchFestivals(); // Refresh the list after adding
    };

    const handleFestivalUpdated = () => {
        fetchFestivals(); // Refresh the list after updating
    };

    const formatLocation = (location) => {
        if (!location || !location.coordinates) return 'Location not specified';
        const [lng, lat] = location.coordinates;
        return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    };

    const toggleDescription = (festivalId) => {
        setExpandedDescriptions(prev => ({
            ...prev,
            [festivalId]: !prev[festivalId]
        }));
    };

    return (
        <div className="bg-transparent lg:ml-[287px] min-h-screen">
            <AddFestivalModal 
                isOpen={addFestivalModal} 
                onClose={closeAddModal}
                onConfirm={handleFestivalAdded}
            />
            <UpdateFestivalModal 
                isOpen={updateFestivalModal} 
                onClose={closeUpdateModal}
                onConfirm={handleFestivalUpdated}
                festival={selectedFestivalIndex !== null ? filteredFestivals[selectedFestivalIndex] : null}
            />
            <DeleteFestivalModal
                isOpen={deleteFestivalModal}
                onClose={closeDeleteModal}
                onConfirm={handleDeleteFestival}
                festival={selectedFestivalIndex !== null ? filteredFestivals[selectedFestivalIndex] : null}
            />
            
            <div className="md:px-6 md:py-4 p-4">
                {/* Loading State - Skeleton Cards */}
                {loading && (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {[...Array(6)].map((_, index) => (
                            <div
                                key={index}
                                className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-200 flex flex-col animate-pulse"
                            >
                                {/* Status Badge Skeleton */}
                                <div className="absolute top-4 left-4 z-10">
                                    <div className="h-6 w-16 bg-gray-300 rounded-full"></div>
                                </div>

                                {/* Menu Button Skeleton */}
                                <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
                                    <div className="h-6 w-16 bg-gray-300 rounded-full"></div>
                                    <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                                </div>

                                {/* Content Skeleton */}
                                <div className="p-5 flex-1 flex flex-col pt-12">
                                    {/* Title Skeleton */}
                                    <div className="h-6 w-3/4 bg-gray-200 rounded mb-2"></div>

                                    {/* Description Skeleton */}
                                    <div className="space-y-2 mb-4">
                                        <div className="h-4 w-full bg-gray-200 rounded"></div>
                                        <div className="h-4 w-full bg-gray-200 rounded"></div>
                                        <div className="h-4 w-2/3 bg-gray-200 rounded"></div>
                                    </div>

                                    {/* Festival Info Skeleton */}
                                    <div className="mb-4 space-y-3">
                                        {/* Date */}
                                        <div className="flex items-center space-x-2">
                                            <div className="w-4 h-4 bg-gray-200 rounded"></div>
                                            <div className="h-4 w-40 bg-gray-200 rounded"></div>
                                        </div>
                                        {/* Location */}
                                        <div className="flex items-center space-x-2">
                                            <div className="w-4 h-4 bg-gray-200 rounded"></div>
                                            <div className="h-4 w-32 bg-gray-200 rounded"></div>
                                        </div>
                                        {/* Time */}
                                        <div className="flex items-center space-x-2">
                                            <div className="w-4 h-4 bg-gray-200 rounded"></div>
                                            <div className="h-4 w-28 bg-gray-200 rounded"></div>
                                        </div>
                                        {/* Ticket */}
                                        <div className="flex items-center space-x-2">
                                            <div className="w-4 h-4 bg-gray-200 rounded"></div>
                                            <div className="h-4 w-24 bg-gray-200 rounded"></div>
                                        </div>
                                    </div>

                                    {/* Event Type Skeleton */}
                                    <div className="mt-auto pt-4 border-t border-gray-100">
                                        <div className="h-3 w-20 bg-gray-200 rounded"></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                        <div className="flex justify-between items-center">
                            <span>{error}</span>
                            <button
                                onClick={fetchFestivals}
                                className="ml-4 bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                            >
                                Retry
                            </button>
                        </div>
                    </div>
                )}

                {!loading && !error && (
                    <>
                        {/* Search and Add Button */}
                <div className="w-full flex flex-col md:flex-row gap-3 justify-between items-center mb-6">
                    <div className="w-full sm:w-[350px]">
                        <div className="relative">
                            <input
                                type="text"
                                className="bg-white text-black border outline-none border-[#E6E6E8] h-[50px] w-full rounded-lg pl-3 pr-11"
                                placeholder="Search festivals..."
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
                    <button
                        onClick={openAddModal}
                        className="bg-[#171716] cursor-pointer text-white px-4 py-3 rounded-lg flex items-center gap-2 hover:bg-[#2a2a2a] transition-colors whitespace-nowrap"
                    >
                        <Plus className="w-4 h-4" />
                        Add Festival
                    </button>
                </div>

                {/* Festivals Grid */}
                <motion.div
                    className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    {filteredFestivals.map((festival, index) => (
                        <motion.div
                            key={festival.id}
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
                                    <div className="absolute right-5 mt-[-10px] w-38 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                                        <button
                                            onClick={() => openUpdateModal(index)}
                                            className="flex items-center gap-2 w-full px-4 py-3 cursor-pointer border-b border-gray-200 border-dashed"
                                        >
                                            <Pencil className="w-4 h-4" /> Edit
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

                            {/* Status Badge */}
                            <div className="absolute top-4 left-4 z-10">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    festival.isActive 
                                        ? 'bg-green-100 text-green-800' 
                                        : 'bg-red-100 text-red-800'
                                }`}>
                                    {festival.isActive ? 'Active' : 'Inactive'}
                                </span>
                            </div>

                            {/* Content */}
                            <div className="p-5 flex-1 flex flex-col pt-12">
                                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                                    {festival.name}
                                </h2>
                                <div className="mb-4">
                                    <p className="text-sm text-gray-700">
                                        {expandedDescriptions[festival.id] || festival.description.length <= 150
                                            ? festival.description
                                            : `${festival.description.substring(0, 150)}...`
                                        }
                                    </p>
                                    {festival.description.length > 150 && (
                                        <button
                                            onClick={() => toggleDescription(festival.id)}
                                            className="text-sm text-blue-600 hover:text-blue-800 font-medium mt-1"
                                        >
                                            {expandedDescriptions[festival.id] ? 'See less' : 'See more'}
                                        </button>
                                    )}
                                </div>

                                {/* Festival Info */}
                                <div className="mb-4 space-y-3">
                                    <div className="flex items-center text-gray-600 space-x-2">
                                        <Calendar className="w-4 h-4" />
                                        <span className="text-sm">
                                            {formatDate(festival.startDate)} - {formatDate(festival.endDate)}
                                        </span>
                                    </div>
                                    
                                    {festival.location && (
                                        <div className="flex items-center text-gray-600 space-x-2">
                                            <MapPin className="w-4 h-4" />
                                            <span className="text-sm">
                                                {formatLocation(festival.location)}
                                            </span>
                                        </div>
                                    )}
                                    
                                    {festival.startTime && festival.endTime && (
                                        <div className="flex items-center text-gray-600 space-x-2">
                                            <Clock className="w-4 h-4" />
                                            <span className="text-sm">
                                                {festival.startTime} - {festival.endTime}
                                            </span>
                                        </div>
                                    )}
                                    
                                    <div className="flex items-center text-gray-600 space-x-2">
                                        <Ticket className="w-4 h-4" />
                                        <span className="text-sm">
                                            {festival.ticketRequired ? 'Ticket Required' : 'Free Entry'}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-auto pt-4 border-t border-gray-100">
                                    <span className="text-xs text-gray-500 uppercase tracking-wider">
                                        {festival.eventType}
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                        {/* No Results */}
                        {filteredFestivals.length === 0 && (
                            <div className="text-center py-12">
                                <p className="text-gray-500 text-lg">No festivals found matching your search.</p>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default Festivals;