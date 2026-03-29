import React, { useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import { FaChevronDown, FaTimes } from "react-icons/fa";
import Upload from "./../assets/Upload.png";
import { updateAccommodation } from '../../../API/sAdminService';
import { getCategory } from '../../../API/sAdminService';
import imageCompression from 'browser-image-compression';

function UpdateAccommodationModal({ isOpen, onClose, accommodation, onUpdate }) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [shortDescription, setShortDescription] = useState("");
    const [category, setCategory] = useState("");
    const [coordinates, setCoordinates] = useState("");
    const [address, setAddress] = useState("");
    const [priceLevel, setPriceLevel] = useState("");
    const [pricePerNight, setPricePerNight] = useState("");
    const [maxGuest, setMaxGuest] = useState("");
    const [recommendationWeight, setRecommendationWeight] = useState("");
    const [website, setWebsite] = useState("");
    const [phone, setPhone] = useState("");
    const [minimumNightsStay, setMinimumNightsStay] = useState("1");
    const [googleMapUrl, setGoogleMapUrl] = useState("");

    const [newImages, setNewImages] = useState([]);
    const [existingImages, setExistingImages] = useState([]);
    const [selectedAmenities, setSelectedAmenities] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    // Validation errors state
    const [validationErrors, setValidationErrors] = useState({});

    const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
    const [isPriceLevelDropdownOpen, setIsPriceLevelDropdownOpen] = useState(false);

    const fileInputRef = useRef(null);

    // helper to normalize pasted text (remove NBSP/zero-width/BOM, collapse whitespace)
    const normalizeText = (input) => {
        if (input === null || input === undefined) return "";
        return String(input)
            .replace(/\u00A0/g, ' ') // non-breaking space
            .replace(/\u200B/g, '')  // zero-width space
            .replace(/\uFEFF/g, '')  // BOM / zero-width no-break space
            .replace(/\s+/g, ' ')
            .trim();
    };

    // Load categories and populate form when modal opens
    useEffect(() => {
        if (isOpen) {
            fetchCategories();
            if (accommodation) {
                populateForm();
            }
        }
    }, [isOpen, accommodation]);
    
    const fetchCategories = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await getCategory();
            if (response.data.success) {
                const accommodationCategories = response.data.data.categories.filter(
                    cat => cat.type === 'accommodation'
                );
                setCategories(accommodationCategories);
            } else {
                setError(response.data.message || 'Failed to fetch categories');
            }
        } catch (err) {
            console.error('Error fetching categories:', err);
            setError('Failed to fetch categories. Please try again.');
        } finally {
            setLoading(false);
        }
    };
    
    const populateForm = () => {
        if (!accommodation) return;
        
        setName(accommodation.name || '');
        setDescription(accommodation.description || '');
        setShortDescription(accommodation.shortDescription || '');
        setCategory(accommodation.categoryId || '');
        setAddress(accommodation.address || '');
        setPriceLevel(accommodation.priceLevel || '');
        setPricePerNight(accommodation.pricePerNight?.toString() || '');
        setMaxGuest(accommodation.maxGuests?.toString() || '');
        setRecommendationWeight(accommodation.recommendationWeight?.toString() || '');
        setMinimumNightsStay(accommodation.minimumNightsStay?.toString() || '1');
        setWebsite(accommodation.website || '');
        setPhone(accommodation.phone || '');
        setGoogleMapUrl(accommodation.googleMapUrl || '');
        setSelectedAmenities(accommodation.amenities || []);
        
        // Handle coordinates (API stores [lng, lat])
        if (accommodation.location?.coordinates) {
            const [lng, lat] = accommodation.location.coordinates;
            setCoordinates(`${lat}, ${lng}`);
        } else {
            setCoordinates('');
        }
        
        // Handle existing images
        if (accommodation.images && accommodation.images.length > 0) {
            setExistingImages(accommodation.images.map((url, index) => ({
                id: `existing-${index}`,
                url,
                name: `Image ${index + 1}`,
                isExisting: true
            })));
        } else {
            setExistingImages([]);
        }

        // Clear validation errors when populating
        setValidationErrors({});
        setError('');
    };

    const priceLevels = [
        { value: "economic", label: "Economic" },
        { value: "moderate", label: "Moderate" },
        { value: "luxury", label: "Luxury" }
    ];

    const amenities = [
        "BREAKFAST POSSIBILTY",
        "DISABLE PERSON",
        "WIFI",
        "KITCHEN",
        "AIR CONDITIONING",
        "EV CHARGER",
        "BBQ",
        "PARKING",
        "FAMILY ROOMS",
        "RECEPTION 24H",
        "CIUBAR",
        "SAUNA / SPA",
        "POOL",
        "RESTAURANT",
        "GYM",
        "TERRACE",
    ];

    // Validation functions (use normalized values)
    const validateName = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return 'Accommodation name is required';
        if (trimmed.length < 2) return 'Accommodation name must be at least 2 characters';
        if (trimmed.length > 200) return 'Accommodation name must not exceed 200 characters';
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
        if (!trimmed) return 'Address is required';
        if (trimmed.length < 5) return 'Address must be at least 5 characters';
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

    const validatePricePerNight = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return '';

        if (!/^\d+(\.\d+)?$/.test(trimmed)) {
            return 'Price per night must be a number';
        }

        const price = parseFloat(trimmed);
        if (isNaN(price)) return 'Price per night must be a valid number';
        if (price < 0) return 'Price per night must be a positive number';
        return '';
    };

    const validateMaxGuests = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return '';

        if (!/^\d+$/.test(trimmed)) {
            return 'Max guests must be a whole number';
        }

        const guests = parseInt(trimmed, 10);
        if (isNaN(guests)) return 'Max guests must be a valid number';
        if (guests < 1 || guests > 100) return 'Max guests must be between 1 and 100';
        return '';
    };

    const validateRecommendationWeight = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return '';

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

    const validatePhone = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return '';
        if (trimmed.length < 1) return 'Phone must be a valid phone number';
        return '';
    };

    const validateMinimumNightsStay = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return 'Minimum nights stay is required';

        if (!/^\d+$/.test(trimmed)) {
            return 'Minimum nights stay must be a whole number';
        }

        const nights = parseInt(trimmed, 10);
        if (isNaN(nights)) return 'Minimum nights stay must be a valid number';
        if (nights < 1) return 'Minimum nights stay must be at least 1';
        return '';
    };

    const validateGoogleMapUrl = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return '';
        const urlPattern = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
        if (!urlPattern.test(trimmed)) return 'Google Map URL must be a valid URL';
        return '';
    };

    // Real-time validation handlers (use normalized check but keep raw state)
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

    const handleCoordinatesChange = (value) => {
        setCoordinates(value);
        const error = validateCoordinates(value);
        setValidationErrors(prev => ({ ...prev, coordinates: error }));
    };

    const handlePricePerNightChange = (value) => {
        setPricePerNight(value);
        const error = validatePricePerNight(value);
        setValidationErrors(prev => ({ ...prev, pricePerNight: error }));
    };

    const handleMaxGuestChange = (value) => {
        setMaxGuest(value);
        const error = validateMaxGuests(value);
        setValidationErrors(prev => ({ ...prev, maxGuest: error }));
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

    const handlePhoneChange = (value) => {
        setPhone(value);
        const error = validatePhone(value);
        setValidationErrors(prev => ({ ...prev, phone: error }));
    };

    const handleMinimumNightsStayChange = (value) => {
        setMinimumNightsStay(value);
        const error = validateMinimumNightsStay(value);
        setValidationErrors(prev => ({ ...prev, minimumNightsStay: error }));
    };

    const handleGoogleMapUrlChange = (value) => {
        setGoogleMapUrl(value);
        const error = validateGoogleMapUrl(value);
        setValidationErrors(prev => ({ ...prev, googleMapUrl: error }));
    };

    // Validate all fields
    const validateAllFields = () => {
        const errors = {
            name: validateName(name),
            description: validateDescription(description),
            shortDescription: validateShortDescription(shortDescription),
            address: validateAddress(address),
            coordinates: validateCoordinates(coordinates),
            pricePerNight: validatePricePerNight(pricePerNight),
            maxGuest: validateMaxGuests(maxGuest),
            recommendationWeight: validateRecommendationWeight(recommendationWeight),
            minimumNightsStay: validateMinimumNightsStay(minimumNightsStay),
            website: validateWebsite(website),
            phone: validatePhone(phone),
            googleMapUrl: validateGoogleMapUrl(googleMapUrl)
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
        return Object.values(errors).every(error => !error);
    };

    const handleFileUpload = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (event) => {
        const files = Array.from(event.target.files);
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

            const imageURLs = compressedFiles.map(file => ({
                file,
                url: URL.createObjectURL(file),
                id: Date.now() + Math.random(),
                isNew: true
            }));

            setNewImages(prev => [...prev, ...imageURLs]);
            setError(''); // Clear any previous errors
        } catch (error) {
            console.error('Error processing images:', error);
            setError('Error processing images. Please try again.');
        }
    };

    const removeNewImage = (imageId) => {
        setNewImages(prev => {
            const imageToRemove = prev.find(img => img.id === imageId);
            if (imageToRemove && imageToRemove.url.startsWith('blob:')) {
                URL.revokeObjectURL(imageToRemove.url);
            }
            return prev.filter(img => img.id !== imageId);
        });
    };
    
    const removeExistingImage = (imageId) => {
        setExistingImages(prev => prev.filter(img => img.id !== imageId));
    };
    
    const parseCoordinates = (coordString) => {
        const normalized = normalizeText(coordString || "");
        if (!normalized) return null;
        
        const coords = normalized.split(',').map(coord => parseFloat(coord.trim()));
        if (coords.length !== 2 || coords.some(isNaN)) {
            throw new Error('Invalid coordinates format. Use: latitude, longitude');
        }
        
        const [lat, lng] = coords;
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            throw new Error('Invalid coordinate values');
        }
        
        return { lat, lng };
    };

    const toggleAmenity = (amenity) => {
        setSelectedAmenities(prev =>
            prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
        );
    };

    const handleDropdownSelect = (value, setter, setDropdownOpen) => {
        setter(value);
        setDropdownOpen(false);
        // Clear validation error for the field
        if (setter === setCategory) {
            setValidationErrors(prev => ({ ...prev, category: '' }));
        } else if (setter === setPriceLevel) {
            setValidationErrors(prev => ({ ...prev, priceLevel: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!accommodation) return;
        
        setError('');
        
        // Validate all fields
        if (!validateAllFields()) {
            setError('Please fix the validation errors before submitting');
            return;
        }
        
        // Images check (existing + new)
        const totalImages = existingImages.length + newImages.length;
        if (totalImages === 0) {
            setError('At least one image is required');
            return;
        }
        if (totalImages > 8) {
            setError('Maximum 8 images allowed');
            return;
        }

        setSubmitting(true);
        
        try {
            // Parse coordinates using normalized input
            const location = parseCoordinates(coordinates);
            if (!location) {
                throw new Error('Please enter valid coordinates');
            }
            
            // Parse maxGuests
            const maxGuestsNum = parseInt(normalizeText(maxGuest || ""), 10);
            if (isNaN(maxGuestsNum) || maxGuestsNum < 1 || maxGuestsNum > 100) {
                throw new Error('Max guests must be between 1 and 100');
            }
            
            // Parse recommendation weight
            const recommendationWeightNum = parseFloat(normalizeText(recommendationWeight || ""));
            if (isNaN(recommendationWeightNum) || recommendationWeightNum < 0 || recommendationWeightNum > 5) {
                throw new Error('Recommendation weight must be between 0 and 5');
            }
            
            // Map price level to backend enum values
            const priceLevelMapping = {
                "Budget": "economic",
                "Mid-range": "moderate", 
                "Luxury": "luxury"
            };
            const mappedPriceLevel = priceLevelMapping[priceLevel] || priceLevel;
            
            // Create FormData
            const formData = new FormData();
            
            // Use normalized text for submission to avoid invisible whitespace issues
            formData.append('name', normalizeText(name));
            formData.append('description', normalizeText(description));
            if (normalizeText(shortDescription)) formData.append('shortDescription', normalizeText(shortDescription));
            formData.append('categoryId', category);
            
            // Add location as GeoJSON Point object
            const locationObject = {
                type: "Point",
                coordinates: [location.lng, location.lat]
            };
            formData.append('location', JSON.stringify(locationObject));
            
            formData.append('address', normalizeText(address));
            formData.append('priceLevel', mappedPriceLevel);
            if (pricePerNight) formData.append('pricePerNight', normalizeText(pricePerNight));
            if (maxGuest) formData.append('maxGuests', maxGuestsNum.toString());
            if (recommendationWeight) formData.append('recommendationWeight', normalizeText(recommendationWeight));
            formData.append('minimumNightsStay', normalizeText(minimumNightsStay));

            if (normalizeText(website)) formData.append('website', normalizeText(website));
            if (normalizeText(phone)) formData.append('phone', normalizeText(phone));
            if (normalizeText(googleMapUrl)) formData.append('googleMapUrl', normalizeText(googleMapUrl));
            
            // Add amenities
            selectedAmenities.forEach(amenity => {
                formData.append('amenities[]', amenity);
            });
            
            // Add images to delete
            const imagesToDelete = accommodation.images?.filter(img => 
                !existingImages.some(existing => existing.url === img)
            ) || [];
            imagesToDelete.forEach(img => {
                formData.append('deleteImages[]', img);
            });
            
            // Add new images
            newImages.forEach(imageObj => {
                formData.append('images', imageObj.file);
            });
            
            const response = await updateAccommodation(accommodation.id, formData);
            
            if (response.data.success) {
                if (onUpdate) {
                    onUpdate();
                }
                onClose();
            } else {
                setError(response.data.message || 'Failed to update accommodation');
            }
        } catch (err) {
            console.error('Error updating accommodation:', err);
            if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
                const errorMessages = err.response.data.errors.map(err => err.message).join(', ');
                setError(`Validation failed: ${errorMessages}`);
            } else if (err.response?.data?.message) {
                setError(err.response.data.message);
            } else {
                setError(err.message || 'Failed to update accommodation. Please try again.');
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <motion.div
            className="bg-black/50 backdrop-blur-lg fixed inset-0 z-50 flex justify-center items-start overflow-y-auto poppins"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
        >
            <motion.div
                className="bg-white rounded-xl w-[90%] sm:w-[50rem] p-6 my-10"
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.8 }}
                transition={{ duration: 0.3 }}
            >
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <h2 className="text-2xl font-semibold text-center">Update Accommodation</h2>
                    
                    {/* Error Message */}
                    {error && (
                        <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    <div>
                        <p className="mb-1 font-medium">
                            Accommodation Images (VERTICAL IMAGES PREFERABLY) <span className="text-red-500">*</span>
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
                                    {existingImages.map((image) => (
                                        <div key={image.id} className="relative">
                                            <img
                                                src={image.url}
                                                alt={image.name}
                                                className="w-full h-20 rounded-lg object-cover border border-gray-300"
                                            />
                                            <div className="absolute top-1 left-1 bg-blue-100 text-blue-800 text-xs px-1 rounded">
                                                Existing
                                            </div>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    removeExistingImage(image.id);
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

                    <Input
                        label="Accommodation Name"
                        value={name}
                        setValue={handleNameChange}
                        required
                        error={validationErrors.name}
                    />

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
                                    {categories.map((categoryOption) => (
                                        <button
                                            key={categoryOption.id}
                                            type="button"
                                            onClick={() => handleDropdownSelect(categoryOption.id, setCategory, setIsCategoryDropdownOpen)}
                                            className={`w-full px-4 py-3 text-left hover:bg-gray-100 ${category === categoryOption.id ? "bg-gray-100 font-medium" : ""}`}
                                        >
                                            {categoryOption.name}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        {validationErrors.category && (
                            <p className="text-red-500 text-sm mt-1">{validationErrors.category}</p>
                        )}
                    </div>

                    <Input 
                        label="Address" 
                        value={address} 
                        setValue={handleAddressChange} 
                        required 
                        error={validationErrors.address}
                    />
                    
                    <Input 
                        label="Coordinates (latitude, longitude)" 
                        value={coordinates} 
                        setValue={handleCoordinatesChange} 
                        placeholder="30.704427248589862, 73.10946594432298"
                        required 
                        error={validationErrors.coordinates}
                    />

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
                                    {priceLevel ? priceLevels.find(p => p.value === priceLevel)?.label || "Select level" : "Select level"}
                                </span>
                                <FaChevronDown
                                    className={`transition-transform duration-200 ${isPriceLevelDropdownOpen ? 'rotate-180' : ''}`}
                                />
                            </button>
                            {isPriceLevelDropdownOpen && (
                                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg">
                                    {priceLevels.map((levelOption) => (
                                        <button
                                            key={levelOption.value}
                                            type="button"
                                            onClick={() => handleDropdownSelect(levelOption.value, setPriceLevel, setIsPriceLevelDropdownOpen)}
                                            className={`w-full px-4 py-3 text-left hover:bg-gray-100 ${priceLevel === levelOption.value ? "bg-gray-100 font-medium" : ""}`}
                                        >
                                            {levelOption.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        {validationErrors.priceLevel && (
                            <p className="text-red-500 text-sm mt-1">{validationErrors.priceLevel}</p>
                        )}
                    </div>

                    <Input
                        label="Price Per Room (RON)"
                        value={pricePerNight}
                        setValue={handlePricePerNightChange}
                        type="text"
                        error={validationErrors.pricePerNight}
                    />

                    <Input
                        label="Max Guests"
                        value={maxGuest}
                        setValue={handleMaxGuestChange}
                        type="text"
                        error={validationErrors.maxGuest}
                    />

                    <Input
                        label="Recommendation Weight (0-5)"
                        value={recommendationWeight}
                        setValue={handleRecommendationWeightChange}
                        type="text"
                        error={validationErrors.recommendationWeight}
                    />

                    <Input
                        label="Minimum Nights Stay"
                        value={minimumNightsStay}
                        setValue={handleMinimumNightsStayChange}
                        type="text"
                        placeholder="Enter minimum nights (default: 1)"
                        required
                        error={validationErrors.minimumNightsStay}
                    />

                    {/* Amenities Checkboxes */}
                    <div>
                        <p className="mb-3 font-medium">Amenities</p>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {amenities.map((amenity, index) => (
                                <label
                                    key={index}
                                    className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200 hover:border-gray-300 hover:bg-gray-50 cursor-pointer transition-all"
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedAmenities.includes(amenity)}
                                        onChange={() => toggleAmenity(amenity)}
                                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                                    />
                                    <span className="text-sm font-medium text-gray-700 select-none">
                                        {amenity}
                                    </span>
                                </label>
                            ))}
                        </div>
                        {selectedAmenities.length > 0 && (
                            <p className="mt-2 text-sm text-gray-500">
                                Selected: {selectedAmenities.length} amenities
                            </p>
                        )}
                    </div>

                    <Input 
                        label="Website" 
                        value={website} 
                        setValue={handleWebsiteChange} 
                        type="url" 
                        placeholder="https://example.com"
                        error={validationErrors.website}
                    />

                    <Input 
                        label="Phone" 
                        value={phone} 
                        setValue={handlePhoneChange} 
                        type="tel" 
                        placeholder="Enter phone number"
                        error={validationErrors.phone}
                    />

                    <Input 
                        label="Google Map URL" 
                        value={googleMapUrl} 
                        setValue={handleGoogleMapUrlChange} 
                        type="url" 
                        placeholder="https://maps.google.com/..." 
                        error={validationErrors.googleMapUrl}
                    />

                    <div>
                        <p className="mb-1 font-medium">Short Description</p>
                        <textarea
                            placeholder="Enter short accommodation description (max 500 characters)"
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
                            {normalizeText(shortDescription).length}/500 characters
                        </p>
                    </div>

                    <div>
                        <p className="mb-1 font-medium">Description <span className="text-red-500">*</span></p>
                        <textarea
                            placeholder="Enter accommodation description (minimum 10 characters)"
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
                                {description.length} characters {normalizeText(description).length < 10 ? '(minimum 10 required)' : ''}
                            </p>
                        )}
                    </div>

                    <div className="flex gap-3 mt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={submitting}
                            className="w-1/2 py-3 rounded-lg border border-gray-300 bg-gray-100 text-black hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting || !accommodation}
                            className="w-1/2 py-3 rounded-lg bg-black text-white hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {submitting ? 'Updating...' : 'Update Accommodation'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
}

function Input({ label, value, setValue, type = "text", required = false, readonly = false, step, min, max, placeholder = "", error }) {
    return (
        <div>
            <p className="mb-1 font-medium">
                {label}
                {required && <span className="text-red-500">*</span>}
            </p>
            <input
                type={type}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                step={step}
                min={min}
                max={max}
                placeholder={placeholder}
                className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                    readonly ? 'bg-gray-100 cursor-not-allowed' : ''
                } ${error ? 'border-red-500' : 'border-gray-300'}`}
                required={required}
                readOnly={readonly}
            />
            {error && (
                <p className="text-red-500 text-sm mt-1">{error}</p>
            )}
        </div>
    );
}

UpdateAccommodationModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    accommodation: PropTypes.object,
    onUpdate: PropTypes.func,
};

export default UpdateAccommodationModal;