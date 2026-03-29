import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { motion } from "framer-motion";
import search from "./assets/search.png";
import UpdateCityModal from "../../Modals/CityModals/UpdateCityModal";
import AddCityModal from "../../Modals/CityModals/AddCityModal";
import DeleteCityModal from "../../Modals/CityModals/DeleteCityModal";
import { Link, useNavigate } from "react-router-dom";
import { MoreVertical, Pencil, Trash, MapPin, ImageIcon } from "lucide-react"; // icons
import { getCities } from "../../../API/sAdminService";

const filterOptions = ["Active Cities", "Inactive Cities"];

function Cities() {
    const navigate = useNavigate();
    const [deleteCityModal, setDeleteCityModal] = useState(false);
    const [addCityModal, setAddCityModal] = useState(false);
    const [updateCityModal, setUpdateCityModal] = useState(false);

    const [selectedCityIndex, setSelectedCityIndex] = useState(null);
    const [openMenuIndex, setOpenMenuIndex] = useState(null);

    // API state management
    const [cities, setCities] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [isActive, setIsActive] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    
    // Dropdown state
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [selectedFilter, setSelectedFilter] = useState("Active Cities");
    const dropdownRef = useRef(null);

    // ---------------- Modal Handlers ----------------
    const openDeleteModal = (index) => {
        setSelectedCityIndex(index);
        setDeleteCityModal(true);
        setOpenMenuIndex(null);
    };
    const closeDeleteModal = () => setDeleteCityModal(false);

    const openUpdateModal = (index) => {
        setSelectedCityIndex(index);
        setUpdateCityModal(true);
        setOpenMenuIndex(null);
    };
    const closeUpdateModal = () => setUpdateCityModal(false);

    const openAddModal = () => setAddCityModal(true);
    const closeAddModal = () => setAddCityModal(false);

    // ---------------- City Actions ----------------

    // Filter dropdown handlers
    const handleFilterSelect = (filter) => {
        setSelectedFilter(filter);
        setIsActive(filter === "Active Cities");
        setDropdownOpen(false);
    };

   
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const fetchCities = async (activeFilter = isActive) => {
        setLoading(true);
        setError("");
        try {
            const response = await getCities(activeFilter);
            if (response.data.success) {
                setCities(response.data.data.cities);
            } else {
                setError(response.data.message || "Failed to fetch cities");
            }
        } catch (error) {
            console.error("Error fetching cities:", error);
            setError("Failed to fetch cities. Please try again.");
        } finally {
            setLoading(false);
        }
    };

   
    useEffect(() => {
        fetchCities();
    }, [isActive]);

    // Handle refresh after adding new city
    const handleCityAdded = () => {
        fetchCities();
    };

    // Filter cities by search term
    const filteredCities = cities.filter(city =>
        city.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        city.region.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="bg-transparent lg:ml-[287px] min-h-screen">
            {/* Modals */}
            <UpdateCityModal
                isOpen={updateCityModal}
                onClose={closeUpdateModal}
                city={selectedCityIndex !== null ? filteredCities[selectedCityIndex] : null}
                onCityUpdated={handleCityAdded}
            />
            <AddCityModal isOpen={addCityModal} onClose={closeAddModal} onCityAdded={handleCityAdded} />
            <DeleteCityModal
                isOpen={deleteCityModal}
                onClose={closeDeleteModal}
                city={selectedCityIndex !== null ? filteredCities[selectedCityIndex] : null}
                onCityDeleted={handleCityAdded}
            />

            <div className="px-4 py-4 sm:px-6 md:px-6 md:py-4">

                {/* Header Controls */}
                <div className="w-full flex flex-col sm:flex-row gap-3 sm:gap-4 justify-between items-stretch sm:items-center">
                    {/* Search */}
                    <div className="w-full sm:flex-1 sm:max-w-md">
                        <div className="relative">
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="bg-white text-black border outline-none border-[#E6E6E8] h-[50px] w-full rounded-lg pl-3 pr-11 text-sm sm:text-base"
                                placeholder="Search cities..."
                            />
                            <img
                                src={search}
                                alt="Search Icon"
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 w-[18px] opacity-70"
                            />
                        </div>
                    </div>

                    {/* Add City Button */}
                    <div className="w-full sm:w-auto">
                        <button
                            onClick={openAddModal}
                            className="w-full sm:w-[180px] md:w-[200px] flex items-center justify-center gap-2 px-4 sm:px-6 py-3 bg-[#171716] cursor-pointer text-white rounded-lg font-[400] hover:bg-[#2a2a2a] transition-colors duration-200 h-[50px] text-sm sm:text-base"
                        >
                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                                className="flex-shrink-0"
                            >
                                <path
                                    d="M12 5V19M5 12H19"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                            Add City
                        </button>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mt-4 p-3 sm:p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm sm:text-base">
                        {error}
                    </div>
                )}

                {/* Loading State - Skeleton Cards */}
                {loading && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 lg:gap-6 mt-6">
                        {[...Array(8)].map((_, index) => (
                            <div
                                key={index}
                                className="bg-white rounded-xl border border-[#EBEBEC] overflow-hidden shadow-sm animate-pulse flex flex-col"
                            >
                                {/* Top Buttons Skeleton */}
                                <div className="absolute top-3 sm:top-4 left-3 sm:left-4 z-10">
                                    <div className="w-8 h-8 sm:w-9 sm:h-9 bg-gray-200 rounded-full"></div>
                                </div>
                                <div className="absolute top-3 sm:top-4 right-3 sm:right-4 z-10">
                                    <div className="w-8 h-8 sm:w-9 sm:h-9 bg-gray-200 rounded-full"></div>
                                </div>

                                {/* City Image Skeleton */}
                                <div className="p-2 sm:p-3">
                                    <div className="bg-gray-200 rounded-xl w-full h-40 sm:h-48"></div>
                                </div>

                                {/* City Info Skeleton */}
                                <div className="py-3 px-4 sm:px-6 bg-white flex flex-col flex-1">
                                    {/* Title + Status Skeleton */}
                                    <div className="flex items-center justify-between mb-2 gap-2">
                                        <div className="h-6 w-32 bg-gray-200 rounded"></div>
                                        <div className="h-6 w-16 bg-gray-200 rounded-full"></div>
                                    </div>

                                    {/* Region & Country Skeleton */}
                                    <div className="space-y-1 mb-3">
                                        <div className="h-4 w-40 bg-gray-200 rounded"></div>
                                        <div className="h-4 w-36 bg-gray-200 rounded"></div>
                                    </div>

                                    {/* Description Skeleton */}
                                    <div className="space-y-2 flex-1 mb-3">
                                        <div className="h-3 w-full bg-gray-200 rounded"></div>
                                        <div className="h-3 w-full bg-gray-200 rounded"></div>
                                        <div className="h-3 w-3/4 bg-gray-200 rounded"></div>
                                    </div>

                                    {/* Button Skeleton */}
                                    <div className="h-10 w-full bg-gray-200 rounded-lg"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* City Cards */}
                {!loading && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 lg:gap-6 mt-6">
                        {filteredCities.length === 0 ? (
                            <div className="col-span-full text-center py-8 sm:py-12">
                                <p className="text-gray-500 text-base sm:text-lg">No cities found</p>
                                {searchTerm && (
                                    <p className="text-gray-400 text-sm mt-2">
                                        Try adjusting your search term or filter
                                    </p>
                                )}
                            </div>
                        ) : (
                            filteredCities.map((city, index) => (
                                <div
                                    key={city.id}
                                    className="bg-white rounded-xl relative border border-[#EBEBEC] overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col"
                                >
                                    <button
                                        onClick={() =>
                                            navigate(`/sadmin/CityMap/${city.id}`, { state: { city } })
                                        }
                                        className="p-1.5 sm:p-2 rounded-full bg-gray-100 hover:bg-gray-200 cursor-pointer absolute top-3 sm:top-4 left-3 sm:left-4 z-10 transition-colors duration-200"
                                        title="View on Map"
                                    >
                                        <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                                    </button>

                                    {/* Menu Button */}
                                    <div className="absolute top-3 sm:top-4 right-3 sm:right-4 z-10">
                                        <button
                                            onClick={() =>
                                                setOpenMenuIndex(openMenuIndex === index ? null : index)
                                            }
                                            className="p-1.5 sm:p-2 rounded-full bg-gray-100 hover:bg-gray-200 cursor-pointer transition-colors duration-200"
                                        >
                                            <MoreVertical className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                                        </button>

                                        {/* Popup Menu */}
                                        {openMenuIndex === index && (
                                            <div className="absolute right-0 sm:right-5 mt-1 sm:mt-[-10px] w-32 sm:w-38 bg-white border border-gray-200 rounded-lg shadow-lg z-20">
                                                <button
                                                    onClick={() => openUpdateModal(index)}
                                                    className="flex items-center gap-2 w-full px-3 sm:px-4 py-2 sm:py-3 cursor-pointer border-b border-gray-200 border-dashed hover:bg-gray-50 text-sm"
                                                >
                                                    <Pencil className="w-3 h-3 sm:w-4 sm:h-4" /> Edit
                                                </button>
                                                <button
                                                    onClick={() => openDeleteModal(index)}
                                                    className="flex items-center gap-2 w-full px-3 sm:px-4 py-2 sm:py-3 cursor-pointer hover:bg-gray-50 text-sm"
                                                >
                                                    <Trash className="w-3 h-3 sm:w-4 sm:h-4" /> Delete
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {/* City Image */}
                                    <div className="p-2 sm:p-3">
                                        {city.image ? (
                                            <img
                                                src={city.image[0]}
                                                alt={city.name}
                                                className="object-cover rounded-xl w-full h-40 sm:h-48"
                                            />
                                        ) : (
                                            <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl w-full h-40 sm:h-48 flex items-center justify-center">
                                                <div className="text-center px-2">
                                                    <ImageIcon className="w-8 h-8 sm:w-12 sm:h-12 text-gray-400 mx-auto mb-2 sm:mb-3" />
                                                    <p className="text-gray-500 text-xs sm:text-sm font-medium">Image pending to add</p>
                                                    <p className="text-gray-400 text-xs mt-1 hidden sm:block">No image uploaded yet</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* City Title + Description */}
                                    <div className="py-3 px-4 sm:px-6 bg-white flex flex-col flex-1">
                                        <div className="flex items-start sm:items-center justify-between mb-2 gap-2">
                                            <h2 className="text-lg sm:text-xl font-semibold text-[#131313] leading-tight">
                                                {city.name}
                                            </h2>
                                            <span className={`px-2 py-1 text-xs rounded-full whitespace-nowrap flex-shrink-0 ${
                                                city.isActive
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-red-100 text-red-800'
                                            }`}>
                                                {city.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>

                                        <div className="space-y-1 mb-3">
                                            <p className="text-xs sm:text-sm text-gray-600">
                                                <strong>Region:</strong> {city.region}
                                            </p>
                                            <p className="text-xs sm:text-sm text-gray-600">
                                                <strong>Country:</strong> {city.country}
                                            </p>
                                        </div>

                                        <p className="text-xs sm:text-sm text-[#717171] flex-1 line-clamp-3 leading-relaxed">
                                            {city.description || "Data pending to add"}
                                        </p>

                                        {/* View Details Button */}
                                        <Link
                                            to={`/sadmin/Cities/${city.id}`}
                                            className="mt-3 sm:mt-4 w-full text-center bg-[#171716] text-white text-xs sm:text-sm font-medium py-2.5 sm:py-3 px-4 rounded-lg transition hover:bg-[#2a2a2a] active:bg-[#0a0a0a]"
                                        >
                                            View Details
                                        </Link>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Cities;
