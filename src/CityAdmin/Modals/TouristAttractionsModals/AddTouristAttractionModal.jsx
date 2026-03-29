import React, { useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import { FaChevronDown, FaTimes, FaPlus, FaTrash } from "react-icons/fa";
import Upload from "./../assets/Upload.png";
import { createTouristAttraction, getTouristAttractions } from '../../../API/cityAdminService';
import { getCategory } from '../../../API/sAdminService';
import imageCompression from 'browser-image-compression';

function AddTouristAttractionModal({ isOpen, onClose }) {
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
    const [selectedImages, setSelectedImages] = useState([]);
    const [availableSeasons, setAvailableSeasons] = useState(["spring", "summer", "autumn", "winter"]);
    const [isWheelchairAccessible, setIsWheelchairAccessible] = useState(false);
    const [travelStyles, setTravelStyles] = useState(["solo", "couple", "family", "friends"]);
    const [recommendationWeight, setRecommendationWeight] = useState("0");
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

    // Dropdown states
    const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
    const [isPriceLevelDropdownOpen, setIsPriceLevelDropdownOpen] = useState(false);
    const [isSeasonDropdownOpen, setIsSeasonDropdownOpen] = useState(false);
    const [isTravelStyleDropdownOpen, setIsTravelStyleDropdownOpen] = useState(false);
    const [isDurationDropdownOpen, setIsDurationDropdownOpen] = useState(false);
    const [isRelatedAttractionDropdownOpen, setIsRelatedAttractionDropdownOpen] = useState(false);

    // Search state for related attractions
    const [relatedAttractionSearch, setRelatedAttractionSearch] = useState("");
    
    const fileInputRef = useRef(null);

    // Normalize pasted text: remove NBSP, zero-width, BOM and collapse whitespace
    const normalizeText = (input) => {
        if (input === null || input === undefined) return "";
        return String(input)
            .replace(/\u00A0/g, ' ')
            .replace(/\u200B/g, '')
            .replace(/\uFEFF/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    };

    // Load categories and attractions when modal opens
    useEffect(() => {
        if (isOpen) {
            fetchCategories();
            fetchAttractions();
        } else {
            // Reset form when modal closes
            resetForm();
        }
    }, [isOpen]);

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
        setSelectedImages([]);
        setAvailableSeasons(["spring", "summer", "autumn", "winter"]);
        setIsWheelchairAccessible(false);
        setTravelStyles(["solo", "couple", "family", "friends"]);
        setRecommendationWeight("0");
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

    // Price levels
    const priceLevels = ["economic", "moderate", "luxury"];

    // Seasons
    const seasons = ["spring", "summer", "autumn", "winter"];

    // Travel styles
    const travelStyleOptions = ["solo", "couple", "family", "friends"];

    // Duration options in minutes (displayed as hours)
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

    // Validation functions (use normalizeText)
    const validateName = (value) => {
        const trimmed = normalizeText(value || "");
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
        if (!trimmed) return 'Short description is required';
        if (trimmed.length > 500) return 'Short description must not exceed 500 characters';
        return '';
    };

    const validateAddress = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return 'Address is required';
        if (trimmed.length > 500) return 'Address must not exceed 500 characters';
        return '';
    };

    const validateDurationMinutes = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return 'Duration in minutes is required';
        const duration = parseInt(trimmed, 10);
        if (isNaN(duration)) return 'Duration must be a valid number';
        if (duration < 1 || duration > 1440) return 'Duration must be between 1 and 1440 minutes (24 hours)';
        return '';
    };

    const validatePriceRange = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return 'Price range is required';
        if (trimmed.length > 100) return 'Price range must not exceed 100 characters';
        return '';
    };

    const validateRecommendationWeight = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return 'Recommendation weight is required';

        if (!/^\d+(\.\d+)?$/.test(trimmed)) {
            return 'Recommendation weight must be a number';
        }

        const weight = parseFloat(trimmed);
        if (isNaN(weight)) return 'Recommendation weight must be a valid number';
        if (weight < 0 || weight > 5) return 'Recommendation weight must be between 0 and 5';
        return '';
    };

    const validateWebsite = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return '';
        const urlPattern = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
        if (!urlPattern.test(trimmed)) return 'Website must be a valid URL (starting with http:// or https://)';
        return '';
    };

    const validateGoogleMapUrl = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return 'Google Map URL is required';
        const urlPattern = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
        if (!urlPattern.test(trimmed)) return 'Google Map URL must be a valid URL';
        return '';
    };

    const validatePhone = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return '';
        if (trimmed.length < 10) return 'Phone number must be at least 10 characters';
        return '';
    };

    const validateAdditionalContact = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return '';
        if (trimmed.length > 500) return 'Additional contact must not exceed 500 characters';
        return '';
    };

    const validateSpecialNotes = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return '';
        if (trimmed.length > 1000) return 'Special notes must not exceed 1000 characters';
        return '';
    };

    const validateImages = (images) => {
        if (!images || images.length === 0) return 'At least one image is required';
        if (images.length > 8) return 'Maximum 8 images allowed';
        return '';
    };

    const validateCoordinates = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return 'Coordinates are required';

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
        const timePattern = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
        if (!timePattern.test(value)) return 'Time must be in HH:MM format';
        return '';
    };

    // Real-time validation handlers (use normalized checks)
    const handleNameChange = (value) => {
        setName(value);
        setValidationErrors(prev => ({ ...prev, name: validateName(value) }));
    };

    const handleDescriptionChange = (value) => {
        setDescription(value);
        setValidationErrors(prev => ({ ...prev, description: validateDescription(value) }));
    };

    const handleShortDescriptionChange = (value) => {
        setShortDescription(value);
        setValidationErrors(prev => ({ ...prev, shortDescription: validateShortDescription(value) }));
    };

    const handleAddressChange = (value) => {
        setAddress(value);
        setValidationErrors(prev => ({ ...prev, address: validateAddress(value) }));
    };

    const handleDurationMinutesChange = (value) => {
        setDurationMinutes(value);
        setValidationErrors(prev => ({ ...prev, durationMinutes: validateDurationMinutes(value) }));
    };

    const handlePriceRangeChange = (value) => {
        setPriceRange(value);
        setValidationErrors(prev => ({ ...prev, priceRange: validatePriceRange(value) }));
    };

    const handleRecommendationWeightChange = (value) => {
        setRecommendationWeight(value);
        setValidationErrors(prev => ({ ...prev, recommendationWeight: validateRecommendationWeight(value) }));
    };

    const handleWebsiteChange = (value) => {
        setWebsite(value);
        setValidationErrors(prev => ({ ...prev, website: validateWebsite(value) }));
    };

    const handleGoogleMapUrlChange = (value) => {
        setGoogleMapUrl(value);
        setValidationErrors(prev => ({ ...prev, googleMapUrl: validateGoogleMapUrl(value) }));
    };

    const handlePhoneChange = (value) => {
        setPhone(value);
        setValidationErrors(prev => ({ ...prev, phone: validatePhone(value) }));
    };

    const handleAdditionalContactChange = (value) => {
        setAdditionalContact(value);
        setValidationErrors(prev => ({ ...prev, additionalContact: validateAdditionalContact(value) }));
    };

    const handleSpecialNotesChange = (value) => {
        setSpecialNotes(value);
        setValidationErrors(prev => ({ ...prev, specialNotes: validateSpecialNotes(value) }));
    };

    const handleCoordinatesChange = (value) => {
        setCoordinates(value);
        setValidationErrors(prev => ({ ...prev, coordinates: validateCoordinates(value) }));
    };

    const handleTimeChange = (setter, field) => (value) => {
        setter(value);
        setValidationErrors(prev => ({ ...prev, [field]: validateTimeFormat(value) }));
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
            phone: validatePhone(phone),
            additionalContact: validateAdditionalContact(additionalContact),
            specialNotes: validateSpecialNotes(specialNotes),
            coordinates: validateCoordinates(coordinates),
            images: validateImages(selectedImages),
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

    const handleSubmit = async () => {
        setError('');
        
        // Validate all fields
        if (!validateAllFields()) {
            setError('Please fix the validation errors before submitting');
            return;
        }

        setSubmitting(true);

        try {
            // Prepare FormData using normalized text values
            const formData = new FormData();
            formData.append('name', normalizeText(name));
            formData.append('description', normalizeText(description));
            if (normalizeText(shortDescription)) formData.append('shortDescription', normalizeText(shortDescription));
            formData.append('categoryId', category);
            if (normalizeText(address)) formData.append('address', normalizeText(address));
            
            // Parse and add coordinates
            const coordsTrimmed = normalizeText(coordinates || "");
            if (coordsTrimmed) {
                const [lat, lng] = coordsTrimmed.split(',').map(c => parseFloat(c.trim()));
                const location = {
                    type: 'Point',
                    coordinates: [lng, lat] // GeoJSON format: [longitude, latitude]
                };
                formData.append('location', JSON.stringify(location));
            }

            formData.append('durationMinutes', normalizeText(durationMinutes));
            formData.append('priceLevel', priceLevel);
            if (normalizeText(priceRange)) formData.append('priceRange', normalizeText(priceRange));
            if (normalizeText(recommendationWeight)) formData.append('recommendationWeight', normalizeText(recommendationWeight));
            formData.append('isWheelchairAccessible', isWheelchairAccessible);
            formData.append('includeMeals', includeMeals);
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
            availableSeasons.forEach(season => formData.append('availableSeasons[]', season));
            travelStyles.forEach(style => formData.append('travelStyles[]', style));

            // Add related attractions (send empty array if none selected)
            if (relatedAttractionIds.length > 0) {
                relatedAttractionIds.forEach(attractionId => {
                    formData.append('relatedAttractionId[]', attractionId);
                });
            } else {
                // Send empty array to backend
                formData.append('relatedAttractionId', JSON.stringify([]));
            }

            // Add images
            selectedImages.forEach(image => {
                if (image.file) {
                    formData.append('images', image.file);
                }
            });

            const response = await createTouristAttraction(formData);
            
            if (response.data.success) {
                onClose();
            } else {
                setError(response.data.message || 'Failed to create tourist attraction');
            }
        } catch (error) {
            console.error('Error creating tourist attraction:', error);
            if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
                const errorMessages = error.response.data.errors.map(err => err.message).join(', ');
                setError(`Validation failed: ${errorMessages}`);
            } else if (error.response?.data?.message) {
                setError(error.response.data.message);
            } else {
                setError(error.message || 'Failed to create tourist attraction. Please try again.');
            }
        } finally {
            setSubmitting(false);
        }
    };

    const handleFileUpload = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (event) => {
        const files = Array.from(event.target.files);
        if (files.length > 0) {
            // Check if adding these files would exceed the limit
            if (selectedImages.length + files.length > 8) {
                setValidationErrors(prev => ({
                    ...prev,
                    images: `Maximum 8 images allowed. You can add ${8 - selectedImages.length} more image(s).`
                }));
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

                const imageObjects = compressedFiles.map(file => ({
                    file: file,
                    url: URL.createObjectURL(file),
                    id: Date.now() + Math.random()
                }));
                const newImages = [...selectedImages, ...imageObjects];
                setSelectedImages(newImages);
                // Validate images when new ones are added
                const error = validateImages(newImages);
                setValidationErrors(prev => ({ ...prev, images: error }));
            } catch (error) {
                console.error('Error processing images:', error);
                setValidationErrors(prev => ({ ...prev, images: 'Error processing images. Please try again.' }));
            }
        }
    };

    const removeImage = (index) => {
        setSelectedImages(prev => {
            const imageToRemove = prev[index];
            if (imageToRemove?.url) {
                URL.revokeObjectURL(imageToRemove.url);
            }
            const newImages = prev.filter((_, i) => i !== index);
            // Validate images when one is removed
            const error = validateImages(newImages);
            setValidationErrors(prevErrors => ({ ...prevErrors, images: error }));
            return newImages;
        });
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
        handleDurationMinutesChange(duration.value.toString());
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
                    <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="flex flex-col gap-4">
                        <h2 className="text-2xl font-semibold text-center">Add Tourist Attraction</h2>

                        {/* Error Message */}
                        {error && (
                            <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        {/* Multiple Image Upload */}
                        <div>
                            <p className="mb-1 font-medium">
                                Attraction Images (VERTICAL IMAGES PREFERABLY) <span className="text-red-500">*</span>
                                <span className="text-gray-500 text-sm ml-2">(Max 8 images)</span>
                            </p>
                            <div
                                onClick={handleFileUpload}
                                className={`py-8 px-4 border-2 border-dashed rounded-xl text-center cursor-pointer hover:border-gray-600 ${
                                    validationErrors.images ? 'border-red-500' : 'border-gray-300'
                                }`}
                            >
                                <div className="flex flex-col items-center">
                                    <img src={Upload} alt="Upload" className="w-12 h-12 mb-2" />
                                    <p className="text-gray-400">Click to upload images</p>
                                </div>
                            </div>

                            {selectedImages.length > 0 && (
                                <div className="mt-4">
                                    <p className="text-sm font-medium text-gray-600 mb-2">Selected Images ({selectedImages.length}/8)</p>
                                    <div className="grid grid-cols-3 gap-2">
                                        {selectedImages.map((image, index) => (
                                            <div key={image.id || index} className="relative">
                                                <img
                                                    src={image.url || image}
                                                    alt="Selected"
                                                    className="w-full h-20 rounded-lg object-cover border border-gray-300"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        removeImage(index);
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
                            {validationErrors.images && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.images}</p>
                            )}
                        </div>

                        {/* Name Field */}
                        <div>
                            <p className="mb-1 font-medium">
                                Attraction Name <span className="text-red-500">*</span>
                            </p>
                            <input
                                type="text"
                                placeholder="Enter attraction name (2-200 characters)"
                                value={name}
                                onChange={(e) => handleNameChange(e.target.value)}
                                className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                    validationErrors.name ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                }`}
                                maxLength={200}
                                required
                            />
                            {validationErrors.name && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.name}</p>
                            )}
                            <p className="text-gray-500 text-sm mt-1">
                                {name.length}/200 characters
                            </p>
                        </div>

                        {/* Naming Convention Note */}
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
                            <p className="mb-1 font-medium">Short Description <span className="text-red-500">*</span></p>
                            <textarea
                                placeholder="Enter short description (max 500 characters)"
                                value={shortDescription}
                                onChange={(e) => handleShortDescriptionChange(e.target.value)}
                                rows={2}
                                className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                    validationErrors.shortDescription ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                }`}
                                maxLength={500}
                                required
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
                            <p className="mb-1 font-medium">
                                Description <span className="text-red-500">*</span>
                            </p>
                            <textarea
                                placeholder="Enter detailed description (minimum 10 characters)"
                                value={description}
                                onChange={(e) => handleDescriptionChange(e.target.value)}
                                rows={3}
                                className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                    validationErrors.description ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                }`}
                                required
                            />
                            {validationErrors.description && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.description}</p>
                            )}
                            {description.length > 0 && (
                                <p className={`text-sm mt-1 ${normalizeText(description).length < 10 ? 'text-red-500' : 'text-gray-500'}`}>
                                    {description.length} characters {normalizeText(description).length < 10 ? '(minimum 10 required)' : ''}
                                </p>
                            )}
                        </div>

                        {/* Category Dropdown */}
                        <div>
                            <p className="mb-1 font-medium">
                                Category <span className="text-red-500">*</span>
                            </p>
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
                                    className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 text-left flex justify-between items-center ${
                                        validationErrors.category ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                    }`}
                                >
                                    <span className={category ? 'text-black' : 'text-gray-500'}>
                                        {categories.find(cat => cat.id === category)?.name || 'Select category'}
                                    </span>
                                    <FaChevronDown className={`transition-transform ${isCategoryDropdownOpen ? 'rotate-180' : ''}`} />
                                </button>
                                {isCategoryDropdownOpen && (
                                    <div className="absolute z-10 w-full bg-white border border-gray-300 rounded-xl mt-1 shadow-lg max-h-60 overflow-y-auto">
                                        {loading ? (
                                            <div className="p-3 text-center">Loading categories...</div>
                                        ) : categories.length > 0 ? (
                                            categories.map((cat) => (
                                                <button
                                                    key={cat.id}
                                                    type="button"
                                                    onClick={() => handleCategorySelect(cat.id)}
                                                    className={`w-full px-4 py-2 text-left hover:bg-gray-100 focus:bg-gray-100 ${
                                                        category === cat.id ? 'bg-gray-100 font-medium' : ''
                                                    }`}
                                                >
                                                    {cat.name}
                                                </button>
                                            ))
                                        ) : (
                                            <div className="p-3 text-center text-gray-500">No categories available</div>
                                        )}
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

                        {/* Address */}
                        <div>
                            <p className="mb-1 font-medium">Address <span className="text-red-500">*</span></p>
                            <input
                                type="text"
                                placeholder="Enter address (max 500 characters)"
                                value={address}
                                onChange={(e) => handleAddressChange(e.target.value)}
                                className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                    validationErrors.address ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                }`}
                                maxLength={500}
                                required
                            />
                            {validationErrors.address && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.address}</p>
                            )}
                            <p className="text-gray-500 text-sm mt-1">
                                {address.length}/500 characters
                            </p>
                        </div>

                        {/* Coordinates */}
                        <div>
                            <p className="mb-1 font-medium">Coordinates <span className="text-red-500">*</span></p>
                            <input
                                type="text"
                                placeholder="Enter coordinates (latitude, longitude)"
                                value={coordinates}
                                onChange={(e) => handleCoordinatesChange(e.target.value)}
                                className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                    validationErrors.coordinates ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                }`}
                                required
                            />
                            {validationErrors.coordinates && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.coordinates}</p>
                            )}
                        </div>

                        {/* Duration and Prices */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <p className="mb-1 font-medium">Duration <span className="text-red-500">*</span></p>
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={() => setIsDurationDropdownOpen(!isDurationDropdownOpen)}
                                        className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 text-left flex justify-between items-center ${
                                            validationErrors.durationMinutes ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                        }`}
                                    >
                                        <span className={durationMinutes ? 'text-black' : 'text-gray-500'}>
                                            {durationOptions.find(opt => opt.value == durationMinutes)?.label || 'Select duration'}
                                        </span>
                                        <FaChevronDown className={`transition-transform ${isDurationDropdownOpen ? 'rotate-180' : ''}`} />
                                    </button>
                                    {isDurationDropdownOpen && (
                                        <div className="absolute z-10 w-full bg-white border border-gray-300 rounded-xl mt-1 shadow-lg max-h-60 overflow-y-auto">
                                            {durationOptions.map((option) => (
                                                <button
                                                    key={option.value}
                                                    type="button"
                                                    onClick={() => handleDurationSelect(option)}
                                                    className={`w-full px-4 py-2 text-left hover:bg-gray-100 focus:bg-gray-100 ${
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
                            <div>
                                <p className="mb-1 font-medium">Price Range <span className="text-red-500">*</span></p>
                                <input
                                    type="text"
                                    placeholder="e.g., $10-$25 (max 100 characters)"
                                    value={priceRange}
                                    onChange={(e) => handlePriceRangeChange(e.target.value)}
                                    className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                        validationErrors.priceRange ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                    }`}
                                    maxLength={100}
                                    required
                                />
                                {validationErrors.priceRange && (
                                    <p className="text-red-500 text-sm mt-1">{validationErrors.priceRange}</p>
                                )}
                                <p className="text-gray-500 text-sm mt-1">
                                    {priceRange.length}/100 characters
                                </p>
                            </div>
                        </div>

                        {/* Price Level */}
                        <div>
                            <p className="mb-1 font-medium">Price Level <span className="text-red-500">*</span></p>
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setIsPriceLevelDropdownOpen(!isPriceLevelDropdownOpen)}
                                    className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 text-left flex justify-between items-center ${
                                        validationErrors.priceLevel ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                    }`}
                                >
                                    <span className={priceLevel ? 'text-black' : 'text-gray-500'}>
                                        {priceLevel || 'Select price level'}
                                    </span>
                                    <FaChevronDown className={`transition-transform ${isPriceLevelDropdownOpen ? 'rotate-180' : ''}`} />
                                </button>
                                {isPriceLevelDropdownOpen && (
                                    <div className="absolute z-10 w-full bg-white border border-gray-300 rounded-xl mt-1 shadow-lg max-h-60 overflow-y-auto">
                                        {priceLevels.map((level) => (
                                            <button
                                                key={level}
                                                type="button"
                                                onClick={() => handlePriceLevelSelect(level)}
                                                className={`w-full px-4 py-2 text-left hover:bg-gray-100 focus:bg-gray-100 ${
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
                            <div>
                                <p className="mb-1 font-medium">Website</p>
                                <input
                                    type="url"
                                    placeholder="https://example.com"
                                    value={website}
                                    onChange={(e) => handleWebsiteChange(e.target.value)}
                                    className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                        validationErrors.website ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                    }`}
                                />
                                {validationErrors.website && (
                                    <p className="text-red-500 text-sm mt-1">{validationErrors.website}</p>
                                )}
                            </div>
                            <div>
                                <p className="mb-1 font-medium">Phone <span className="text-gray-500 text-sm">(optional)</span></p>
                                <input
                                    type="tel"
                                    placeholder="Enter phone number"
                                    value={phone}
                                    onChange={(e) => handlePhoneChange(e.target.value)}
                                    className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                        validationErrors.phone ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                    }`}
                                />
                                {validationErrors.phone && (
                                    <p className="text-red-500 text-sm mt-1">{validationErrors.phone}</p>
                                )}
                            </div>
                        </div>

                        {/* Additional Contact */}
                        <div>
                            <p className="mb-1 font-medium">Additional Contact <span className="text-gray-500 text-sm">(optional)</span></p>
                            <textarea
                                placeholder="Enter additional contact information (max 500 characters)"
                                value={additionalContact}
                                onChange={(e) => handleAdditionalContactChange(e.target.value)}
                                rows={3}
                                className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                    validationErrors.additionalContact ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                }`}
                                maxLength={500}
                            />
                            {validationErrors.additionalContact && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.additionalContact}</p>
                            )}
                            <p className="text-gray-500 text-sm mt-1">
                                {additionalContact.length}/500 characters
                            </p>
                        </div>

                        {/* Google Map URL */}
                        <div>
                            <p className="mb-1 font-medium">Google Map URL <span className="text-red-500">*</span></p>
                            <input
                                type="url"
                                placeholder="https://maps.google.com/..."
                                value={googleMapUrl}
                                onChange={(e) => handleGoogleMapUrlChange(e.target.value)}
                                className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                    validationErrors.googleMapUrl ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                }`}
                                required
                            />
                            {validationErrors.googleMapUrl && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.googleMapUrl}</p>
                            )}
                        </div>

                        {/* Opening Hours */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <p className="mb-1 font-medium">Opens At</p>
                                <input
                                    type="time"
                                    value={opensAt}
                                    onChange={(e) => handleTimeChange(setOpensAt, 'opensAt')(e.target.value)}
                                    className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                        validationErrors.opensAt ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                    }`}
                                />
                                {validationErrors.opensAt && (
                                    <p className="text-red-500 text-sm mt-1">{validationErrors.opensAt}</p>
                                )}
                            </div>
                            <div>
                                <p className="mb-1 font-medium">Closes At</p>
                                <input
                                    type="time"
                                    value={closesAt}
                                    onChange={(e) => handleTimeChange(setClosesAt, 'closesAt')(e.target.value)}
                                    className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                        validationErrors.closesAt ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                    }`}
                                />
                                {validationErrors.closesAt && (
                                    <p className="text-red-500 text-sm mt-1">{validationErrors.closesAt}</p>
                                )}
                            </div>
                        </div>

                        {/* Reopens Option */}
                        <div>
                            <div className="flex items-center gap-3 mb-3">
                                <input
                                    type="checkbox"
                                    checked={reopens}
                                    onChange={(e) => setReopens(e.target.checked)}
                                    className="w-4 h-4 text-black bg-gray-100 border-gray-300 rounded focus:ring-2 focus:ring-black"
                                />
                                <label className="font-medium">Reopens Later (Split Schedule)</label>
                            </div>
                            
                            {reopens && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 ml-7">
                                    <div>
                                        <p className="mb-1 font-medium">Reopens At</p>
                                        <input
                                            type="time"
                                            value={reopensAt}
                                            onChange={(e) => handleTimeChange(setReopensAt, 'reopensAt')(e.target.value)}
                                            className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                                validationErrors.reopensAt ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                            }`}
                                        />
                                        {validationErrors.reopensAt && (
                                            <p className="text-red-500 text-sm mt-1">{validationErrors.reopensAt}</p>
                                        )}
                                    </div>
                                    <div>
                                        <p className="mb-1 font-medium">Closes Again At</p>
                                        <input
                                            type="time"
                                            value={closesAgainAt}
                                            onChange={(e) => handleTimeChange(setClosesAgainAt, 'closesAgainAt')(e.target.value)}
                                            className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                                validationErrors.closesAgainAt ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                            }`}
                                        />
                                        {validationErrors.closesAgainAt && (
                                            <p className="text-red-500 text-sm mt-1">{validationErrors.closesAgainAt}</p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Recommendation Weight */}
                        <div>
                            <p className="mb-1 font-medium">Recommendation Weight (0-5) <span className="text-red-500">*</span></p>
                            <input
                                type="text"
                                value={recommendationWeight}
                                onChange={(e) => handleRecommendationWeightChange(e.target.value)}
                                placeholder="3"
                                className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                    validationErrors.recommendationWeight ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                                }`}
                                required
                            />
                            {validationErrors.recommendationWeight && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.recommendationWeight}</p>
                            )}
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
                                    validationErrors.specialNotes ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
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
                                className="w-1/2 py-3 rounded-lg border border-gray-300 bg-gray-100 text-black hover:bg-gray-200 transition-colors disabled:opacity-50"
                                disabled={submitting}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="w-1/2 py-3 rounded-lg bg-black text-white hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={submitting}
                            >
                                {submitting ? 'Adding...' : 'Add Attraction'}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </motion.div>
    );
}

