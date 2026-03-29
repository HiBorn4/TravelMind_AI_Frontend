import React, { useState, useEffect, useRef } from "react";
import search from "./assets/search.png";
import UpdateCategoryModal from "../../Modals/CategoryModals/UpdateCategoryModal";
import AddCategoryModal from "../../Modals/CategoryModals/AddCategoryModal";
import DeleteCategoryModal from "../../Modals/CategoryModals/DeleteCategoryModal";
import { motion } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";

import { Link } from "react-router-dom";
import { MoreVertical, Pencil, Trash } from "lucide-react";
import { getCategory } from "../../../API/sAdminService";

function Categories() {
  const [deleteCategoryModal, setDeleteCategoryModal] = useState(false);
  const [addCategoryModal, setAddCategoryModal] = useState(false);
  const [updateCategoryModal, setUpdateCategoryModal] = useState(false);

  const [selectedCategoryIndex, setSelectedCategoryIndex] = useState(null);
  const [openMenuIndex, setOpenMenuIndex] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Filter state
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("All Categories");
  const dropdownRef = useRef(null);
  
  // API state management
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Filter options
  const filterOptions = [
    "All Categories",
    "Attraction", 
    "Restaurant",
    "Accommodation",
    "Helpful Thing"
  ];

  // ---------------- Modal Handlers ----------------
  const openDeleteModal = (index) => {
    setSelectedCategoryIndex(index);
    setDeleteCategoryModal(true);
    setOpenMenuIndex(null);
  };
  const closeDeleteModal = () => setDeleteCategoryModal(false);

  const openUpdateModal = (index) => {
    setSelectedCategoryIndex(index);
    setUpdateCategoryModal(true);
    setOpenMenuIndex(null);
  };
  const closeUpdateModal = () => setUpdateCategoryModal(false);

  const openAddModal = () => setAddCategoryModal(true);
  const closeAddModal = () => setAddCategoryModal(false);

  // Fetch categories from API
  const fetchCategories = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getCategory();
      if (response.data.success) {
        setCategories(response.data.data.categories);
      } else {
        setError(response.data.message || "Failed to fetch categories");
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      setError("Failed to fetch categories. Please try again.");
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchCategories();
  }, []);

  
  const handleCategoryUpdated = () => {
    fetchCategories();
  };

 
  const handleDeleteCategory = () => {
    closeDeleteModal();
    handleCategoryUpdated();
  };

  
  const handleFilterSelect = (filter) => {
    setSelectedFilter(filter);
    setDropdownOpen(false);
  };

  // Get type display label
  const getTypeLabel = (type) => {
    const typeLabels = {
      'attraction': 'Attraction',
      'restaurant': 'Restaurant', 
      'accommodation': 'Accommodation',
      'helpful_thing': 'Helpful Thing'
    };
    return typeLabels[type] || type;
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

  // Filter categories by search term and type
  const filteredCategories = categories.filter(category => {
    const matchesSearch = category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         category.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = selectedFilter === "All Categories" ||
                         getTypeLabel(category.type) === selectedFilter;
    
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="bg-transparent lg:ml-[287px] min-h-screen">
      {/* Modals */}
      <UpdateCategoryModal 
        isOpen={updateCategoryModal} 
        onClose={closeUpdateModal}
        category={selectedCategoryIndex !== null ? filteredCategories[selectedCategoryIndex] : null}
        onCategoryUpdated={handleCategoryUpdated}
      />
      <AddCategoryModal 
        isOpen={addCategoryModal} 
        onClose={closeAddModal}
        onCategoryAdded={handleCategoryUpdated}
      />
      <DeleteCategoryModal
        isOpen={deleteCategoryModal}
        onClose={closeDeleteModal}
        onConfirm={handleDeleteCategory}
        category={selectedCategoryIndex !== null ? filteredCategories[selectedCategoryIndex] : null}
      />

      <div className="md:px-6 md:py-4 p-4">
        <style>{`::-webkit-scrollbar { display: none; }`}</style>

        {/* Header Controls */}
        <div className="w-full flex flex-col md:flex-row gap-3 justify-between items-center">
          <div className="w-full flex flex-wrap gap-3">
            {/* Search */}
            <div className="w-full sm:w-[350px]">
              <div className="relative">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-white text-black border outline-none border-[#E6E6E8] h-[50px] w-full rounded-lg pl-3 pr-11"
                  placeholder="Search categories..."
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
                className="w-full flex justify-between items-center cursor-pointer px-4 py-3 border border-[#E4E4E4] bg-white rounded-lg font-medium text-[#311820] h-[50px]"
              >
                {selectedFilter}
                {dropdownOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>

              {dropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg"
                >
                  {filterOptions.map((filter) => (
                    <div
                      key={filter}
                      onClick={() => handleFilterSelect(filter)}
                      className={`px-4 py-3 cursor-pointer hover:bg-gray-100 ${
                        filter === selectedFilter ? "bg-gray-100 font-medium" : ""
                      }`}
                    >
                      {filter}
                    </div>
                  ))}
                </motion.div>
              )}
            </div>
          </div>

          {/* Add Category Button */}
          <div className="w-full md:w-auto">
            <button
              onClick={openAddModal}
              className="w-[200px] flex items-center justify-center gap-2 px-6 py-3 bg-[#171716] cursor-pointer text-white rounded-lg font-[400] hover:bg-[#171716] transition-colors duration-200 h-[50px]"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12 5V19M5 12H19"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Category
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {/* Loading State - Skeleton Cards */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
            {[...Array(6)].map((_, index) => (
              <div
                key={index}
                className="bg-white rounded-xl border border-[#EBEBEC] relative animate-pulse"
              >
                {/* Menu Button Skeleton */}
                <div className="absolute top-2 right-2 z-20">
                  <div className="w-9 h-9 bg-gray-200 rounded-full"></div>
                </div>

                {/* Content Skeleton */}
                <div className="py-3 px-6 bg-white flex flex-col">
                  {/* Title Skeleton */}
                  <div className="h-6 w-2/3 bg-gray-200 rounded mb-2"></div>

                  {/* Type Skeleton */}
                  <div className="h-4 w-32 bg-gray-200 rounded mb-2"></div>

                  {/* Description Skeleton */}
                  <div className="space-y-2">
                    <div className="h-4 w-full bg-gray-200 rounded"></div>
                    <div className="h-4 w-full bg-gray-200 rounded"></div>
                    <div className="h-4 w-3/4 bg-gray-200 rounded"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Category Cards */}
        {!loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
          {filteredCategories.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-500 text-lg">No categories found</p>
              {searchTerm && (
                <p className="text-gray-400 text-sm mt-2">
                  Try adjusting your search term
                </p>
              )}
            </div>
          ) : (
            filteredCategories.map((category, index) => (
            <div
              key={category.id}
              className="bg-white rounded-xl relative border border-[#EBEBEC]"
              // ✅ REMOVED overflow-hidden to prevent menu clipping
            >
              {/* Menu Button */}
              <div className="absolute top-2 right-2 z-20">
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
                  <div 
                    className="absolute right-3 mt-0 w-32 bg-white border border-gray-200 rounded-lg shadow-lg z-30"
                  >
                    <button
                      onClick={() => openUpdateModal(index)}
                      className="flex items-center gap-2 w-full px-4 py-3 cursor-pointer border-b border-gray-200 border-dashed hover:bg-gray-50 transition-colors"
                    >
                      <Pencil className="w-4 h-4" /> Edit
                    </button>
                    <button
                      onClick={() => openDeleteModal(index)}
                      className="flex items-center gap-2 w-full px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors"
                      // ✅ Added hover effect
                    >
                      <Trash className="w-4 h-4" /> Delete
                    </button>
                  </div>
                )}
              </div>

              {/* Category Title + Description */}
              <div className="py-3 px-6 bg-white flex flex-col flex-1">
                <h2 className="text-xl font-semibold text-[#131313] mb-2">
                  {category.name}
                </h2>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Type:</strong> {getTypeLabel(category.type)}
                </p>
                <p className="text-[16px] text-[#717171] flex-1">
                  {category.description || "Description pending to add"}
                </p>
              </div>
            </div>
            ))
          )}
        </div>
        )}
      </div>
      
      {/* ✅ Click outside to close menu */}
      {openMenuIndex !== null && (
        <div 
          className="fixed inset-0 z-10" 
          onClick={() => setOpenMenuIndex(null)}
        />
      )}
    </div>
  );
}

export default Categories;