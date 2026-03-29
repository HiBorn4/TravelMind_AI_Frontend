import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { motion } from "framer-motion";
import deleteicon from "./assets/DeleteIcon.png";
import Blockicon from "./assets/BlockIcon.png";
import search from "./assets/search.png";
import image1 from "./assets/pic1.png";
import image2 from "./assets/pic2.png";
import image3 from "./assets/pic3.png";
import image4 from "./assets/pic4.png";
import image5 from "./assets/pic5.png";
import image6 from "./assets/pic6.png";
import image7 from "./assets/pic7.png";
import image8 from "./assets/pic8.png";
import View from "./assets/view.png";
import ActiveImg from "./assets/ActiveImg.png";
import BlockCityAdminModal from "../../Modals/CityAdminModals/BlockCityAdminModal";
import UnBlockCityAdminModal from "../../Modals/CityAdminModals/UnBlockCityAdminModal";
import DeleteCityAdminModal from "../../Modals/CityAdminModals/DeleteCityAdminModal";
import AddCityAdminModal from "../../Modals/CityAdminModals/AddAdminCityModal";
import UpdateCityAdminModal from "../../Modals/CityAdminModals/UpdateCityAdminModal";
import { Pencil } from "lucide-react";
import { Link } from "react-router-dom";
import { getCityAdmins, toggleCityAdmin, deleteCityAdmin } from "../../../API/sAdminService";

const filterOptions = ["Active CityAdmin", "Inactive CityAdmin", "All CityAdmin"];

