import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import { FaChevronDown } from "react-icons/fa";
import { updateCategory } from "../../../API/sAdminService";

function UpdateCategoryModal({ isOpen, onClose, category, onCategoryUpdated }) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [type, setType] = useState("");
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    
    // API states
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    
    // Category types
    const categoryTypes = [
        { value: "attraction", label: "Attraction" },
        { value: "restaurant", label: "Restaurant" },
        { value: "accommodation", label: "Accommodation" },
        { value: "helpful_thing", label: "Helpful Thing" }
    ];

    // Populate form with existing data when category changes
    useEffect(() => {
        if (category && isOpen) {
            setName(category.name || "");
            setDescription(category.description || "");
            setType(category.type || "");
        }
    }, [category, isOpen]);

    // Clear form when modal closes
    useEffect(() => {
        if (!isOpen) {
            setName("");
            setDescription("");
            setType("");
            setError("");
            setIsDropdownOpen(false);
        }
    }, [isOpen]);

    const handleTypeSelect = (selectedType) => {
        setType(selectedType.value);
        setIsDropdownOpen(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        // Validation
        if (!type) {
            setError("Please select a category type");
            setLoading(false);
            return;
        }

        try {
            const payload = {
                name: name.trim(),
                description: description.trim() || null,
                type: type
            };

            const response = await updateCategory(category.id, payload);
            
            if (response.data.success) {
                console.log("Category updated successfully:", response.data);
                onClose();
                // Refresh category list if callback provided
                if (onCategoryUpdated) {
                    onCategoryUpdated();
                }
            } else {
                setError(response.data.message || "Failed to update category");
            }
        } catch (error) {
            console.error("Error updating category:", error);
            setError(error.response?.data?.message || "Failed to update category. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const getSelectedTypeLabel = () => {
        const selectedType = categoryTypes.find(t => t.value === type);
        return selectedType ? selectedType.label : "Select category type";
    };

    if (!isOpen) return null;

    return (
        <motion.div
            className="bg-black/50 backdrop-blur-lg fixed inset-0 z-50 overflow-y-scroll poppins"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
        >
            <div className="flex justify-center items-center min-h-screen py-10">
                <motion.div
                    className="bg-white rounded-xl w-[90%] sm:w-[40rem] p-6"
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.8 }}
                    transition={{ duration: 0.3 }}
                >
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <h2 className="text-2xl font-semibold text-center">Update Category</h2>

                        {/* Error Message */}
                        {error && (
                            <div className="w-full p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        {/* Category Name */}
                        <Input 
                            label="Category Name" 
                            value={name} 
                            setValue={setName} 
                            required 
                            disabled={loading}
                        />

                        {/* Category Type Dropdown */}
                        <div>
                            <p className="mb-1 font-medium">Category Type</p>
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => !loading && setIsDropdownOpen(!isDropdownOpen)}
                                    disabled={loading}
                                    className="w-full py-3 px-4 rounded-xl border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-left flex items-center justify-between bg-white disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <span className={type ? "text-black" : "text-gray-400"}>
                                        {getSelectedTypeLabel()}
                                    </span>
                                    <FaChevronDown 
                                        className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}
                                    />
                                </button>
                                
                                {isDropdownOpen && !loading && (
                                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg">
                                        {categoryTypes.map((categoryType) => (
                                            <button
                                                key={categoryType.value}
                                                type="button"
                                                onClick={() => handleTypeSelect(categoryType)}
                                                className="w-full px-4 py-3 text-left hover:bg-gray-100 focus:bg-gray-100 focus:outline-none first:rounded-t-xl last:rounded-b-xl"
                                            >
                                                {categoryType.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <p className="mb-1 font-medium">Description (Optional)</p>
                            <textarea
                                placeholder="Enter category description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={3}
                                className="w-full py-3 px-4 rounded-xl border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                disabled={loading}
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3 mt-4">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={loading}
                                className="w-1/2 py-3 rounded-lg border border-gray-300 bg-gray-100 text-black disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-1/2 py-3 rounded-lg bg-black text-white disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? "Updating..." : "Update Category"}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </motion.div>
    );
}

function Input({ label, value, setValue, type = "text", required = false, disabled = false }) {
    return (
        <div>
            <p className="mb-1 font-medium">{label}</p>
            <input
                type={type}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full py-3 px-4 rounded-xl border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required={required}
                disabled={disabled}
                placeholder={`Enter ${label.toLowerCase()}`}
            />
        </div>
    );
}

UpdateCategoryModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    category: PropTypes.object,
    onCategoryUpdated: PropTypes.func,
};

export default UpdateCategoryModal;