function Input({ label, value, setValue, type = "text", required = false, readonly = false, placeholder = "", step, min, max }) {
    return (
        <div>
            <p className="mb-1 font-medium">{label} {required && <span className="text-red-500">*</span>}</p>
            <input
                type={type}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={placeholder}
                step={step}
                min={min}
                max={max}
                className={`w-full py-3 px-4 rounded-xl border border-gray-300 shadow-sm focus:outline-none focus:ring-2 ${readonly ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                required={required}
                readOnly={readonly}
            />
        </div>
    );
}

function SingleSelectDropdown({ label, options, selected, onSelect, isOpen, setIsOpen, placeholder, required = false }) {
    return (
        <div>
            <p className="mb-1 font-medium">{label} {required && <span className="text-red-500">*</span>}</p>
            <div className="relative">
                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-full py-3 px-4 rounded-xl border border-gray-300 shadow-sm text-left flex justify-between items-center bg-white focus:outline-none focus:ring-2"
                >
                    <span className={selected ? "text-black" : "text-gray-400"}>
                        {selected || placeholder}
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
                                onClick={() => {
                                    onSelect(option);
                                    setIsOpen(false);
                                }}
                                className={`w-full px-4 py-3 text-left hover:bg-gray-100 ${selected === option ? "bg-gray-100 font-medium" : ""}`}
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
                                className={`w-full px-4 py-3 text-left hover:bg-gray-100 ${selected.includes(option) ? "bg-gray-100 font-medium" : ""}`}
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

AddTouristAttractionModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
};

export default AddTouristAttractionModal;