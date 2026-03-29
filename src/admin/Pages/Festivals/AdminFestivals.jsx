import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Ticket, MoreVertical, Pencil, Trash, MapPin, ChevronDown, Download } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from 'react-router-dom';
import DeleteModal from '../../Modals/DeleteModal';
import UpdateFestivalModal from '../../Modals/FestivalModals/UpdateFestivalModal';
import Search from "../CityAdmins/assets/search.png";
import { getFestivalEvents, deleteFestivalEvent, getCities } from '../../../API/sAdminService';
import DeleteFestivalModal from '../../../CityAdmin/Modals/FestivalModals/DeleteFestivalModal';

function AdminFestivals() {
    const [festivals, setFestivals] = useState([]);
    const [cities, setCities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
    const [selectedCity, setSelectedCity] = useState("All Cities");
    const [selectedCityId, setSelectedCityId] = useState(null);
    const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
    const [deleteModal, setDeleteModal] = useState(false);
    const [updateModal, setUpdateModal] = useState(false);
    const [openMenuIndex, setOpenMenuIndex] = useState(null);
    const [selectedFestival, setSelectedFestival] = useState(null);
    const [expandedDescriptions, setExpandedDescriptions] = useState({});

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

    // Fetch festivals when filters change
    useEffect(() => {
        fetchFestivals();
    }, [debouncedSearchTerm, selectedCityId]);

    const fetchInitialData = async () => {
        try {
            const citiesResponse = await getCities(true);
            if (citiesResponse.data.success) {
                setCities([{ id: null, name: "All Cities" }, ...citiesResponse.data.data.cities]);
            }
        } catch (error) {
            console.error('Error fetching initial data:', error);
            setError('Failed to load initial data');
        }
    };

    const fetchFestivals = async () => {
        setLoading(true);
        setError('');
        
        try {
            const params = {};
            if (debouncedSearchTerm) params.search = debouncedSearchTerm;
            if (selectedCityId) params.cityId = selectedCityId;
            params.sortBy = 'startDate';
            params.sortOrder = 'ASC';
            params.isActive = true; // Only show active festivals

            const response = await getFestivalEvents(params);
            
            if (response.data.success) {
                setFestivals(response.data.data.festivalEvents || []);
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

    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleCityFilter = (cityName, cityId) => {
        setSelectedCity(cityName);
        setSelectedCityId(cityId);
        setIsCityDropdownOpen(false);
    };

    const openUpdateModal = (festival) => {
        setSelectedFestival(festival);
        setUpdateModal(true);
        setOpenMenuIndex(null);
    };

    const openDeleteModal = (festival) => {
        setSelectedFestival(festival);
        setDeleteModal(true);
        setOpenMenuIndex(null);
    };

    const handleDelete = async () => {
        if (!selectedFestival?.id) return;
        
        try {
            const response = await deleteFestivalEvent(selectedFestival.id);
            if (response.data.success) {
                fetchFestivals(); // Refresh the list
                setDeleteModal(false);
                setSelectedFestival(null);
            } else {
                setError(response.data.message || 'Failed to delete festival');
            }
        } catch (error) {
            console.error('Error deleting festival:', error);
            setError('Failed to delete festival. Please try again.');
        }
    };

    const handleUpdate = () => {
        fetchFestivals(); // Refresh the list after update
        setUpdateModal(false);
        setSelectedFestival(null);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const formatTime = (timeString) => {
        if (!timeString) return '';
        return timeString.substring(0, 5); // Format HH:MM:SS to HH:MM
    };

    const toggleDescription = (festivalId) => {
        setExpandedDescriptions(prev => ({
            ...prev,
            [festivalId]: !prev[festivalId]
        }));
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
                                onClick={fetchFestivals}
                                className="ml-4 bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                            >
                                Retry
                            </button>
                        </div>
                    </div>
                )}

                {/* Search, Filters and CSV Download */}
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

                    <div className="flex gap-3 w-full md:w-auto">
                        {/* CSV Download Button */}
                        <button className="bg-[#EAF892] text-black px-4 py-2 rounded-lg h-[50px] flex items-center gap-2 transition-colors whitespace-nowrap">
                            <Download size={18} />
                            Download CSV
                        </button>

                        {/* City Filter */}
                        <div className="relative w-full sm:w-[200px] city-dropdown">
                        <button
                            onClick={() => setIsCityDropdownOpen(!isCityDropdownOpen)}
                            className="bg-white text-black border border-[#E6E6E8] h-[50px] w-full rounded-lg px-3 pr-10 flex items-center justify-between outline-none hover:border-gray-400 transition-colors"
                        >
                            <div className="flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-gray-500" />
                                <span className={selectedCity === "All Cities" ? "text-gray-500" : "text-black"}>
                                    {selectedCity}
                                </span>
                            </div>
                            <ChevronDown 
                                className={`w-4 h-4 text-gray-500 transition-transform ${
                                    isCityDropdownOpen ? 'rotate-180' : ''
                                }`} 
                            />
                        </button>

                        {/* Dropdown Menu */}
                        {isCityDropdownOpen && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-30">
                                {cities.map((city) => (
                                    <button
                                        key={city.id || 'all'}
                                        onClick={() => handleCityFilter(city.name, city.id)}
                                        className={`w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors ${
                                            selectedCity === city.name ? "bg-blue-50 text-[#EAF892] font-medium" : ""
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

                {/* Loading indicator - Skeleton Cards */}
                {loading && (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {[...Array(6)].map((_, index) => (
                            <div
                                key={index}
                                className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-200 flex flex-col animate-pulse"
                            >
                                {/* Status Badge & Menu Skeleton */}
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
                                        {/* Location */}
                                        <div className="flex items-center space-x-2">
                                            <div className="w-4 h-4 bg-gray-200 rounded"></div>
                                            <div className="h-4 w-24 bg-gray-200 rounded"></div>
                                        </div>
                                        {/* Dates */}
                                        <div className="flex items-center space-x-2">
                                            <div className="w-4 h-4 bg-gray-200 rounded"></div>
                                            <div className="h-4 w-40 bg-gray-200 rounded"></div>
                                        </div>
                                        {/* Time */}
                                        <div className="flex items-center space-x-2">
                                            <div className="w-4 h-4 bg-gray-200 rounded"></div>
                                            <div className="h-4 w-28 bg-gray-200 rounded"></div>
                                        </div>
                                        {/* Ticket */}
                                        <div className="flex items-center space-x-2">
                                            <div className="w-4 h-4 bg-gray-200 rounded"></div>
                                            <div className="h-4 w-32 bg-gray-200 rounded"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Festivals Grid */}
                {!loading && festivals.length > 0 && (
                    <motion.div
                        className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        {festivals.map((festival, index) => (
                        <motion.div
                            key={festival.id}
                            className="bg-white rounded-2xl relative shadow-md overflow-hidden border border-gray-200 flex flex-col hover:shadow-lg transition-shadow duration-300"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                        >
                            {/* Status Badge & Actions */}
                            <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    festival.isActive 
                                        ? 'bg-green-100 text-green-800' 
                                        : 'bg-red-100 text-red-800'
                                }`}>
                                    {festival.isActive ? 'Active' : 'Inactive'}
                                </span>

                                {/* Action Menu */}
                                <div className="relative action-menu">
                                    <button
                                        onClick={() =>
                                            setOpenMenuIndex(openMenuIndex === index ? null : index)
                                        }
                                        className="p-2 rounded-full bg-white/80 hover:bg-white cursor-pointer shadow-sm"
                                    >
                                        <MoreVertical className="w-4 h-4 text-gray-700" />
                                    </button>

                                    {/* Popup Menu */}
                                    {openMenuIndex === index && (
                                        <div className="absolute right-0 mt-2 w-36 bg-white border border-gray-200 rounded-lg shadow-lg z-20">
                                            <button
                                                onClick={() => openUpdateModal(festival)}
                                                className="flex items-center gap-2 w-full px-4 py-3 cursor-pointer border-b border-gray-200 border-dashed hover:bg-gray-50"
                                            >
                                                <Pencil className="w-4 h-4" /> Edit
                                            </button>
                                            <button
                                                onClick={() => openDeleteModal(festival)}
                                                className="flex items-center gap-2 w-full px-4 py-3 cursor-pointer hover:bg-gray-50"
                                            >
                                                <Trash className="w-4 h-4 text-red-500" /> Delete
                                            </button>
                                        </div>
                                    )}
                                </div>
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
                                        <MapPin className="w-4 h-4" />
                                        <span className="text-sm">
                                            {festival.city?.name || 'Unknown City'}
                                        </span>
                                    </div>

                                    <div className="flex items-center text-gray-600 space-x-2">
                                        <Calendar className="w-4 h-4" />
                                        <span className="text-sm">
                                            {formatDate(festival.startDate)} - {formatDate(festival.endDate)}
                                        </span>
                                    </div>
                                    
                                    {festival.startTime && festival.endTime && (
                                        <div className="flex items-center text-gray-600 space-x-2">
                                            <Clock className="w-4 h-4" />
                                            <span className="text-sm">
                                                {formatTime(festival.startTime)} - {formatTime(festival.endTime)}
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

                                {/* <Link
                                    to={`/sadmin/Festivals/${festival.id}`}
                                    state={{ festival: festival }}
                                    className="w-full bg-[#171716] text-center text-white text-sm font-medium py-3 px-4 rounded-lg transition hover:bg-[#2a2a2a] mt-4"
                                >
                                    View Details
                                </Link> */}
                            </div>
                        </motion.div>
                        ))}
                    </motion.div>
                )}

                {/* No Results */}
                {festivals.length === 0 && !loading && (
                    <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">No festivals found matching your search.</p>
                    </div>
                )}
            </div>

            {/* Modals */}
            <DeleteFestivalModal
                isOpen={deleteModal}
                onClose={() => setDeleteModal(false)}
                onDelete={handleUpdate}
                festival={selectedFestival}
            />

            <UpdateFestivalModal 
                            isOpen={updateModal} 
                            onClose={handleUpdate}
                            onConfirm={handleUpdate}
                            festival={selectedFestival}
                        />
        </div>
    );
}

export default AdminFestivals;