function CityAdmin() {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [selectedRange, setSelectedRange] = useState("All CityAdmin");

    const [deleteCityAdminModal, setDeleteCityAdminModal] = useState(false);
    const [blockCityAdminModal, setBlockCityAdminModal] = useState(false);
    const [unBlockCityAdminModal, setUnBlockCityAdminModal] = useState(false);
    const [updateCityAdminModal, setUpdateCityAdminModal] = useState(false);
    const [addCityAdminModal, setAddCityAdminModal] = useState(false);

    const [selectedCityAdminIndex, setSelectedCityAdminIndex] = useState(null);

    // API state management
    const [cityAdmins, setCityAdmins] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    const dropdownRef = useRef(null);

    const handleSelect = (range) => {
        setSelectedRange(range);
        setDropdownOpen(false);
    };

    // Fetch city admins from API
    const fetchCityAdmins = async () => {
        setLoading(true);
        setError("");
        try {
            let response;
            if (selectedRange === "Active CityAdmin") {
                response = await getCityAdmins(true);
            } else if (selectedRange === "Inactive CityAdmin") {
                response = await getCityAdmins(false);
            } else {
                // If "All CityAdmin" is selected, don't pass any parameter
                response = await getCityAdmins();
            }

            if (response.data.success) {
                setCityAdmins(response.data.data.cityAdmins);
            } else {
                setError(response.data.message || "Failed to fetch city admins");
            }
        } catch (error) {
            console.error("Error fetching city admins:", error);
            setError("Failed to fetch city admins. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // Load city admins on component mount and when filter changes
    useEffect(() => {
        fetchCityAdmins();
    }, [selectedRange]);

    // Handle refresh after adding/updating admins
    const handleAdminUpdated = () => {
        fetchCityAdmins();
    };

    const openDeleteModal = (index) => {
        setSelectedCityAdminIndex(index);
        setDeleteCityAdminModal(true);
    };
    const closeDeleteModal = () => setDeleteCityAdminModal(false);

    const openUpdateModal = (index) => {
        setSelectedCityAdminIndex(index); // Fixed: added missing parameter
        setUpdateCityAdminModal(true);
    };
    const closeUpdateModal = () => setUpdateCityAdminModal(false);

    const openAddModal = () => { // Fixed: removed unused index parameter
        setAddCityAdminModal(true);
    };
    const closeAddModal = () => setAddCityAdminModal(false);

    const openBlockModal = (index) => {
        setSelectedCityAdminIndex(index);
        setBlockCityAdminModal(true);
    };
    const closeBlockModal = () => setBlockCityAdminModal(false);

    const openUnBlockModal = (index) => {
        setSelectedCityAdminIndex(index);
        setUnBlockCityAdminModal(true);
    };
    const closeUnBlockModal = () => setUnBlockCityAdminModal(false);

    const handleBlockCityAdmin = () => {
        closeBlockModal();
        handleAdminUpdated();
    };

    const handleUnblockCityAdmin = () => {
        closeUnBlockModal();
        handleAdminUpdated();
    };

    const handleDeleteCityAdmin = () => {
        closeDeleteModal();
        handleAdminUpdated();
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

    const filteredData = cityAdmins.filter((cityAdmin) => {
        const matchesSearch = cityAdmin.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            cityAdmin.email?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesSearch;
    });


    return (
        <div className="bg-transparent lg:ml-[287px] min-h-screen">

            <UpdateCityAdminModal
                isOpen={updateCityAdminModal}
                onClose={closeUpdateModal}
                cityAdmin={selectedCityAdminIndex !== null ? filteredData[selectedCityAdminIndex] : null}
                onAdminUpdated={handleAdminUpdated}
            />

            <AddCityAdminModal
                isOpen={addCityAdminModal}
                onClose={closeAddModal}
                onAdminAdded={handleAdminUpdated}
            />
            <BlockCityAdminModal
                isOpen={blockCityAdminModal}
                onClose={closeBlockModal}
                onConfirm={handleAdminUpdated}
                cityAdmin={selectedCityAdminIndex !== null ? filteredData[selectedCityAdminIndex] : null}
            />
            <UnBlockCityAdminModal
                isOpen={unBlockCityAdminModal}
                onClose={closeUnBlockModal}
                onConfirm={handleAdminUpdated}
                cityAdmin={selectedCityAdminIndex !== null ? filteredData[selectedCityAdminIndex] : null}
            />

            <DeleteCityAdminModal
                isOpen={deleteCityAdminModal}
                onClose={closeDeleteModal}
                onConfirm={handleAdminUpdated}
                cityAdmin={selectedCityAdminIndex !== null ? filteredData[selectedCityAdminIndex] : null}
            />

            <div className="px-4 py-4 sm:px-6 md:px-6 md:py-4">

                {/* Header Controls */}
                <div className="w-full flex flex-col sm:flex-row gap-3 sm:gap-4 justify-between items-stretch sm:items-center">
                    <div className="w-full flex flex-col sm:flex-row gap-3 sm:gap-4">
                        {/* Search */}
                        <div className="w-full sm:flex-1 sm:max-w-sm">
                            <div className="relative">
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="bg-white text-black border outline-none border-[#E6E6E8] h-[50px] w-full rounded-lg pl-3 pr-11 text-sm sm:text-base"
                                    placeholder="Search admins..."
                                />
                                <img
                                    src={search}
                                    alt="Search Icon"
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 w-[18px] opacity-70"
                                />
                            </div>
                        </div>

                        {/* Filter Dropdown */}
                        <div ref={dropdownRef} className="relative w-full sm:w-auto sm:min-w-[200px]">
                            <button
                                onClick={() => setDropdownOpen(!dropdownOpen)}
                                className="w-full flex justify-between items-center cursor-pointer px-4 py-3 border border-[#E4E4E4] bg-white rounded-lg font-medium text-[#311820] h-[50px] text-sm sm:text-base"
                            >
                                <span className="truncate">{selectedRange}</span>
                                {dropdownOpen ? <ChevronUp size={18} className="flex-shrink-0 ml-2" /> : <ChevronDown size={18} className="flex-shrink-0 ml-2" />}
                            </button>

                            {dropdownOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: -5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3 }}
                                    className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg"
                                >
                                    {filterOptions.map((range) => (
                                        <div
                                            key={range}
                                            onClick={() => handleSelect(range)}
                                            className={`px-4 py-3 cursor-pointer hover:bg-gray-100 text-sm sm:text-base ${range === selectedRange ? "bg-gray-100 font-medium" : ""
                                                }`}
                                        >
                                            {range}
                                        </div>
                                    ))}
                                </motion.div>
                            )}
                        </div>
                    </div>

                    {/* Add Button */}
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
                            <span className="hidden sm:inline">City Admin</span>
                            <span className="sm:hidden">Add Admin</span>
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
                    <div className="mt-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[...Array(6)].map((_, index) => (
                                <div key={index} className="bg-white rounded-xl border border-[#E6E6E8] p-5 shadow-sm animate-pulse">
                                    {/* Header Skeleton */}
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex-1 min-w-0">
                                            <div className="h-5 w-32 bg-gray-200 rounded mb-2"></div>
                                            <div className="h-4 w-40 bg-gray-200 rounded"></div>
                                        </div>
                                        <div className="h-4 w-8 bg-gray-200 rounded ml-2"></div>
                                    </div>

                                    {/* Details Skeleton */}
                                    <div className="space-y-3 mb-4">
                                        <div className="flex items-center gap-2">
                                            <div className="h-4 w-20 bg-gray-200 rounded"></div>
                                            <div className="h-4 w-24 bg-gray-200 rounded"></div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="h-4 w-20 bg-gray-200 rounded"></div>
                                            <div className="h-6 w-20 bg-gray-200 rounded-full"></div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="h-4 w-20 bg-gray-200 rounded"></div>
                                            <div className="h-4 w-28 bg-gray-200 rounded"></div>
                                        </div>
                                    </div>

                                    {/* Actions Skeleton */}
                                    <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-100">
                                        <div className="w-9 h-9 bg-gray-200 rounded"></div>
                                        <div className="w-9 h-9 bg-gray-200 rounded"></div>
                                        <div className="w-9 h-9 bg-gray-200 rounded"></div>
                                        <div className="w-9 h-9 bg-gray-200 rounded-full"></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Card View for All Screens */}
                {!loading && (
                    <div className="mt-4">
                        {filteredData.length === 0 ? (
                            <div className="text-center py-8 sm:py-12">
                                <p className="text-gray-500 text-base">
                                    {searchTerm ? "No city admins found matching your search" : "No city admins found"}
                                </p>
                            </div>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5 }}
                                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                            >
                                {filteredData.map((cityAdmin, index) => {
                                    const originalIndex = cityAdmins.findIndex(admin => admin === cityAdmin);
                                    return (
                                        <div key={cityAdmin.id || index} className="bg-white rounded-xl border border-[#E6E6E8] p-5 shadow-sm hover:shadow-lg transition-all duration-200">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="text-lg font-semibold text-[#131313] truncate mb-1">
                                                        {cityAdmin.firstName} {cityAdmin.lastName}
                                                    </h3>
                                                    <p className="text-sm text-gray-600 truncate">
                                                        {cityAdmin.email || "Email pending to add"}
                                                    </p>
                                                </div>
                                                <span className="text-sm text-gray-500 ml-2">#{index + 1}</span>
                                            </div>

                                            <div className="space-y-3 mb-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm text-gray-500 font-medium min-w-[80px]">City:</span>
                                                    <span className="text-sm text-gray-900 font-medium truncate">
                                                        {cityAdmin.assignedCity?.name || "Pending"}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm text-gray-500 font-medium min-w-[80px]">Status:</span>
                                                    <button
                                                        className={`px-3 py-1 rounded-full text-xs font-medium ${cityAdmin.isActive
                                                            ? "bg-[#34C75924] text-[#34A853]"
                                                            : "bg-[#FAE3E3] text-[#E93F33]"
                                                            }`}
                                                    >
                                                        {cityAdmin.isActive ? "Active" : "Inactive"}
                                                    </button>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm text-gray-500 font-medium min-w-[80px]">Last Login:</span>
                                                    <span className="text-sm text-gray-900">
                                                        {cityAdmin.lastLogin
                                                            ? new Date(cityAdmin.lastLogin).toLocaleString('en-US', {
                                                                month: 'short',
                                                                day: 'numeric',
                                                                year: 'numeric',
                                                                hour: 'numeric',
                                                                minute: '2-digit',
                                                                hour12: true
                                                            })
                                                            : "Never"
                                                        }
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-100">
                                                <div
                                                    onClick={() =>
                                                        cityAdmin.isActive
                                                            ? openBlockModal(originalIndex)
                                                            : openUnBlockModal(originalIndex)
                                                    }
                                                    className="w-9 h-9 cursor-pointer hover:scale-110 transition-transform duration-200"
                                                    title={cityAdmin.isActive ? "Block CityAdmin" : "Unblock CityAdmin"}
                                                >
                                                    <img
                                                        src={cityAdmin.isActive ? ActiveImg : Blockicon}
                                                        className="w-full h-full object-contain"
                                                        alt={cityAdmin.isActive ? "Block" : "Unblock"}
                                                    />
                                                </div>
                                                <div
                                                    onClick={() => openDeleteModal(originalIndex)}
                                                    className="w-9 h-9 cursor-pointer hover:scale-110 transition-transform duration-200"
                                                    title="Delete CityAdmin"
                                                >
                                                    <img
                                                        src={deleteicon}
                                                        className="w-full h-full object-contain"
                                                        alt="Delete"
                                                    />
                                                </div>
                                                <Link
                                                    to={`/sadmin/CityAdmin/${cityAdmin.id}`}
                                                    className="w-9 h-9 cursor-pointer hover:scale-110 transition-transform duration-200"
                                                    title="View Details"
                                                >
                                                    <img
                                                        src={View}
                                                        className="w-full h-full object-contain"
                                                        alt="View"
                                                    />
                                                </Link>
                                                <div
                                                    onClick={() => openUpdateModal(originalIndex)}
                                                    className="w-9 h-9 rounded-full border border-[#66646444] cursor-pointer flex items-center justify-center hover:bg-gray-50 transition-colors duration-200"
                                                    title="Edit CityAdmin"
                                                >
                                                    <Pencil size={16} className="text-[#787a7c]" strokeWidth={1.5} />
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </motion.div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default CityAdmin;