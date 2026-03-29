import React, { useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import { FaChevronDown, FaTimes, FaPlus, FaTrash } from "react-icons/fa";
import Upload from "./../assets/Upload.png";
import { updateTouristAttraction } from '../../../API/sAdminService';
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

    // API states
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [validationErrors, setValidationErrors] = useState({});
    const [removeImages, setRemoveImages] = useState([]);

    // Dropdown states
    const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
    const [isPriceLevelDropdownOpen, setIsPriceLevelDropdownOpen] = useState(false);
    const [isDurationDropdownOpen, setIsDurationDropdownOpen] = useState(false);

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

    // Load categories and populate form when modal opens
    useEffect(() => {
        if (isOpen) {
            fetchCategories();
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
        setError('');
        setValidationErrors({});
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
        setDurationMinutes(duration.toString());
        setIsDurationDropdownOpen(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Basic validation
        if (!name.trim()) {
            setError('Attraction name is required');
            return;
        }
        if (!normalizeText(description)) {
            setError('Description is required');
            return;
        }
        if (normalizeText(description).length < 10) {
            setError('Description must be at least 10 characters');
            return;
        }
        if (!category) {
            setError('Category is required');
            return;
        }
        if (!durationMinutes) {
            setError('Duration is required');
            return;
        }
        if (!priceLevel) {
            setError('Price level is required');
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
                            setValue={setName}
                            required
                            placeholder="Enter attraction name (2-200 characters)"
                            maxLength={200}
                        />

                        {/* Short Description */}
                        <div>
                            <p className="mb-1 font-medium">Short Description</p>
                            <textarea
                                placeholder="Enter short description (max 500 characters)"
                                value={shortDescription}
                                onChange={(e) => setShortDescription(e.target.value)}
                                rows={3}
                                className="w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 border-gray-300"
                                maxLength={500}
                            />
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
                                onChange={(e) => setDescription(e.target.value)}
                                rows={3}
                                className="w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 border-gray-300"
                                required
                            />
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
                                    className="w-full py-3 px-4 rounded-xl border shadow-sm text-left flex justify-between items-center bg-white focus:outline-none focus:ring-2 border-gray-300"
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
                        </div>

                        {/* Address and Coordinates */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Input
                                label="Address"
                                value={address}
                                setValue={setAddress}
                                placeholder="Enter address (max 500 characters)"
                                maxLength={500}
                            />
                            <Input
                                label="Coordinates (lat, lng)"
                                value={coordinates}
                                setValue={setCoordinates}
                                placeholder="e.g., 44.4268, 26.1025"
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
                                        className="w-full py-3 px-4 rounded-xl border shadow-sm text-left flex justify-between items-center bg-white focus:outline-none focus:ring-2 border-gray-300"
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
                            </div>
                            <Input
                                label="Price Range"
                                value={priceRange}
                                setValue={setPriceRange}
                                placeholder="e.g., $10-$25 (max 100 characters)"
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
                                    className="w-full py-3 px-4 rounded-xl border shadow-sm text-left flex justify-between items-center bg-white focus:outline-none focus:ring-2 border-gray-300"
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
                                setValue={setWebsite}
                                type="url"
                                placeholder="https://example.com"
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
                                setValue={setOpensAt}
                                type="time"
                            />
                            <Input
                                label="Closes At"
                                value={closesAt}
                                setValue={setClosesAt}
                                type="time"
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
                                    setValue={setReopensAt}
                                    type="time"
                                />
                                <Input
                                    label="Closes Again At"
                                    value={closesAgainAt}
                                    setValue={setClosesAgainAt}
                                    type="time"
                                />
                            </div>
                        )}

                        {/* Additional Information */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Input
                                label="Google Map URL"
                                value={googleMapUrl}
                                setValue={setGoogleMapUrl}
                                type="url"
                                placeholder="https://maps.google.com/..."
                            />
                            <Input
                                label="Recommendation Weight (0-5)"
                                value={recommendationWeight}
                                setValue={setRecommendationWeight}
                                type="text"
                                placeholder="0-5"
                            />
                        </div>

                        {/* Special Notes */}
                        {/* <div>
                            <p className="mb-1 font-medium">Special Notes</p>
                            <textarea
                                placeholder="Any additional information or special notes"
                                value={specialNotes}
                                onChange={(e) => setSpecialNotes(e.target.value)}
                                rows={2}
                                className="w-full py-3 px-4 rounded-xl border border-gray-300 shadow-sm focus:outline-none focus:ring-2"
                            />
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