import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import { FaTimes } from "react-icons/fa";
import { updateFestival } from '../../../API/cityAdminService';

function UpdateFestivalModal({ isOpen, onClose, onConfirm, festival }) {
    const [formData, setFormData] = useState({
        name: "",
        location: "",
        description: "",
        startDate: "",
        endDate: "",
        startTime: "",
        endTime: "",
        ticketRequired: false,
        isActive: true,
        eventType: "festival"
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [validationErrors, setValidationErrors] = useState({});

    // Helpers to format incoming values for HTML inputs
    const formatDateForInput = (iso) => {
        if (!iso) return "";
        try {
            return new Date(iso).toISOString().slice(0, 10); // YYYY-MM-DD
        } catch {
            return "";
        }
    };

    const formatTimeForInput = (timeStr) => {
        if (!timeStr) return "";
        // accept "HH:MM:SS" or "HH:MM" -> return "HH:MM"
        return timeStr.length >= 5 ? timeStr.slice(0, 5) : timeStr;
    };

    // Validation functions
    const validateName = (value) => {
        const trimmed = (value || "").trim();
        if (!trimmed) return 'Festival name is required';
        return '';
    };

    const validateDescription = (value) => {
        return ''; // No validation - unlimited characters allowed
    };

    const validateLocation = (value) => {
        if (!value || !value.trim()) return ''; // Location optional in update
        const trimmed = value.trim();
        const coords = trimmed.split(',').map(c => parseFloat(c.trim()));
        if (coords.length !== 2 || coords.some(isNaN)) {
            return 'Location must be in format "latitude, longitude"';
        }
        const [lat, lng] = coords;
        if (lat < -90 || lat > 90) return 'Latitude must be between -90 and 90';
        if (lng < -180 || lng > 180) return 'Longitude must be between -180 and 180';
        return '';
    };

    const validateStartDate = (value) => {
        if (!value || !value.trim()) return ''; // Optional in update
        
        // Validate ISO8601 format (date input gives YYYY-MM-DD)
        const iso8601Pattern = /^\d{4}-\d{2}-\d{2}$/;
        if (!iso8601Pattern.test(value)) {
            return 'Start date must be in valid ISO8601 format (YYYY-MM-DD)';
        }
        
        const startDate = new Date(value);
        if (isNaN(startDate.getTime())) {
            return 'Start date must be a valid date';
        }
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        startDate.setHours(0, 0, 0, 0);

        if (startDate < today) return 'Start date cannot be in the past';
        return '';
    };

    const validateEndDate = (value, startDate) => {
        if (!value || !value.trim()) return ''; // Optional in update
        
        // Validate ISO8601 format (date input gives YYYY-MM-DD)
        const iso8601Pattern = /^\d{4}-\d{2}-\d{2}$/;
        if (!iso8601Pattern.test(value)) {
            return 'End date must be in valid ISO8601 format (YYYY-MM-DD)';
        }
        
        const endDate = new Date(value);
        if (isNaN(endDate.getTime())) {
            return 'End date must be a valid date';
        }
        
        if (!startDate || !startDate.trim()) return '';

        const startDateObj = new Date(startDate);
        startDateObj.setHours(0, 0, 0, 0);
        endDate.setHours(0, 0, 0, 0);
        
        // Allow same day events, only prevent end date from being before start date
        if (endDate < startDateObj) {
            return 'End date cannot be before start date';
        }
        return '';
    };

    const validateAllFields = () => {
        const errors = {
            name: validateName(formData.name),
            description: validateDescription(formData.description),
            location: validateLocation(formData.location),
            startDate: validateStartDate(formData.startDate),
            endDate: validateEndDate(formData.endDate, formData.startDate)
        };

        setValidationErrors(errors);
        return Object.values(errors).every(err => !err);
    };

    useEffect(() => {
        if (festival) {
            // Convert GeoJSON location to "lat, lng"
            let locationString = "";
            if (festival.location && Array.isArray(festival.location.coordinates)) {
                // API returns [lng, lat] — convert to "lat, lng"
                const [lng, lat] = festival.location.coordinates;
                if (typeof lat === 'number' && typeof lng === 'number') {
                    locationString = `${lat}, ${lng}`;
                }
            }

            setFormData({
                name: festival.name || "",
                location: locationString,
                description: festival.description || "",
                startDate: festival.startDate ? formatDateForInput(festival.startDate) : "",
                endDate: festival.endDate ? formatDateForInput(festival.endDate) : "",
                startTime: festival.startTime ? formatTimeForInput(festival.startTime) : "",
                endTime: festival.endTime ? formatTimeForInput(festival.endTime) : "",
                ticketRequired: typeof festival.ticketRequired === 'boolean' ? festival.ticketRequired : false,
                isActive: festival.isActive !== undefined ? festival.isActive : true,
                eventType: festival.eventType || "festival"
            });

            // clear previous validation/errors
            setValidationErrors({});
            setError('');
        }
    }, [festival]);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        const newValue = type === 'checkbox' ? checked : value;

        // compute current startDate for endDate validation if startDate is being edited
        const currentStartDate = name === 'startDate' ? newValue : formData.startDate;
        const currentEndDate = name === 'endDate' ? newValue : formData.endDate;

        setFormData(prev => ({
            ...prev,
            [name]: newValue
        }));

        // Real-time validation
        let errorMsg = '';
        if (name === 'name') {
            errorMsg = validateName(newValue);
        } else if (name === 'description') {
            errorMsg = validateDescription(newValue);
        } else if (name === 'location') {
            errorMsg = validateLocation(newValue);
        } else if (name === 'startDate') {
            errorMsg = validateStartDate(newValue);
            // update endDate error relative to new start date
            const endDateError = validateEndDate(formData.endDate, newValue);
            setValidationErrors(prev => ({ ...prev, endDate: endDateError }));
        } else if (name === 'endDate') {
            errorMsg = validateEndDate(newValue, currentStartDate);
        }

        setValidationErrors(prev => ({ ...prev, [name]: errorMsg }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!festival?.id) return;

        setError('');

        // Validate all fields
        if (!validateAllFields()) {
            setError('Please fix the validation errors before submitting');
            return;
        }

        setLoading(true);

        try {
            // Parse location coordinates if provided as "lat, lng"
            let locationGeoJSON = null;
            if (formData.location && formData.location.trim()) {
                const coords = formData.location.split(',').map(c => parseFloat(c.trim()));
                if (coords.length === 2 && !coords.some(isNaN)) {
                    // formData.location stored as "lat, lng" -> convert to [lng, lat]
                    locationGeoJSON = {
                        type: "Point",
                        coordinates: [coords[1], coords[0]]
                    };
                } else {
                    setError('Location must be in format "latitude, longitude" (e.g., "44.4268, 26.1025")');
                    setLoading(false);
                    return;
                }
            }

            const festivalPayload = {
                name: formData.name,
                description: formData.description,
                location: locationGeoJSON,
                startDate: formData.startDate || null,
                endDate: formData.endDate || null,
                startTime: formData.startTime || null,
                endTime: formData.endTime || null,
                ticketRequired: formData.ticketRequired
            };

            const response = await updateFestival(festival.id, festivalPayload);

            if (response.data && response.data.success) {
                if (onConfirm) onConfirm();
                onClose();
            } else {
                setError((response.data && response.data.message) || 'Failed to update festival');
            }
        } catch (err) {
            console.error('Error updating festival:', err);
            // Handle backend validation errors
            if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
                const errorMessages = err.response.data.errors.map(er => er.message).join(', ');
                setError(`Validation failed: ${errorMessages}`);
            } else if (err.response?.data?.message) {
                setError(err.response.data.message);
            } else {
                setError('Failed to update festival. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        onClose();
    };

    if (!isOpen || !festival) return null;

    return (
        <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
                className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl"
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.7, opacity: 0 }}
                transition={{ duration: 0.3 }}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <h2 className="text-2xl font-bold text-gray-900">Update Festival</h2>
                    <button
                        onClick={handleClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <FaTimes className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Form */}
                <div className="overflow-y-auto max-h-[calc(90vh-140px)]">
                    <form onSubmit={handleSubmit} className="p-6 space-y-6">
                        {/* Festival Name */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Festival Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent outline-none ${
                                    validationErrors.name ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                }`}
                                placeholder="Enter festival name"
                                required
                            />
                            {validationErrors.name && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.name}</p>
                            )}
                        </div>

                        {/* Location */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Location <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="location"
                                value={formData.location}
                                onChange={handleInputChange}
                                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent outline-none ${
                                    validationErrors.location ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                }`}
                                placeholder="Enter location as latitude, longitude (e.g., 44.4268, 26.1025)"
                                required
                            />
                            {validationErrors.location && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.location}</p>
                            )}
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Description
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                rows={3}
                                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent outline-none ${
                                    validationErrors.description ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                }`}
                                placeholder="Enter festival description"
                            />
                            {validationErrors.description && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.description}</p>
                            )}
                        </div>

                        {/* Date Range */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Start Date <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    name="startDate"
                                    value={formData.startDate}
                                    onChange={handleInputChange}
                                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent outline-none ${
                                        validationErrors.startDate ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                    }`}
                                    required
                                />
                                {validationErrors.startDate && (
                                    <p className="text-red-500 text-sm mt-1">{validationErrors.startDate}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    End Date <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    name="endDate"
                                    value={formData.endDate}
                                    onChange={handleInputChange}
                                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent outline-none ${
                                        validationErrors.endDate ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                    }`}
                                    required
                                />
                                {validationErrors.endDate && (
                                    <p className="text-red-500 text-sm mt-1">{validationErrors.endDate}</p>
                                )}
                            </div>
                        </div>

                        {/* Time Range */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Start Time
                                </label>
                                <input
                                    type="time"
                                    name="startTime"
                                    value={formData.startTime}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    End Time
                                </label>
                                <input
                                    type="time"
                                    name="endTime"
                                    value={formData.endTime}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                />
                            </div>
                        </div>

                        {/* Checkboxes */}
                        <div className="space-y-4">
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="ticketRequired"
                                    name="ticketRequired"
                                    checked={formData.ticketRequired}
                                    onChange={handleInputChange}
                                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                                />
                                <label htmlFor="ticketRequired" className="ml-2 text-sm font-medium text-gray-700">
                                    Ticket Required
                                </label>
                            </div>
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="isActive"
                                    name="isActive"
                                    checked={formData.isActive}
                                    onChange={handleInputChange}
                                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                                />
                                <label htmlFor="isActive" className="ml-2 text-sm font-medium text-gray-700">
                                    Active Status
                                </label>
                            </div>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        {/* Submit Buttons */}
                        <div className="flex gap-3 pt-6 border-t border-gray-200">
                            <button
                                type="button"
                                onClick={handleClose}
                                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                                disabled={loading}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="flex-1 px-6 py-3 bg-[#171716] text-white rounded-lg hover:bg-[#2a2a2a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={loading}
                            >
                                {loading ? 'Updating...' : 'Update Festival'}
                            </button>
                        </div>
                    </form>
                </div>
            </motion.div>
        </div>
    );
}

UpdateFestivalModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    onConfirm: PropTypes.func,
    festival: PropTypes.object,
};

export default UpdateFestivalModal;