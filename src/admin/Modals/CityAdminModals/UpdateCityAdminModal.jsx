import React, { useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import { FaTimes, FaChevronDown, FaEye, FaEyeSlash } from "react-icons/fa";
import Upload from "./../assets/Upload.png";
import { updateCityAdmin, getCities } from "../../../API/sAdminService";

function UpdateCityAdminModal({ isOpen, onClose, cityAdmin, onAdminUpdated }) {
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [selectedCity, setSelectedCity] = useState("");
    const [selectedCityId, setSelectedCityId] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    
    // API states
    const [cities, setCities] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingCities, setLoadingCities] = useState(false);
    const [error, setError] = useState("");
    const fileInputRef = useRef(null);

    // Validation errors state
    const [validationErrors, setValidationErrors] = useState({});

    // Fetch cities from API
    const fetchCities = async () => {
        setLoadingCities(true);
        try {
            const response = await getCities(true); // Fetch active cities
            if (response.data.success) {
                setCities(response.data.data.cities);
            } else {
                setError("Failed to fetch cities");
            }
        } catch (error) {
            console.error("Error fetching cities:", error);
            setError("Failed to load cities. Please try again.");
        } finally {
            setLoadingCities(false);
        }
    };

    // Load cities when modal opens
    useEffect(() => {
        if (isOpen) {
            fetchCities();
        }
    }, [isOpen]);

    // Populate form with existing data when cityAdmin changes
    useEffect(() => {
        if (cityAdmin && isOpen) {
            setFirstName(cityAdmin.firstName || "");
            setLastName(cityAdmin.lastName || "");
            setEmail(cityAdmin.email || "");
            setPhone(cityAdmin.phone || "");
            setSelectedCity(cityAdmin.assignedCity?.name || "");
            setSelectedCityId(cityAdmin.assignedCity?.id || "");
        }
    }, [cityAdmin, isOpen]);

    // Clear form when modal closes
    useEffect(() => {
        if (!isOpen) {
            setFirstName("");
            setLastName("");
            setEmail("");
            setPhone("");
            setSelectedCity("");
            setSelectedCityId("");
            setPassword("");
            setShowPassword(false);
            setError("");
            setValidationErrors({});
            setIsDropdownOpen(false);
        }
    }, [isOpen]);

    // Validation functions matching backend rules
    const validateEmail = (value) => {
        const trimmed = value.trim();
        if (!trimmed) return 'Email is required';
        if (trimmed.length < 5) return 'Email must be at least 5 characters';
        if (trimmed.length > 255) return 'Email must not exceed 255 characters';
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(trimmed)) return 'Please provide a valid email address';
        return '';
    };

    const validatePassword = (value) => {
        // Password is optional in update, only validate if provided
        if (!value) return '';
        if (value.length < 8) return 'Password must be at least 8 characters';
        if (value.length > 255) return 'Password must not exceed 255 characters';
        return '';
    };

    const validateFirstName = (value) => {
        const trimmed = value.trim();
        if (!trimmed) return 'First name is required';
        if (trimmed.length < 2) return 'First name must be at least 2 characters';
        if (trimmed.length > 50) return 'First name must not exceed 50 characters';
        if (!/^[a-zA-Z]+$/.test(trimmed)) return 'First name must contain only letters';
        return '';
    };

    const validateLastName = (value) => {
        const trimmed = value.trim();
        if (!trimmed) return 'Last name is required';
        if (trimmed.length < 2) return 'Last name must be at least 2 characters';
        if (trimmed.length > 50) return 'Last name must not exceed 50 characters';
        if (!/^[a-zA-Z]+$/.test(trimmed)) return 'Last name must contain only letters';
        return '';
    };

    const validatePhone = (value) => {
        if (!value) return '';
        if (!/^\d+$/.test(value)) return 'Phone number must contain only numbers';
        return '';
    };

    // Real-time validation handlers
    const handleFirstNameChange = (value) => {
        setFirstName(value);
        const error = validateFirstName(value);
        setValidationErrors(prev => ({ ...prev, firstName: error }));
    };

    const handleLastNameChange = (value) => {
        setLastName(value);
        const error = validateLastName(value);
        setValidationErrors(prev => ({ ...prev, lastName: error }));
    };

    const handleEmailChange = (value) => {
        setEmail(value);
        const error = validateEmail(value);
        setValidationErrors(prev => ({ ...prev, email: error }));
    };

    const handlePasswordChange = (value) => {
        setPassword(value);
        const error = validatePassword(value);
        setValidationErrors(prev => ({ ...prev, password: error }));
    };

    const handlePhoneChange = (value) => {
        // Only allow numbers
        const numericValue = value.replace(/\D/g, '');
        setPhone(numericValue);
        const error = validatePhone(numericValue);
        setValidationErrors(prev => ({ ...prev, phone: error }));
    };

    // Validate all fields before submission
    const validateAllFields = () => {
        const errors = {
            firstName: validateFirstName(firstName),
            lastName: validateLastName(lastName),
            email: validateEmail(email),
            password: validatePassword(password),
            phone: validatePhone(phone)
        };

        if (!selectedCityId) {
            errors.city = 'Please select a city';
        }

        setValidationErrors(errors);
        return Object.values(errors).every(error => !error);
    };

    const handleCitySelect = (city) => {
        setSelectedCity(city.name);
        setSelectedCityId(city.id);
        setIsDropdownOpen(false);
        setValidationErrors(prev => ({ ...prev, city: '' }));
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
            const payload = {
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email: email.trim(),
                phone: phone.trim(),
                cityId: selectedCityId
            };

            // Only include password if it's provided
            if (password.trim()) {
                payload.password = password.trim();
            }

            const response = await updateCityAdmin(cityAdmin.id, payload);
            
            if (response.data.success) {
                console.log("City admin updated successfully:", response.data);
                onClose();
                // Refresh admin list if callback provided
                if (onAdminUpdated) {
                    onAdminUpdated();
                }
            } else {
                setError(response.data.message || "Failed to update city admin");
            }
        } catch (error) {
            console.error("Error updating city admin:", error);

            // Handle backend validation errors
            if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
                const backendErrors = {};
                error.response.data.errors.forEach(err => {
                    backendErrors[err.field] = err.message;
                });
                setValidationErrors(prev => ({ ...prev, ...backendErrors }));
                setError(error.response.data.message || 'Validation failed');
            } else {
                setError(error.response?.data?.message || "Failed to update city admin. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <motion.div
            className="bg-black/50 backdrop-blur-lg overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-[calc(100%)] max-h-full poppins"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
        >
            <div className="flex items-center justify-center py-10 w-full min-h-screen">
                <motion.div
                    className="bg-white rounded-xl w-[90%] sm:w-[40rem] p-3 flex flex-col items-center justify-center gap-2"
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.8 }}
                    transition={{ duration: 0.3 }}
                >
                 

                    <form onSubmit={handleSubmit} className="w-full p-6 flex flex-col gap-4">
                        <div className="text-center w-full">
                            <p className="text-2xl text-black font-semibold">
                                Update City Admin
                            </p>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="w-full p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        {/* First Name Input */}
                        <div className="w-full">
                            <p className="mb-1 font-medium">First Name</p>
                            <input
                                type="text"
                                placeholder="Enter first name"
                                value={firstName}
                                onChange={(e) => handleFirstNameChange(e.target.value)}
                                className={`w-full py-3 px-4 rounded-xl placeholder-gray-300 border shadow-sm focus:outline-none focus:ring-2 ${
                                    validationErrors.firstName
                                        ? 'border-red-500 focus:ring-red-500'
                                        : 'border-gray-300 focus:ring-blue-500'
                                }`}
                                disabled={loading}
                            />
                            {validationErrors.firstName && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.firstName}</p>
                            )}
                        </div>

                        {/* Last Name Input */}
                        <div className="w-full">
                            <p className="mb-1 font-medium">Last Name</p>
                            <input
                                type="text"
                                placeholder="Enter last name"
                                value={lastName}
                                onChange={(e) => handleLastNameChange(e.target.value)}
                                className={`w-full py-3 px-4 rounded-xl placeholder-gray-300 border shadow-sm focus:outline-none focus:ring-2 ${
                                    validationErrors.lastName
                                        ? 'border-red-500 focus:ring-red-500'
                                        : 'border-gray-300 focus:ring-blue-500'
                                }`}
                                disabled={loading}
                            />
                            {validationErrors.lastName && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.lastName}</p>
                            )}
                        </div>

                        {/* Email Input */}
                        <div className="w-full">
                            <p className="mb-1 font-medium">Email</p>
                            <input
                                type="email"
                                placeholder="admin@mail.com"
                                value={email}
                                onChange={(e) => handleEmailChange(e.target.value)}
                                className={`w-full py-3 px-4 rounded-xl placeholder-gray-300 border shadow-sm focus:outline-none focus:ring-2 ${
                                    validationErrors.email
                                        ? 'border-red-500 focus:ring-red-500'
                                        : 'border-gray-300 focus:ring-blue-500'
                                }`}
                                disabled={loading}
                            />
                            {validationErrors.email && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.email}</p>
                            )}
                        </div>

                        {/* Phone Input */}
                        <div className="w-full">
                            <p className="mb-1 font-medium">Phone</p>
                            <input
                                type="tel"
                                placeholder="Enter phone number"
                                value={phone}
                                onChange={(e) => handlePhoneChange(e.target.value)}
                                className={`w-full py-3 px-4 rounded-xl placeholder-gray-300 border shadow-sm focus:outline-none focus:ring-2 ${
                                    validationErrors.phone
                                        ? 'border-red-500 focus:ring-red-500'
                                        : 'border-gray-300 focus:ring-blue-500'
                                }`}
                                disabled={loading}
                            />
                            {validationErrors.phone && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.phone}</p>
                            )}
                        </div>

                        {/* Password Input */}
                        <div className="w-full">
                            <p className="mb-1 font-medium">New Password <span className="text-gray-500 text-sm">(leave empty to keep current)</span></p>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter new password (min 8 characters)"
                                    value={password}
                                    onChange={(e) => handlePasswordChange(e.target.value)}
                                    className={`w-full py-3 px-4 pr-12 rounded-xl placeholder-gray-300 border shadow-sm focus:outline-none focus:ring-2 ${
                                        validationErrors.password
                                            ? 'border-red-500 focus:ring-red-500'
                                            : 'border-gray-300 focus:ring-blue-500'
                                    }`}
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    disabled={loading}
                                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 disabled:opacity-50"
                                >
                                    {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                                </button>
                            </div>
                            {validationErrors.password && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.password}</p>
                            )}
                        </div>

                        {/* Assign City Dropdown */}
                        <div className="w-full">
                            <p className="mb-1 font-medium">Assign City</p>
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => !loading && !loadingCities && setIsDropdownOpen(!isDropdownOpen)}
                                    disabled={loading || loadingCities}
                                    className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 text-left flex items-center justify-between bg-white disabled:opacity-50 disabled:cursor-not-allowed ${
                                        validationErrors.city
                                            ? 'border-red-500 focus:ring-red-500'
                                            : 'border-gray-300 focus:ring-blue-500'
                                    }`}
                                >
                                    <span className={selectedCity ? "text-black" : "text-gray-300"}>
                                        {loadingCities ? "Loading cities..." : (selectedCity || "Select a city")}
                                    </span>
                                    <FaChevronDown 
                                        className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}
                                    />
                                </button>
                                
                                {isDropdownOpen && !loading && !loadingCities && (
                                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                                        {cities.length === 0 ? (
                                            <div className="px-4 py-3 text-gray-500 text-center">
                                                No cities available
                                            </div>
                                        ) : (
                                            cities.map((city) => (
                                                <button
                                                    key={city.id}
                                                    type="button"
                                                    onClick={() => handleCitySelect(city)}
                                                    className="w-full px-4 py-3 text-left hover:bg-gray-100 focus:bg-gray-100 focus:outline-none first:rounded-t-xl last:rounded-b-xl"
                                                >
                                                    <div>
                                                        <div className="font-medium">{city.name}</div>
                                                        <div className="text-sm text-gray-500">{city.region}</div>
                                                    </div>
                                                </button>
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>
                            {validationErrors.city && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.city}</p>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="font-medium flex items-center justify-center gap-3 mt-4">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={loading}
                                className="font-[400] text-[18px] py-3 border border-[#0000001e] px-4 md:px-6 w-1/2 rounded-lg bg-[#F4F8FB] text-black cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit"
                                disabled={loading || loadingCities}
                                className="font-[400] rounded-lg text-[18px] py-3 px-4 md:px-6 w-1/2 text-white bg-[#171716] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? "Updating..." : "Update"}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </motion.div>
    );
}

UpdateCityAdminModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    cityAdmin: PropTypes.object,
    onAdminUpdated: PropTypes.func,
};

export default UpdateCityAdminModal;