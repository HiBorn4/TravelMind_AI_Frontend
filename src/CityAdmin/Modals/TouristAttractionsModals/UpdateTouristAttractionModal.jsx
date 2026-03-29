import React, { useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import { FaChevronDown, FaTimes, FaPlus, FaTrash } from "react-icons/fa";
import Upload from "./../assets/Upload.png";
import { updateTouristAttraction, getTouristAttractions } from '../../../API/cityAdminService';
import { getCategory } from '../../../API/sAdminService';
import imageCompression from 'browser-image-compression';

function UpdateTouristAttractionModal({ isOpen, onClose, touristAttraction }) {
    // Form fields
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [shortDescription, setShortDescription] = useState("");
    const [category, setCategory] = useState("");
    const [coordinates, setCoordinates] = useState("");
    const [address, setAddress] = useState("");
    const [durationMinutes, setDurationMinutes] = useState("");
    const [priceLevel, setPriceLevel] = useState("");
    const [priceRange, setPriceRange] = useState("");
    const [newImages, setNewImages] = useState([]);
    const [existingImages, setExistingImages] = useState([]);
    const [availableSeasons, setAvailableSeasons] = useState(["spring", "summer", "autumn", "winter"]);
    const [isWheelchairAccessible, setIsWheelchairAccessible] = useState(false);
    const [travelStyles, setTravelStyles] = useState(["solo", "couple", "family", "friends"]);
    const [recommendationWeight, setRecommendationWeight] = useState("3");
    const [website, setWebsite] = useState("");
    const [phone, setPhone] = useState("");
    const [additionalContact, setAdditionalContact] = useState("");
    const [opensAt, setOpensAt] = useState("");
    const [closesAt, setClosesAt] = useState("");
    const [reopens, setReopens] = useState(false);
    const [reopensAt, setReopensAt] = useState("");
    const [closesAgainAt, setClosesAgainAt] = useState("");
    const [includeMeals, setIncludeMeals] = useState(false);
    const [requiresReservation, setRequiresReservation] = useState(false);
    const [specialNotes, setSpecialNotes] = useState("");
    const [googleMapUrl, setGoogleMapUrl] = useState("");
    const [relatedAttractionIds, setRelatedAttractionIds] = useState([]);

    // API states
    const [categories, setCategories] = useState([]);
    const [attractions, setAttractions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [validationErrors, setValidationErrors] = useState({});
    const [removeImages, setRemoveImages] = useState([]);

    // Dropdown states
    const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
    const [isPriceLevelDropdownOpen, setIsPriceLevelDropdownOpen] = useState(false);
    const [isDurationDropdownOpen, setIsDurationDropdownOpen] = useState(false);
    const [isRelatedAttractionDropdownOpen, setIsRelatedAttractionDropdownOpen] = useState(false);

    // Search state for related attractions
    const [relatedAttractionSearch, setRelatedAttractionSearch] = useState("");
    
    const fileInputRef = useRef(null);

    // Normalize pasted text (remove NBSP, zero-width, BOM; collapse whitespace)
    const normalizeText = (input) => {
        if (input === null || input === undefined) return "";
        return String(input)
            .replace(/\u00A0/g, ' ')
            .replace(/\u200B/g, '')
            .replace(/\uFEFF/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    };

    // Constants
    const priceLevels = ["economic", "moderate", "luxury"];
    const seasons = ["spring", "summer", "autumn", "winter"];
    const travelStyleOptions = ["solo", "couple", "family", "friends"];
    const durationOptions = [
        { label: "30 minutes", value: 30 },
        { label: "1 hour", value: 60 },
        { label: "1.5 hours", value: 90 },
        { label: "2 hours", value: 120 },
        { label: "2.5 hours", value: 150 },
        { label: "3 hours", value: 180 },
        { label: "4 hours", value: 240 },
        { label: "5 hours", value: 300 },
        { label: "6 hours", value: 360 },
        { label: "Half day (4-6 hours)", value: 300 },
        { label: "Full day (8+ hours)", value: 480 }
    ];

    // Load categories, attractions and populate form when modal opens
    useEffect(() => {
        if (isOpen) {
            fetchCategories();
            fetchAttractions();
            if (touristAttraction) {
                populateForm();
            }
        } else {
            // Reset form when modal closes
            resetForm();
        }
    }, [isOpen, touristAttraction]);

    const fetchCategories = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await getCategory();
            if (response.data.success) {
                const attractionCategories = response.data.data.categories.filter(
                    cat => cat.type === 'attraction'
                );
                setCategories(attractionCategories);
            } else {
                setError(response.data.message || 'Failed to fetch categories');
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
            setError('Failed to fetch categories. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const fetchAttractions = async () => {
        try {
            const response = await getTouristAttractions();
            if (response.data.success) {
                setAttractions(response.data.data.touristicAttractions || []);
            } else {
                console.error('Failed to fetch attractions:', response.data.message);
            }
        } catch (error) {
            console.error('Error fetching attractions:', error);
        }
    };

    const populateForm = () => {
        if (!touristAttraction) return;
        
        setName(touristAttraction.name || "");
        setDescription(touristAttraction.description || "");
        setShortDescription(touristAttraction.shortDescription || "");
        setCategory(touristAttraction.category?.id || "");
        setAddress(touristAttraction.address || "");
        setDurationMinutes(touristAttraction.durationMinutes?.toString() || "");
        setPriceLevel(touristAttraction.priceLevel || "");
        setPriceRange(touristAttraction.priceRange || "");
        setExistingImages(touristAttraction.images || []);
        setAvailableSeasons(touristAttraction.availableSeasons || ["spring", "summer", "autumn", "winter"]);
        setIsWheelchairAccessible(touristAttraction.isWheelchairAccessible || false);
        setTravelStyles(touristAttraction.travelStyles || ["solo", "couple", "family", "friends"]);
        setRecommendationWeight(touristAttraction.recommendationWeight?.toString() || "3");
        setWebsite(touristAttraction.website || "");
        setPhone(touristAttraction.phone || "");
        setAdditionalContact(touristAttraction.additionalContact || "");
        setOpensAt(touristAttraction.opensAt || "");
        setClosesAt(touristAttraction.closesAt || "");
        setReopens(touristAttraction.reopens || false);
        setReopensAt(touristAttraction.reopensAt || "");
        setClosesAgainAt(touristAttraction.closesAgainAt || "");
        setIncludeMeals(touristAttraction.includesMeal || false);
        setRequiresReservation(touristAttraction.requiresReservation || false);
        setSpecialNotes(touristAttraction.specialNotes || "");
        setGoogleMapUrl(touristAttraction.googleMapUrl || "");

        // Handle related attractions - can be single object or array
        if (touristAttraction.relatedAttractions && Array.isArray(touristAttraction.relatedAttractions)) {
            setRelatedAttractionIds(touristAttraction.relatedAttractions.map(attr => attr.id));
        } else if (touristAttraction.relatedAttraction?.id) {
            // Backward compatibility if API returns single object
            setRelatedAttractionIds([touristAttraction.relatedAttraction.id]);
        } else {
            setRelatedAttractionIds([]);
        }

        // Handle coordinates
        if (touristAttraction.location?.coordinates) {
            const [lng, lat] = touristAttraction.location.coordinates;
            setCoordinates(`${lat}, ${lng}`);
        }

        // Clear validation errors when populating
        setValidationErrors({});
    };

    const resetForm = () => {
        setName("");
        setDescription("");
        setShortDescription("");
        setCategory("");
        setCoordinates("");
        setAddress("");
        setDurationMinutes("");
        setPriceLevel("");
        setPriceRange("");
        setNewImages([]);
        setExistingImages([]);
        setRemoveImages([]);
        setAvailableSeasons(["spring", "summer", "autumn", "winter"]);
        setIsWheelchairAccessible(false);
        setTravelStyles(["solo", "couple", "family", "friends"]);
        setRecommendationWeight("3");
        setWebsite("");
        setPhone("");
        setAdditionalContact("");
        setOpensAt("");
        setClosesAt("");
        setReopens(false);
        setReopensAt("");
        setClosesAgainAt("");
        setIncludeMeals(false);
        setRequiresReservation(false);
        setSpecialNotes("");
        setGoogleMapUrl("");
        setRelatedAttractionIds([]);
        setRelatedAttractionSearch("");
        setError('');
        setValidationErrors({});
    };

    // Validation functions
    const validateName = (value) => {
        const trimmed = value.trim();
        if (!trimmed) return 'Attraction name is required';
        if (trimmed.length < 2) return 'Attraction name must be at least 2 characters';
        if (trimmed.length > 200) return 'Attraction name must not exceed 200 characters';
        return '';
    };

    const validateDescription = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return 'Description is required';
        if (trimmed.length < 10) return 'Description must be at least 10 characters';
        return '';
    };

    const validateShortDescription = (value) => {
        const trimmed = normalizeText(value || "");
        if (trimmed.length > 500) return 'Short description must not exceed 500 characters';
        return '';
    };

    const validateAddress = (value) => {
        const trimmed = normalizeText(value || "");
        if (trimmed.length > 500) return 'Address must not exceed 500 characters';
        return '';
    };

    const validateDurationMinutes = (value) => {
        if (!value) return 'Duration in minutes is required';
        const duration = parseInt(value);
        if (isNaN(duration)) return 'Duration must be a valid number';
        if (duration < 1 || duration > 1440) return 'Duration must be between 1 and 1440 minutes (24 hours)';
        return '';
    };

    const validatePriceRange = (value) => {
        const trimmed = value.trim();
        if (trimmed.length > 100) return 'Price range must not exceed 100 characters';
        return '';
    };

    const validateRecommendationWeight = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return '';

        // Check if it contains only numbers (and optionally a decimal point)
        if (!/^\d+(\.\d+)?$/.test(trimmed)) {
            return 'Recommendation weight must be a number';
        }

        const weight = parseFloat(trimmed);
        if (isNaN(weight)) return 'Recommendation weight must be a valid number';
        if (weight < 0 || weight > 5) return 'Recommendation weight must be between 0 and 5';
        return '';
    };

    const validateWebsite = (value) => {
        const trimmed = value.trim();
        if (!trimmed) return '';
        const urlPattern = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
        if (!urlPattern.test(trimmed)) return 'Website must be a valid URL (starting with http:// or https://)';
        return '';
    };

    const validateGoogleMapUrl = (value) => {
        const trimmed = value.trim();
        if (!trimmed) return '';
        const urlPattern = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
        if (!urlPattern.test(trimmed)) return 'Google Map URL must be a valid URL';
        return '';
    };

    const validateSpecialNotes = (value) => {
        const trimmed = value.trim();
        if (trimmed.length > 1000) return 'Special notes must not exceed 1000 characters';
        return '';
    };

    const validateCoordinates = (value) => {
        const trimmed = value.trim();
        if (!trimmed) return ''; // Optional field
        
        const coords = trimmed.split(',').map(coord => parseFloat(coord.trim()));
        if (coords.length !== 2 || coords.some(isNaN)) {
            return 'Invalid coordinates format. Use: latitude, longitude';
        }
        
        const [lat, lng] = coords;
        if (lat < -90 || lat > 90) return 'Latitude must be between -90 and 90';
        if (lng < -180 || lng > 180) return 'Longitude must be between -180 and 180';
        return '';
    };

    const validateTimeFormat = (value) => {
        if (!value) return '';
        // Format the time to HH:MM before validation (handles HH:MM:SS from HTML input)
        const formattedTime = value.substring(0, 5);
        const timePattern = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
        if (!timePattern.test(formattedTime)) return 'Time must be in HH:MM format';
        return '';
    };

    // Real-time validation handlers
    const handleNameChange = (value) => {
        setName(value);
        const error = validateName(value);
        setValidationErrors(prev => ({ ...prev, name: error }));
    };

    const handleDescriptionChange = (value) => {
        setDescription(value);
        const error = validateDescription(value);
        setValidationErrors(prev => ({ ...prev, description: error }));
    };

    const handleShortDescriptionChange = (value) => {
        setShortDescription(value);
        const error = validateShortDescription(value);
        setValidationErrors(prev => ({ ...prev, shortDescription: error }));
    };

    const handleAddressChange = (value) => {
        setAddress(value);
        const error = validateAddress(value);
        setValidationErrors(prev => ({ ...prev, address: error }));
    };

    const handleDurationMinutesChange = (value) => {
        setDurationMinutes(value);
        const error = validateDurationMinutes(value);
        setValidationErrors(prev => ({ ...prev, durationMinutes: error }));
    };

    const handlePriceRangeChange = (value) => {
        setPriceRange(value);
        const error = validatePriceRange(value);
        setValidationErrors(prev => ({ ...prev, priceRange: error }));
    };

    const handleRecommendationWeightChange = (value) => {
        setRecommendationWeight(value);
        const error = validateRecommendationWeight(value);
        setValidationErrors(prev => ({ ...prev, recommendationWeight: error }));
    };

    const handleWebsiteChange = (value) => {
        setWebsite(value);
        const error = validateWebsite(value);
        setValidationErrors(prev => ({ ...prev, website: error }));
    };

    const handleGoogleMapUrlChange = (value) => {
        setGoogleMapUrl(value);
        const error = validateGoogleMapUrl(value);
        setValidationErrors(prev => ({ ...prev, googleMapUrl: error }));
    };

    const handleSpecialNotesChange = (value) => {
        setSpecialNotes(value);
        const error = validateSpecialNotes(value);
        setValidationErrors(prev => ({ ...prev, specialNotes: error }));
    };

    const handleCoordinatesChange = (value) => {
        setCoordinates(value);
        const error = validateCoordinates(value);
        setValidationErrors(prev => ({ ...prev, coordinates: error }));
    };

    const handleTimeChange = (setter, field) => (value) => {
        setter(value);
        const error = validateTimeFormat(value);
        setValidationErrors(prev => ({ ...prev, [field]: error }));
    };

    // Validate all fields
    const validateAllFields = () => {
        const errors = {
            name: validateName(name),
            description: validateDescription(description),
            shortDescription: validateShortDescription(shortDescription),
            address: validateAddress(address),
            durationMinutes: validateDurationMinutes(durationMinutes),
            priceRange: validatePriceRange(priceRange),
            recommendationWeight: validateRecommendationWeight(recommendationWeight),
            website: validateWebsite(website),
            googleMapUrl: validateGoogleMapUrl(googleMapUrl),
            specialNotes: validateSpecialNotes(specialNotes),
            coordinates: validateCoordinates(coordinates),
            opensAt: validateTimeFormat(opensAt),
            closesAt: validateTimeFormat(closesAt),
            reopensAt: validateTimeFormat(reopensAt),
            closesAgainAt: validateTimeFormat(closesAgainAt)
        };

        // Category validation
        if (!category) {
            errors.category = 'Category is required';
        }

        // Price level validation
        if (!priceLevel) {
            errors.priceLevel = 'Price level is required';
        }

        setValidationErrors(errors);
        
        // Check if there are any errors
        const hasErrors = Object.values(errors).some(error => error);
        return !hasErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validate all fields
        if (!validateAllFields()) {
            setError('Please fix the validation errors before submitting');
            return;
        }

        setSubmitting(true);

        try {
            // Prepare FormData
            const formData = new FormData();
            formData.append('name', normalizeText(name));
            formData.append('description', normalizeText(description));
            if (normalizeText(shortDescription)) formData.append('shortDescription', normalizeText(shortDescription));
            formData.append('categoryId', category);
            if (normalizeText(address)) formData.append('address', normalizeText(address));
            
            // Parse and add coordinates
            if (coordinates.trim()) {
                const [lat, lng] = coordinates.split(',').map(c => parseFloat(c.trim()));
                const location = {
                    type: 'Point',
                    coordinates: [lng, lat] // GeoJSON format: [longitude, latitude]
                };
                formData.append('location', JSON.stringify(location));
            }

            formData.append('durationMinutes', durationMinutes);
            formData.append('priceLevel', priceLevel);
            if (normalizeText(priceRange)) formData.append('priceRange', normalizeText(priceRange));
            if (recommendationWeight) formData.append('recommendationWeight', normalizeText(recommendationWeight));
            formData.append('isWheelchairAccessible', isWheelchairAccessible);
            formData.append('includesMeal', includeMeals);
            formData.append('requiresReservation', requiresReservation);
            
            // Add opening hours (format to HH:MM)
            if (opensAt) formData.append('opensAt', opensAt.substring(0, 5));
            if (closesAt) formData.append('closesAt', closesAt.substring(0, 5));
            formData.append('reopens', reopens);
            if (reopens && reopensAt) formData.append('reopensAt', reopensAt.substring(0, 5));
            if (reopens && closesAgainAt) formData.append('closesAgainAt', closesAgainAt.substring(0, 5));

            // Add optional fields
            if (normalizeText(website)) formData.append('website', normalizeText(website));
            if (normalizeText(phone)) formData.append('phone', normalizeText(phone));
            if (normalizeText(additionalContact)) formData.append('additionalContact', normalizeText(additionalContact));
            if (normalizeText(googleMapUrl)) formData.append('googleMapUrl', normalizeText(googleMapUrl));
            if (normalizeText(specialNotes)) formData.append('specialNotes', normalizeText(specialNotes));

            // Add arrays
            availableSeasons.forEach(season => {
                formData.append('availableSeasons[]', season);
            });

            travelStyles.forEach(style => {
                formData.append('travelStyles[]', style);
            });

            // Add related attractions (send empty array if none selected)
            if (relatedAttractionIds.length > 0) {
                relatedAttractionIds.forEach(attractionId => {
                    formData.append('relatedAttractionId[]', attractionId);
                });
            } else {
                // Send empty array to backend
                formData.append('relatedAttractionId', JSON.stringify([]));
            }

            // Add new images
            newImages.forEach(image => {
                if (image.file) {
                    formData.append('images', image.file);
                }
            });

            // Add images to remove
            removeImages.forEach(img => {
                formData.append('removeImages[]', img);
            });

            const response = await updateTouristAttraction(touristAttraction.id, formData);
            
            if (response.data.success) {
                onClose();
            } else {
                setError(response.data.message || 'Failed to update tourist attraction');
            }
        } catch (error) {
            console.error('Error updating tourist attraction:', error);
            if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
                const errorMessages = error.response.data.errors.map(err => err.message).join(', ');
                setError(`Validation failed: ${errorMessages}`);
            } else if (error.response?.data?.message) {
                setError(error.response.data.message);
            } else {
                setError(error.message || 'Failed to update tourist attraction. Please try again.');
            }
        } finally {
            setSubmitting(false);
        }
    };

    const toggleAvailableSeason = (season) => {
        setAvailableSeasons(prev =>
            prev.includes(season) ? prev.filter(s => s !== season) : [...prev, season]
        );
    };

    const toggleTravelStyle = (style) => {
        setTravelStyles(prev =>
            prev.includes(style) ? prev.filter(s => s !== style) : [...prev, style]
        );
    };

    const handleFileUpload = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        // Check total images limit (existing + new)
        const totalImages = existingImages.length + newImages.length + files.length;
        if (totalImages > 8) {
            const remaining = 8 - (existingImages.length + newImages.length);
            setError(`Maximum 8 images allowed. You can add ${remaining} more image(s).`);
            return;
        }

        // Compression options
        const options = {
            maxSizeMB: 1,
            maxWidthOrHeight: 1920,
            useWebWorker: true
        };

        try {
            // Compress all images
            const compressedFiles = await Promise.all(
                files.map(async (file) => {
                    try {
                        const compressedFile = await imageCompression(file, options);
                        return compressedFile;
                    } catch (error) {
                        console.error('Error compressing image:', error);
                        return file; // Use original if compression fails
                    }
                })
            );

            const newImageFiles = compressedFiles.map(file => ({
                file,
                url: URL.createObjectURL(file),
                id: Date.now() + Math.random()
            }));

            setNewImages(prev => [...prev, ...newImageFiles]);
            setError(''); // Clear any previous errors
        } catch (error) {
            console.error('Error processing images:', error);
            setError('Error processing images. Please try again.');
        }
    };

    const removeNewImage = (imageId) => {
        setNewImages(prev => {
            const imageToRemove = prev.find(img => img.id === imageId);
            if (imageToRemove?.url) {
                URL.revokeObjectURL(imageToRemove.url);
            }
            return prev.filter(img => img.id !== imageId);
        });
    };

    const removeExistingImage = (imageUrl) => {
        setRemoveImages(prev => [...prev, imageUrl]);
        setExistingImages(prev => prev.filter(img => img !== imageUrl));
    };

    const handleCategorySelect = (categoryId) => {
        setCategory(categoryId);
        setIsCategoryDropdownOpen(false);
        setValidationErrors(prev => ({ ...prev, category: '' }));
    };

    const handlePriceLevelSelect = (level) => {
        setPriceLevel(level);
        setIsPriceLevelDropdownOpen(false);
        setValidationErrors(prev => ({ ...prev, priceLevel: '' }));
    };

    const handleDurationSelect = (duration) => {
        handleDurationMinutesChange(duration.toString());
        setIsDurationDropdownOpen(false);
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
            <div className="flex justify-center items-start min-h-screen py-10">
                <motion.div
                    className="bg-white rounded-xl w-[90%] sm:w-[50rem] p-6"
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.8 }}
                    transition={{ duration: 0.3 }}
                >
                    {/* Error Display */}
                    {error && (
                        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <h2 className="text-2xl font-semibold text-center">Update Tourist Attraction (VERTICAL IMAGES PREFERABLY)</h2>

                        {/* Multiple Image Upload */}
                        <div>
                            <p className="mb-1 font-medium">
                                Attraction Images (VERTICAL IMAGES PREFERABLY) <span className="text-red-500">*</span>
                                <span className="text-gray-500 text-sm ml-2">(Max 8 images)</span>
                            </p>
                            <div
                                onClick={handleFileUpload}
                                className="py-8 px-4 border-2 border-dashed border-gray-300 rounded-xl text-center cursor-pointer hover:border-gray-600"
                            >
                                <div className="flex flex-col items-center">
                                    <img src={Upload} alt="Upload" className="w-12 h-12 mb-2" />
                                    <p className="text-gray-400">Click to upload images</p>
                                </div>
                            </div>

                            {/* Display all images (existing + new) */}
                            {(existingImages.length > 0 || newImages.length > 0) && (
                                <div className="mt-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="text-sm font-medium text-gray-600">
                                            Images ({existingImages.length + newImages.length}/8)
                                        </p>
                                        <div className="text-xs text-gray-500">
                                            <span className="text-blue-600">{existingImages.length} existing</span>
                                            {newImages.length > 0 && (
                                                <span className="ml-2 text-green-600">{newImages.length} new</span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2">
                                        {/* Existing Images */}
                                        {existingImages.map((image, index) => (
                                            <div key={`existing-${index}`} className="relative">
                                                <img
                                                    src={image}
                                                    alt="Existing"
                                                    className="w-full h-20 rounded-lg object-cover border border-gray-300"
                                                />
                                                <div className="absolute top-1 left-1 bg-blue-100 text-blue-800 text-xs px-1 rounded">
                                                    Existing
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        removeExistingImage(image);
                                                    }}
                                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                                                >
                                                    <FaTimes />
                                                </button>
                                            </div>
                                        ))}
                                        {/* New Images */}
                                        {newImages.map((image) => (
                                            <div key={image.id} className="relative">
                                                <img
                                                    src={image.url}
                                                    alt="New"
                                                    className="w-full h-20 rounded-lg object-cover border border-gray-300"
                                                />
                                                <div className="absolute top-1 left-1 bg-green-100 text-green-800 text-xs px-1 rounded">
                                                    New
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        removeNewImage(image.id);
                                                    }}
                                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                                                >
                                                    <FaTimes />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept="image/*"
                                multiple
                                className="hidden"
                            />
                        </div>

                        {/* Attraction Name */}
                        <Input
                            label="Attraction Name"
                            value={name}
                            setValue={handleNameChange}
                            required
                            error={validationErrors.name}
                            placeholder="Enter attraction name (2-200 characters)"
                            maxLength={200}
                        />

                     
                        <div className="p-4 bg-[#f5f5f5] border border-[#555555] rounded-xl">
                            <p className="text-sm text-[#555555]">
                                <span className="font-semibold">Naming Convention:</span> If you are adding one attraction from different companies, write the title like:
                                <span className="font-semibold"> ATTRACTION NAME - COMPANY NAME</span>
                            </p>
                            <p className="text-xs text-[#555555] mt-1">
                                Example: <span className="font-mono bg-[#f5f5f5] px-2 py-0.5 rounded">ATV OffRoad - Inchirieri ATV</span>
                            </p>
                        </div>

                        {/* Short Description */}
                        <div>
                            <p className="mb-1 font-medium">Short Description</p>
                            <textarea
                                placeholder="Enter short description (max 500 characters)"
                                value={shortDescription}
                                onChange={(e) => handleShortDescriptionChange(e.target.value)}
                                rows={3}
                                className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                    validationErrors.shortDescription ? 'border-red-500' : 'border-gray-300'
                                }`}
                                maxLength={500}
                            />
                            {validationErrors.shortDescription && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.shortDescription}</p>
                            )}
                            <p className="text-gray-500 text-sm mt-1">
                                {shortDescription.length}/500 characters
                            </p>
                        </div>

                        {/* Description */}
                        <div>
                            <p className="mb-1 font-medium">Description <span className="text-red-500">*</span></p>
                            <textarea
                                placeholder="Enter attraction description (minimum 10 characters)"
                                value={description}
                                onChange={(e) => handleDescriptionChange(e.target.value)}
                                rows={3}
                                className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                    validationErrors.description ? 'border-red-500' : 'border-gray-300'
                                }`}
                                required
                            />
                            {validationErrors.description && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.description}</p>
                            )}
                            {description.length > 0 && (
                                <p className={`text-sm mt-1 ${normalizeText(description).length < 10 ? 'text-red-500' : 'text-gray-500'}`}>
                                    {normalizeText(description).length} characters {normalizeText(description).length < 10 ? '(minimum 10 required)' : ''}
                                </p>
                            )}
                        </div>

                        {/* Category Dropdown */}
                        <div>
                            <p className="mb-1 font-medium">Category <span className="text-red-500">*</span></p>
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
                                    className={`w-full py-3 px-4 rounded-xl border shadow-sm text-left flex justify-between items-center bg-white focus:outline-none focus:ring-2 ${
                                        validationErrors.category ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                >
                                    <span className={category ? "text-black" : "text-gray-400"}>
                                        {category ? categories.find(c => c.id === category)?.name || "Select category" : "Select category"}
                                    </span>
                                    <FaChevronDown
                                        className={`transition-transform duration-200 ${isCategoryDropdownOpen ? 'rotate-180' : ''}`}
                                    />
                                </button>
                                {isCategoryDropdownOpen && (
                                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                                        {categories.map((cat) => (
                                            <button
                                                key={cat.id}
                                                type="button"
                                                onClick={() => handleCategorySelect(cat.id)}
                                                className={`w-full px-4 py-3 text-left hover:bg-gray-100 ${
                                                    category === cat.id ? 'bg-gray-100 font-medium' : ''
                                                }`}
                                            >
                                                {cat.name}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                            {validationErrors.category && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.category}</p>
                            )}
                        </div>

                        {/* Related Attractions Multi-Select Dropdown */}
                        <div>
                            <p className="mb-1 font-medium">Related Attractions <span className="text-gray-500 text-sm">(optional)</span></p>

                            {/* Selected Attractions Chips */}
                            {relatedAttractionIds.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-2">
                                    {relatedAttractionIds.map(attractionId => {
                                        const attraction = attractions.find(a => a.id === attractionId);
                                        if (!attraction) return null;
                                        return (
                                            <div
                                                key={attractionId}
                                                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-full text-sm"
                                            >
                                                <span className="text-blue-800 font-medium">{attraction.name}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setRelatedAttractionIds(prev => prev.filter(id => id !== attractionId));
                                                    }}
                                                    className="text-blue-600 hover:text-blue-800"
                                                >
                                                    <FaTimes className="w-3 h-3" />
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setIsRelatedAttractionDropdownOpen(!isRelatedAttractionDropdownOpen)}
                                    className="w-full py-3 px-4 rounded-xl border border-gray-300 shadow-sm text-left flex justify-between items-center bg-white focus:outline-none focus:ring-2"
                                >
                                    <span className={relatedAttractionIds.length > 0 ? "text-black" : "text-gray-400"}>
                                        {relatedAttractionIds.length > 0
                                            ? `${relatedAttractionIds.length} attraction${relatedAttractionIds.length > 1 ? 's' : ''} selected`
                                            : "Select related attractions"}
                                    </span>
                                    <FaChevronDown
                                        className={`transition-transform duration-200 ${isRelatedAttractionDropdownOpen ? 'rotate-180' : ''}`}
                                    />
                                </button>
                                {isRelatedAttractionDropdownOpen && (
                                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg max-h-60 overflow-hidden">
                                        {/* Search Input */}
                                        <div className="p-2 border-b border-gray-200">
                                            <input
                                                type="text"
                                                value={relatedAttractionSearch}
                                                onChange={(e) => setRelatedAttractionSearch(e.target.value)}
                                                placeholder="Search attractions..."
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                onClick={(e) => e.stopPropagation()}
                                            />
                                        </div>
                                        {/* Attraction List with Checkboxes */}
                                        <div className="max-h-48 overflow-y-auto">
                                            {/* Clear All Selection Option */}
                                            {relatedAttractionIds.length > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setRelatedAttractionIds([]);
                                                    }}
                                                    className="w-full px-4 py-2 text-left hover:bg-gray-100 text-red-600 text-sm font-medium border-b border-gray-200"
                                                >
                                                    Clear All
                                                </button>
                                            )}
                                            {attractions
                                                .filter(attr =>
                                                    attr.id !== touristAttraction?.id && // Exclude current attraction
                                                    attr.name.toLowerCase().includes(relatedAttractionSearch.toLowerCase())
                                                )
                                                .map((attr) => {
                                                    const isSelected = relatedAttractionIds.includes(attr.id);
                                                    return (
                                                        <button
                                                            key={attr.id}
                                                            type="button"
                                                            onClick={() => {
                                                                if (isSelected) {
                                                                    setRelatedAttractionIds(prev => prev.filter(id => id !== attr.id));
                                                                } else {
                                                                    setRelatedAttractionIds(prev => [...prev, attr.id]);
                                                                }
                                                            }}
                                                            className={`w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors ${
                                                                isSelected ? 'bg-blue-50' : ''
                                                            }`}
                                                        >
                                                            <div className="flex items-start gap-3">
                                                                {/* Checkbox */}
                                                                <input
                                                                    type="checkbox"
                                                                    checked={isSelected}
                                                                    onChange={() => {}}
                                                                    className="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                                                />
                                                                <div className="flex-1">
                                                                    <span className="text-sm font-medium text-gray-900">{attr.name}</span>
                                                                    {attr.address && (
                                                                        <span className="text-xs text-gray-500 block mt-0.5">{attr.address}</span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </button>
                                                    );
                                                })}
                                            {attractions.filter(attr =>
                                                attr.id !== touristAttraction?.id &&
                                                attr.name.toLowerCase().includes(relatedAttractionSearch.toLowerCase())
                                            ).length === 0 && (
                                                <div className="px-4 py-3 text-center text-gray-500 text-sm">
                                                    No attractions found
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Address and Coordinates */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Input 
                                label="Address" 
                                value={address} 
                                setValue={handleAddressChange} 
                                error={validationErrors.address}
                                placeholder="Enter address (max 500 characters)"
                                maxLength={500}
                            />
                            <Input 
                                label="Coordinates (lat, lng)" 
                                value={coordinates} 
                                setValue={handleCoordinatesChange} 
                                placeholder="e.g., 44.4268, 26.1025"
                                error={validationErrors.coordinates}
                            />
                        </div>

                        {/* Duration and Prices */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <p className="mb-1 font-medium">Duration <span className="text-red-500">*</span></p>
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={() => setIsDurationDropdownOpen(!isDurationDropdownOpen)}
                                        className={`w-full py-3 px-4 rounded-xl border shadow-sm text-left flex justify-between items-center bg-white focus:outline-none focus:ring-2 ${
                                            validationErrors.durationMinutes ? 'border-red-500' : 'border-gray-300'
                                        }`}
                                    >
                                        <span className={durationMinutes ? "text-black" : "text-gray-400"}>
                                            {durationOptions.find(opt => opt.value == durationMinutes)?.label || "Select duration"}
                                        </span>
                                        <FaChevronDown
                                            className={`transition-transform duration-200 ${isDurationDropdownOpen ? 'rotate-180' : ''}`}
                                        />
                                    </button>
                                    {isDurationDropdownOpen && (
                                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                                            {durationOptions.map((option) => (
                                                <button
                                                    key={option.value}
                                                    type="button"
                                                    onClick={() => handleDurationSelect(option.value)}
                                                    className={`w-full px-4 py-3 text-left hover:bg-gray-100 ${
                                                        durationMinutes == option.value ? 'bg-gray-100 font-medium' : ''
                                                    }`}
                                                >
                                                    {option.label}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                {validationErrors.durationMinutes && (
                                    <p className="text-red-500 text-sm mt-1">{validationErrors.durationMinutes}</p>
                                )}
                            </div>
                            <Input 
                                label="Price Range" 
                                value={priceRange} 
                                setValue={handlePriceRangeChange} 
                                placeholder="e.g., $10-$25 (max 100 characters)"
                                error={validationErrors.priceRange}
                                maxLength={100}
                            />
                        </div>

                        {/* Price Level */}
                        <div>
                            <p className="mb-1 font-medium">Price Level <span className="text-red-500">*</span></p>
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setIsPriceLevelDropdownOpen(!isPriceLevelDropdownOpen)}
                                    className={`w-full py-3 px-4 rounded-xl border shadow-sm text-left flex justify-between items-center bg-white focus:outline-none focus:ring-2 ${
                                        validationErrors.priceLevel ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                >
                                    <span className={priceLevel ? "text-black" : "text-gray-400"}>
                                        {priceLevel || "Select price level"}
                                    </span>
                                    <FaChevronDown
                                        className={`transition-transform duration-200 ${isPriceLevelDropdownOpen ? 'rotate-180' : ''}`}
                                    />
                                </button>
                                {isPriceLevelDropdownOpen && (
                                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                                        {priceLevels.map((level) => (
                                            <button
                                                key={level}
                                                type="button"
                                                onClick={() => handlePriceLevelSelect(level)}
                                                className={`w-full px-4 py-3 text-left hover:bg-gray-100 ${
                                                    priceLevel === level ? 'bg-gray-100 font-medium' : ''
                                                }`}
                                            >
                                                {level}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                            {validationErrors.priceLevel && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.priceLevel}</p>
                            )}
                        </div>

                        {/* Available Seasons - Multi-select */}
                        <div>
                            <p className="mb-1 font-medium">Available Seasons</p>
                            <div className="grid grid-cols-2 gap-2">
                                {seasons.map((season) => (
                                    <div key={season} className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={availableSeasons.includes(season)}
                                            onChange={() => toggleAvailableSeason(season)}
                                            className="w-4 h-4 text-black bg-gray-100 border-gray-300 rounded focus:ring-2 focus:ring-black"
                                        />
                                        <label className="text-sm capitalize">{season}</label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Travel Styles - Multi-select */}
                        <div>
                            <p className="mb-1 font-medium">Travel Styles</p>
                            <div className="grid grid-cols-2 gap-2">
                                {travelStyleOptions.map((style) => (
                                    <div key={style} className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={travelStyles.includes(style)}
                                            onChange={() => toggleTravelStyle(style)}
                                            className="w-4 h-4 text-black bg-gray-100 border-gray-300 rounded focus:ring-2 focus:ring-black"
                                        />
                                        <label className="text-sm capitalize">{style}</label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Contact Information */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Input 
                                label="Website" 
                                value={website} 
                                setValue={handleWebsiteChange} 
                                type="url" 
                                placeholder="https://example.com" 
                                error={validationErrors.website}
                            />
                            <Input
                                label="Phone (optional)"
                                value={phone}
                                setValue={setPhone}
                                type="tel"
                                placeholder="Enter phone number"
                            />
                        </div>

                        {/* Additional Contact */}
                        <div>
                            <p className="mb-1 font-medium">Additional Contact <span className="text-gray-500 text-sm">(optional)</span></p>
                            <textarea
                                placeholder="Enter additional contact information (max 500 characters)"
                                value={additionalContact}
                                onChange={(e) => setAdditionalContact(e.target.value)}
                                rows={3}
                                className="w-full py-3 px-4 rounded-xl border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                maxLength={500}
                            />
                            <p className="text-gray-500 text-sm mt-1">
                                {additionalContact.length}/500 characters
                            </p>
                        </div>

                        {/* Opening Hours */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Input 
                                label="Opens At" 
                                value={opensAt} 
                                setValue={handleTimeChange(setOpensAt, 'opensAt')} 
                                type="time"
                                error={validationErrors.opensAt}
                            />
                            <Input 
                                label="Closes At" 
                                value={closesAt} 
                                setValue={handleTimeChange(setClosesAt, 'closesAt')} 
                                type="time"
                                error={validationErrors.closesAt}
                            />
                        </div>

                        {/* Reopening Hours */}
                        <CheckboxInput
                            label="Has Reopening Hours"
                            checked={reopens}
                            onChange={setReopens}
                        />

                        {reopens && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Input 
                                    label="Reopens At" 
                                    value={reopensAt} 
                                    setValue={handleTimeChange(setReopensAt, 'reopensAt')} 
                                    type="time"
                                    error={validationErrors.reopensAt}
                                />
                                <Input 
                                    label="Closes Again At" 
                                    value={closesAgainAt} 
                                    setValue={handleTimeChange(setClosesAgainAt, 'closesAgainAt')} 
                                    type="time"
                                    error={validationErrors.closesAgainAt}
                                />
                            </div>
                        )}

                        {/* Additional Information */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Input 
                                label="Google Map URL" 
                                value={googleMapUrl} 
                                setValue={handleGoogleMapUrlChange} 
                                type="url" 
                                placeholder="https://maps.google.com/..." 
                                error={validationErrors.googleMapUrl}
                            />
                            <Input
                                label="Recommendation Weight (0-5)"
                                value={recommendationWeight}
                                setValue={handleRecommendationWeightChange}
                                type="text"
                                placeholder="0-5"
                                error={validationErrors.recommendationWeight}
                            />
                        </div>

                        {/* Special Notes */}
                        {/* <div>
                            <p className="mb-1 font-medium">Special Notes</p>
                            <textarea
                                placeholder="Any additional information or special notes (max 1000 characters)"
                                value={specialNotes}
                                onChange={(e) => handleSpecialNotesChange(e.target.value)}
                                rows={2}
                                className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                    validationErrors.specialNotes ? 'border-red-500' : 'border-gray-300'
                                }`}
                                maxLength={1000}
                            />
                            {validationErrors.specialNotes && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.specialNotes}</p>
                            )}
                            <p className="text-gray-500 text-sm mt-1">
                                {specialNotes.length}/1000 characters
                            </p>
                        </div> */}

                        {/* Checkboxes */}
                        <div className="space-y-3">
                            <CheckboxInput
                                label="Includes Meals"
                                checked={includeMeals}
                                onChange={setIncludeMeals}
                            />
                            <CheckboxInput
                                label="Requires Reservation"
                                checked={requiresReservation}
                                onChange={setRequiresReservation}
                            />
                            <CheckboxInput
                                label="Wheelchair Accessible"
                                checked={isWheelchairAccessible}
                                onChange={setIsWheelchairAccessible}
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3 mt-6">
                            <button
                                type="button"
                                onClick={onClose}
                                className="w-1/2 py-3 rounded-lg border border-gray-300 bg-gray-100 text-black hover:bg-gray-200 transition-colors"
                                disabled={submitting}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="w-1/2 py-3 rounded-lg bg-black text-white hover:bg-gray-800 transition-colors disabled:opacity-50"
                                disabled={submitting}
                            >
                                {submitting ? 'Updating...' : 'Update Attraction'}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </motion.div>
    );
}

function Input({ label, value, setValue, type = "text", required = false, readonly = false, placeholder = "", step, min, max, error, maxLength }) {
    return (
        <div>
            <p className="mb-1 font-medium">
                {label} {required && <span className="text-red-500">*</span>}
            </p>
            <input
                type={type}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={placeholder}
                step={step}
                min={min}
                max={max}
                maxLength={maxLength}
                className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                    error ? 'border-red-500' : 'border-gray-300'
                } ${readonly ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                required={required}
                readOnly={readonly}
            />
            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
            {maxLength && (
                <p className="text-gray-500 text-sm mt-1">
                    {value.length}/{maxLength} characters
                </p>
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
                    className="w-full py-3 px-4 rounded-xl border border-gray-300 shadow-sm text-left flex justify-between items-center bg-white focus:outline-none focus:ring-2"
                >
                    <span className={selected.length ? "text-black" : "text-gray-400"}>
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
                                className={`w-full px-4 py-3 text-left hover:bg-gray-100 ${
                                    selected.includes(option) ? "bg-gray-100 font-medium" : ""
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

function CheckboxInput({ label, checked, onChange }) {
    return (
        <div className="flex items-center gap-3">
            <input
                type="checkbox"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
                className="w-4 h-4 text-black bg-gray-100 border-gray-300 rounded focus:ring-2 focus:ring-black"
            />
            <label className="font-medium">{label}</label>
        </div>
    );
}

UpdateTouristAttractionModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    touristAttraction: PropTypes.object,
};

export default UpdateTouristAttractionModal;