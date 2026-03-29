import React, { useState, useRef } from "react";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import { FaChevronDown } from "react-icons/fa";
import Upload from "./../assets/Upload.png";
import { createCity } from "../../../API/sAdminService";

function AddCityModal({ isOpen, onClose, onCityAdded }) {
    const [name, setName] = useState("");
    const [region, setRegion] = useState("");
    const [location, setLocation] = useState("");
    const [isRegionDropdownOpen, setIsRegionDropdownOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Validation errors state
    const [validationErrors, setValidationErrors] = useState({});


    // Romanian regions (counties/județe)
    const romanianRegions = [
        "Alba", "Arad", "Argeș", "Bacău", "Bihor", "Bistrița-Năsăud", "Botoșani", "Brașov",
        "Brăila", "Buzău", "Caraș-Severin", "Călărași", "Cluj", "Constanța", "Covasna", "Dâmbovița",
        "Dolj", "Galați", "Giurgiu", "Gorj", "Harghita", "Hunedoara", "Ialomița", "Iași",
        "Ilfov", "Maramureș", "Mehedinți", "Mureș", "Neamț", "Olt", "Prahova", "Satu Mare",
        "Sălaj", "Sibiu", "Suceava", "Teleorman", "Timiș", "Tulcea", "Vaslui", "Vâlcea", "Vrancea",
        "București" // Capital city
    ];


    // Validation functions matching backend rules
    const validateName = (value) => {
        const trimmed = value.trim();
        if (!trimmed) return 'City name is required';
        if (trimmed.length < 2) return 'City name must be at least 2 characters';
        if (trimmed.length > 100) return 'City name must not exceed 100 characters';
        return '';
    };

    const validateRegion = (value) => {
        if (!value || !value.trim()) return 'Region is required';
        return '';
    };

    const validateLocation = (value) => {
        if (!value || !value.trim()) return 'Location is required';

        const coordinates = value.split(',').map(coord => parseFloat(coord.trim()));
        if (coordinates.length !== 2) {
            return 'Location must have exactly 2 coordinates (latitude, longitude)';
        }
        if (coordinates.some(isNaN)) {
            return 'Invalid location format. Please use format: latitude, longitude';
        }

        const [lat, lng] = coordinates;
        if (lat < -90 || lat > 90) {
            return 'Latitude must be between -90 and 90';
        }
        if (lng < -180 || lng > 180) {
            return 'Longitude must be between -180 and 180';
        }

        return '';
    };

    // Real-time validation handlers
    const handleNameChange = (value) => {
        setName(value);
        const error = validateName(value);
        setValidationErrors(prev => ({ ...prev, name: error }));
    };

    const handleLocationChange = (value) => {
        setLocation(value);
        const error = validateLocation(value);
        setValidationErrors(prev => ({ ...prev, location: error }));
    };

    // Validate all fields before submission
    const validateAllFields = () => {
        const errors = {
            name: validateName(name),
            region: validateRegion(region),
            location: validateLocation(location)
        };

        setValidationErrors(errors);
        return Object.values(errors).every(error => !error);
    };

    const handleRegionSelect = (selectedRegion) => {
        setRegion(selectedRegion);
        setIsRegionDropdownOpen(false);
        setValidationErrors(prev => ({ ...prev, region: '' }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        // Validate all fields
        if (!validateAllFields()) {
            setError('Please fix all validation errors before submitting');
            return;
        }

        setLoading(true);

        try {
            // Parse location string "lat, lng" into coordinates array [lng, lat]
            const coordinates = location.split(',').map(coord => parseFloat(coord.trim()));
            if (coordinates.length !== 2 || coordinates.some(isNaN)) {
                throw new Error("Invalid location format. Please use format: latitude, longitude");
            }

            // GeoJSON expects [longitude, latitude] format
            const payload = {
                name: name.trim(),
                region: region.trim(),
                location: {
                    type: "Point",
                    coordinates: [coordinates[1], coordinates[0]] // [lng, lat]
                }
            };

            const response = await createCity(payload);
            
            if (response.data.success) {
                console.log("City created successfully:", response.data);
                onClose();
                // Reset form
                setName("");
                setRegion("");
                setLocation("");
                // Refresh cities list
                if (onCityAdded) {
                    onCityAdded();
                }
            } else {
                setError(response.data.message || "Failed to create city");
            }
        } catch (error) {
            console.error("Error creating city:", error);

            // Handle backend validation errors
            if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
                const backendErrors = {};
                error.response.data.errors.forEach(err => {
                    backendErrors[err.field] = err.message;
                });
                setValidationErrors(prev => ({ ...prev, ...backendErrors }));
                setError(error.response.data.message || 'Validation failed');
            } else {
                setError(error.response?.data?.message || error.message || "Failed to create city. Please try again.");
            }
        } finally {
            setLoading(false);
        }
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
                        <h2 className="text-2xl font-semibold text-center">Add City</h2>

                        {/* Error Message */}
                        {error && (
                            <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        {/* City Name Input */}
                        <Input
                            label="City Name"
                            value={name}
                            setValue={handleNameChange}
                            disabled={loading}
                            error={validationErrors.name}
                        />

                        {/* Region Dropdown */}
                        <div>
                            <p className="mb-1 font-medium">Region</p>
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setIsRegionDropdownOpen(!isRegionDropdownOpen)}
                                    disabled={loading}
                                    className={`w-full py-3 px-4 rounded-xl border shadow-sm text-left flex justify-between items-center bg-white focus:outline-none focus:ring-2 disabled:bg-gray-100 disabled:cursor-not-allowed ${
                                        validationErrors.region
                                            ? 'border-red-500 focus:ring-red-500'
                                            : 'border-gray-300 focus:ring-blue-500'
                                    }`}
                                >
                                    <span className={region ? "text-black" : "text-gray-400"}>
                                        {region || "Select region"}
                                    </span>
                                    <FaChevronDown
                                        className={`transition-transform duration-200 ${isRegionDropdownOpen ? 'rotate-180' : ''}`}
                                    />
                                </button>
                                {isRegionDropdownOpen && !loading && (
                                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                                        {romanianRegions.map((regionOption, index) => (
                                            <button
                                                key={index}
                                                type="button"
                                                onClick={() => handleRegionSelect(regionOption)}
                                                className={`w-full px-4 py-3 text-left hover:bg-gray-100 ${region === regionOption ? "bg-gray-100 font-medium" : ""}`}
                                            >
                                                {regionOption}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                            {validationErrors.region && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.region}</p>
                            )}
                        </div>

                        {/* Location Input */}
                        <Input
                            label="Location (Latitude, Longitude)"
                            value={location}
                            setValue={handleLocationChange}
                            disabled={loading}
                            placeholder="40.71541156330812, -74.02626681191228"
                            error={validationErrors.location}
                        />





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
                                {loading ? "Adding..." : "Add City"}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </motion.div>
    );
}

function Input({ label, value, setValue, type = "text", required = false, readonly = false, disabled = false, placeholder = "", error = "" }) {
    return (
        <div>
            <p className="mb-1 font-medium">{label}</p>
            <input
                type={type}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={placeholder}
                className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                    error
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-gray-300 focus:ring-blue-500'
                } ${readonly || disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                required={required}
                readOnly={readonly}
                disabled={disabled}
            />
            {error && (
                <p className="text-red-500 text-sm mt-1">{error}</p>
            )}
        </div>
    );
}

function MultiSelectDropdown({ label, options, selected, toggleOption, isOpen, setIsOpen }) {
    return (
        <div>
            <p className="mb-1 font-medium">{label}</p>
            <div className="relative">
                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-full py-3 px-4 rounded-xl border border-gray-300 shadow-sm text-left flex justify-between items-center bg-white"
                >
                    <span className={selected.length ? "text-black" : "text-gray-300"}>
                        {selected.length ? selected.join(", ") : `Select ${label.toLowerCase()}`}
                    </span>
                    <FaChevronDown
                        className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    />
                </button>
                {isOpen && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                        {options.map((option, index) => (
                            <button
                                key={index}
                                type="button"
                                onClick={() => toggleOption(option)}
                                className={`w-full px-4 py-3 text-left hover:bg-gray-100 ${selected.includes(option) ? "bg-gray-100 font-medium" : ""
                                    }`}
                            >
                                {option}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

AddCityModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
};

export default AddCityModal;
