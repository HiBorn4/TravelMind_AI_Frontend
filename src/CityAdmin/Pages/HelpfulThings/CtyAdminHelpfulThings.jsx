import React, { useState, useEffect } from 'react';
import { MapPin, Star, Plus, MoreVertical, Pencil, Trash, Info, AlertCircle, CheckCircle } from "lucide-react";
import { Link } from 'react-router-dom';
import { motion } from "framer-motion";
import Search from "./assets/search.png";
import UpdateHelpfullThingsModal from '../../Modals/HelpfullThingsModals/UpdateHelpfullThingsModal';
import AddHelpfullThingsModal from '../../Modals/HelpfullThingsModals/AddHelpfullThingsModal';
import DeleteHelpfullThingsModal from '../../Modals/HelpfullThingsModals/DeleteHelpfullThingsModal';
import AddExcelModal from '../../Modals/AddExcelModal';
import { getHelpfulThings } from '../../../API/cityAdminService';
import { getCategory } from '../../../API/sAdminService';

function CtyAdminHelpfulThings() {
    const [deleteHelpfullThingsModal, setDeleteHelpfullThingsModal] = useState(false);
    const [addHelpfullThingsModal, setAddHelpfullThingsModal] = useState(false);
    const [addExcelModal, setAddExcelModal] = useState(false);
    const [updateHelpfullThingsModal, setUpdateHelpfullThingsModal] = useState(false);
    const [openMenuIndex, setOpenMenuIndex] = useState(null);
    const [selectedHelpfullThingsIndex, setSelectedHelpfullThingsIndex] = useState(null);
    
    // API state
    const [helpfulThings, setHelpfulThings] = useState([]);
    const [categories, setCategories] = useState(['All']);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filteredThings, setFilteredThings] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");

    // Fetch helpful things and categories on component mount
    useEffect(() => {
        fetchHelpfulThings();
        fetchCategories();
    }, []);

    // Update filtered things when helpful things change
    useEffect(() => {
        setFilteredThings(helpfulThings);
    }, [helpfulThings]);

    const fetchHelpfulThings = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await getHelpfulThings();
            if (response.data.success) {
                setHelpfulThings(response.data.data.helpfulThings || []);
            } else {
                setError(response.data.message || 'Failed to fetch helpful things');
            }
        } catch (error) {
            console.error('Error fetching helpful things:', error);
            setError('Failed to fetch helpful things. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await getCategory();
            if (response.data.success) {
                // Filter only helpful things type categories
                const helpfulThingsCategories = response.data.data.categories
                    .filter(cat => cat.type === 'helpful_thing')
                    .map(cat => cat.name);
                setCategories(['All', ...helpfulThingsCategories]);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
            // Keep default categories if API fails
            setCategories(['All']);
        }
    };

    const handleSearch = (e) => {
        const term = e.target.value.toLowerCase();
        setSearchTerm(term);
        filterItems(term, selectedCategory);
    };

    const handleCategoryFilter = (category) => {
        setSelectedCategory(category);
        filterItems(searchTerm, category);
    };

    const filterItems = (searchTerm, category) => {
        let filtered = helpfulThings;

        if (category !== "All") {
            filtered = filtered.filter(item => item.category?.name === category);
        }

        if (searchTerm) {
            filtered = filtered.filter(item =>
                item.title?.toLowerCase().includes(searchTerm) ||
                item.description?.toLowerCase().includes(searchTerm) ||
                item.category?.name?.toLowerCase().includes(searchTerm)
            );
        }

        setFilteredThings(filtered);
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Critical': return <AlertCircle className="w-4 h-4" />;
            case 'Essential': return <CheckCircle className="w-4 h-4" />;
            case 'Important': return <Info className="w-4 h-4" />;
            default: return <Info className="w-4 h-4" />;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Critical': return 'bg-red-100 text-red-800';
            case 'Essential': return 'bg-orange-100 text-orange-800';
            case 'Important': return 'bg-yellow-100 text-yellow-800';
            case 'Helpful': return 'bg-green-100 text-green-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'High': return 'text-red-600';
            case 'Medium': return 'text-yellow-600';
            case 'Low': return 'text-green-600';
            default: return 'text-gray-600';
        }
    };

    // ---------------- Modal Handlers ----------------
    const openDeleteModal = (index) => {
        setSelectedHelpfullThingsIndex(index);
        setDeleteHelpfullThingsModal(true);
        setOpenMenuIndex(null);
    };
    const closeDeleteModal = () => setDeleteHelpfullThingsModal(false);

    const openUpdateModal = (index) => {
        setSelectedHelpfullThingsIndex(index);
        setUpdateHelpfullThingsModal(true);
        setOpenMenuIndex(null);
    };
    const closeUpdateModal = () => {
        setUpdateHelpfullThingsModal(false);
        // Refresh helpful things after updating
        fetchHelpfulThings();
    };

    const openAddExcelModal = () => setAddExcelModal(true);
    const closeAddExcelModal = () => setAddExcelModal(false);

    const openAddModal = () => setAddHelpfullThingsModal(true);
    const closeAddModal = () => {
        setAddHelpfullThingsModal(false);
        // Refresh helpful things after adding
        fetchHelpfulThings();
    };

    const handleDeleteHelpfullThings = () => {
        // Refresh helpful things after deletion
        fetchHelpfulThings();
        closeDeleteModal();
    };

    return (
        <div className="bg-transparent lg:ml-[287px] min-h-screen">
            <UpdateHelpfullThingsModal 
                isOpen={updateHelpfullThingsModal} 
                onClose={closeUpdateModal} 
                helpfulThing={selectedHelpfullThingsIndex !== null ? filteredThings[selectedHelpfullThingsIndex] : null}
            />
            <AddHelpfullThingsModal isOpen={addHelpfullThingsModal} onClose={closeAddModal} />
            <AddExcelModal isOpen={addExcelModal} onClose={closeAddExcelModal} />
            <DeleteHelpfullThingsModal
                isOpen={deleteHelpfullThingsModal}
                onClose={closeDeleteModal}
                onConfirm={handleDeleteHelpfullThings}
                helpfulThing={selectedHelpfullThingsIndex !== null ? filteredThings[selectedHelpfullThingsIndex] : null}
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
                                placeholder="Search helpful things..."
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
                            Helpful Things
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
                <div className="mb-6 flex flex-wrap gap-2">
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

                                {/* Top Section Skeleton (no image, just gray area with badge) */}
                                <div className="relative h-24 bg-gray-100 flex items-start">
                                    {/* Category Badge Skeleton */}
                                    <div className="absolute top-3 left-3">
                                        <div className="h-6 w-24 bg-gray-300 rounded-full"></div>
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

                                    {/* Info Section Skeleton */}
                                    <div className="mb-4 space-y-2">
                                        {/* Address */}
                                        <div className="flex items-center space-x-2">
                                            <div className="w-4 h-4 bg-gray-200 rounded"></div>
                                            <div className="h-4 w-32 bg-gray-200 rounded"></div>
                                        </div>
                                        {/* Contact */}
                                        <div className="flex items-center space-x-2">
                                            <div className="w-4 h-4 bg-gray-200 rounded"></div>
                                            <div className="h-4 w-28 bg-gray-200 rounded"></div>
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
                            onClick={fetchHelpfulThings}
                            className="mt-4 bg-[#171716] text-white px-4 py-2 rounded-lg hover:bg-[#2a2a2a] transition-colors"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* Helpful Things Grid */}
                {!loading && !error && (
                    <motion.div
                        className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                    {filteredThings.map((item, index) => (
                        <motion.div
                            key={item.id}
                            className="bg-white relative rounded-2xl shadow-md overflow-hidden border border-gray-200 flex flex-col hover:shadow-lg transition-shadow duration-300"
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

                            {/* Top banner (image removed) */}
                            <div className="relative h-24 bg-gray-50 flex items-start">
                                <div className="absolute top-3 left-3">
                                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                        {item.category?.name || 'General'}
                                    </span>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="p-5 flex-1 flex flex-col">
                                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                                    {item.title}
                                </h2>
                                <p className="text-sm text-gray-700 flex-1 mb-3 line-clamp-2">
                                    {item.description}
                                </p>

                                {/* Info */}
                                <div className="mb-4 space-y-2">
                                    {item.address && (
                                        <div className="flex items-center text-gray-600 space-x-2">
                                            <MapPin className="w-4 h-4" />
                                            <span className="text-sm">{item.address}</span>
                                        </div>
                                    )}
                                    {item.contactInfo && (
                                        <div className="flex items-center text-gray-600 space-x-2">
                                            <Info className="w-4 h-4" />
                                            <span className="text-sm">{item.contactInfo}</span>
                                        </div>
                                    )}
                                </div>

                                <Link
                                    to={`/cityAdmin/helpful-things/${item.id}`}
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
                {!loading && !error && filteredThings.length === 0 && helpfulThings.length > 0 && (
                    <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">No helpful information found matching your search.</p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && helpfulThings.length === 0 && (
                    <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">No helpful things available. Add your first helpful thing!</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default CtyAdminHelpfulThings;