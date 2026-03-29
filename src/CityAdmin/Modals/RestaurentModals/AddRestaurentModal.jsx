import React, { useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import { FaChevronDown, FaTimes } from "react-icons/fa";
import Upload from "./../assets/Upload.png";
import { createRestaurant } from '../../../API/cityAdminService';
import { getCategory } from '../../../API/sAdminService';
import imageCompression from 'browser-image-compression';

function AddRestaurantModal({ isOpen, onClose }) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [shortDescription, setShortDescription] = useState("");
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [coordinates, setCoordinates] = useState("");
    const [address, setAddress] = useState("");
    const [priceLevel, setPriceLevel] = useState("");
    const [averagePrice, setAveragePrice] = useState("");
    const [isWheelchairAccessible, setIsWheelchairAccessible] = useState(false);
    const [selectedTravelStyles, setSelectedTravelStyles] = useState(["solo", "couple", "family", "friends"]);
    const [recommendationWeight, setRecommendationWeight] = useState("0");
    const [requiresReservation, setRequiresReservation] = useState(false);
    const [selectedImages, setSelectedImages] = useState([]);
    const [website, setWebsite] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [accessibilityInfo, setAccessibilityInfo] = useState("");
    const [googleMapUrl, setGoogleMapUrl] = useState("");

    // Weekly Schedule state
    const [weeklySchedule, setWeeklySchedule] = useState({
        monday: { isOpen: true, periods: [{ openTime: '09:00', closeTime: '17:00' }] },
        tuesday: { isOpen: true, periods: [{ openTime: '09:00', closeTime: '17:00' }] },
        wednesday: { isOpen: true, periods: [{ openTime: '09:00', closeTime: '17:00' }] },
        thursday: { isOpen: true, periods: [{ openTime: '09:00', closeTime: '17:00' }] },
        friday: { isOpen: true, periods: [{ openTime: '09:00', closeTime: '17:00' }] },
        saturday: { isOpen: true, periods: [{ openTime: '09:00', closeTime: '17:00' }] },
        sunday: { isOpen: false, periods: [] }
    });

    // Seasonal Availability state
    const [seasonalSeasons, setSeasonalSeasons] = useState([]);
    
    // API states
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    // Validation errors state
    const [validationErrors, setValidationErrors] = useState({});

    // Dropdown states
    const [isPriceLevelDropdownOpen, setIsPriceLevelDropdownOpen] = useState(false);
    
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

    // Romanian cities
    const romanianCities = [
        "Bucharest", "Cluj-Napoca", "Timișoara", "Iași", "Constanța", "Craiova", "Brașov", "Galați",
        "Ploiești", "Oradea", "Brăila", "Arad", "Pitești", "Sibiu", "Bacău", "Târgu Mureș",
        "Baia Mare", "Buzău", "Botoșani", "Satu Mare", "Râmnicu Vâlcea", "Drobeta-Turnu Severin",
        "Suceava", "Piatra Neamț", "Târgu Jiu", "Tulcea", "Focșani", "Bistrița", "Reșița",
        "Alba Iulia", "Hunedoara", "Deva", "Zalău", "Sfântu Gheorghe", "Miercurea Ciuc",
        "Călărași", "Giurgiu", "Slobozia", "Vaslui", "Alexandria", "Turda", "Mediaș"
    ];

    // Load categories on component mount
    useEffect(() => {
        if (isOpen) {
            fetchCategories();
        }
    }, [isOpen]);
    
    const fetchCategories = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await getCategory();
            if (response.data.success) {
                const restaurantCategories = response.data.data.categories.filter(
                    cat => cat.type === 'restaurant'
                );
                setCategories(restaurantCategories);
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

    // Travel styles (matching backend)
    const travelStyles = [
        "solo", "couple", "family", "friends"
    ];

    // Price levels (matching backend enum)
    const priceLevels = [
        { value: "economic", label: "Economic" },
        { value: "moderate", label: "Moderate" },
        { value: "luxury", label: "Luxury" }
    ];

    // Validation functions
    const validateName = (value) => {
        const trimmed = value.trim();
        if (!trimmed) return 'Restaurant name is required';
        if (trimmed.length < 2) return 'Restaurant name must be at least 2 characters';
        if (trimmed.length > 200) return 'Restaurant name must not exceed 200 characters';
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
        if (trimmed.length < 5) return 'Address must be at least 5 characters';
        return '';
    };

    const validateAveragePrice = (value) => {
        const trimmed = normalizeText(value || "");
         if (!trimmed) return '';

        // Check if it contains only numbers (and optionally a decimal point)
        if (!/^\d+(\.\d+)?$/.test(trimmed)) {
            return 'Average price must be a number';
        }

        const price = parseFloat(trimmed);
        if (isNaN(price)) return 'Average price must be a valid number';
        if (price < 0) return 'Average price must be a positive number';
        return '';
    };

    const validateRecommendationWeight = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return 'Recommendation weight is required';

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
        const trimmed = normalizeText(value || "");
        if (!trimmed) return '';
        const urlPattern = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
        if (!urlPattern.test(trimmed)) return 'Website must be a valid URL (starting with http:// or https://)';
        return '';
    };

    const validateEmail = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return '';
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(trimmed)) return 'Email must be a valid email address';
        return '';
    };

    const validatePhone = (value) => {
        const trimmed = normalizeText(value || "");
        if (!trimmed) return 'Phone is required';
        
        return '';
    };

    const validateAccessibilityInfo = (value) => {
        const trimmed = value.trim();
        if (trimmed.length > 1000) return 'Accessibility info must not exceed 1000 characters';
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

    // Real-time validation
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

    const handleAveragePriceChange = (value) => {
        setAveragePrice(value);
        const error = validateAveragePrice(value);
        setValidationErrors(prev => ({ ...prev, averagePrice: error }));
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

    const handleEmailChange = (value) => {
        setEmail(value);
        const error = validateEmail(value);
        setValidationErrors(prev => ({ ...prev, email: error }));
    };

    const handlePhoneChange = (value) => {
        setPhone(value);
        const error = validatePhone(value);
        setValidationErrors(prev => ({ ...prev, phone: error }));
    };

    const handleAccessibilityInfoChange = (value) => {
        setAccessibilityInfo(value);
        const error = validateAccessibilityInfo(value);
        setValidationErrors(prev => ({ ...prev, accessibilityInfo: error }));
    };

    const validateGoogleMapUrl = (value) => {
        const trimmed = value.trim();
        if (!trimmed) return 'Google Map URL is required';
        const urlPattern = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
        if (!urlPattern.test(trimmed)) return 'Google Map URL must be a valid URL';
        return '';
    };

    const validateImages = (images) => {
        if (!images || images.length === 0) return 'At least one image is required';
        if (images.length > 8) return 'Maximum 8 images allowed';
        return '';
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
            averagePrice: validateAveragePrice(averagePrice),
            recommendationWeight: validateRecommendationWeight(recommendationWeight),
            website: validateWebsite(website),
            email: validateEmail(email),
            phone: validatePhone(phone),
            accessibilityInfo: validateAccessibilityInfo(accessibilityInfo),
            googleMapUrl: validateGoogleMapUrl(googleMapUrl),
            images: validateImages(selectedImages)
        };

        // Category validation
        if (selectedCategories.length === 0) {
            errors.category = 'At least one category is required';
        }

        // Price level validation
        if (!priceLevel) {
            errors.priceLevel = 'Price level is required';
        }

        // Additional required field validations (use normalized checks)
        if (!normalizeText(shortDescription)) {
            errors.shortDescription = 'Short description is required';
        }
        if (!normalizeText(address)) {
            errors.address = 'Address is required';
        }
        if (!normalizeText(recommendationWeight)) {
            errors.recommendationWeight = 'Recommendation weight is required';
        }
        if (!normalizeText(phone)) {
            errors.phone = 'Phone is required';
        }
        if (!normalizeText(googleMapUrl)) {
            errors.googleMapUrl = 'Google Map URL is required';
        }
        if (selectedTravelStyles.length === 0) {
            errors.travelStyles = 'At least one travel style is required';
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
                file,
                url: URL.createObjectURL(file),
                id: Date.now() + Math.random()
            }));

            setSelectedImages(prev => {
                const newImages = [...prev, ...imageObjects];
                // Clear validation error when images are added
                const error = validateImages(newImages);
                setValidationErrors(prevErrors => ({ ...prevErrors, images: error }));
                return newImages;
            });
        } catch (error) {
            console.error('Error processing images:', error);
            setValidationErrors(prev => ({ ...prev, images: 'Error processing images. Please try again.' }));
        }
    };

    const removeImage = (imageId) => {
        setSelectedImages(prev => {
            const imageToRemove = prev.find(img => img.id === imageId);
            if (imageToRemove && imageToRemove.url.startsWith('blob:')) {
                URL.revokeObjectURL(imageToRemove.url);
            }
            const newImages = prev.filter(img => img.id !== imageId);
            // Update validation error when images are removed
            const error = validateImages(newImages);
            setValidationErrors(prevErrors => ({ ...prevErrors, images: error }));
            return newImages;
        });
    };

    const toggleTravelStyle = (travelStyle) => {
        setSelectedTravelStyles(prev =>
            prev.includes(travelStyle) ? prev.filter(s => s !== travelStyle) : [...prev, travelStyle]
        );
    };

    const toggleCategory = (categoryId) => {
        setSelectedCategories(prev => {
            if (prev.includes(categoryId)) {
                return prev.filter(id => id !== categoryId);
            } else {
                return [...prev, categoryId];
            }
        });
        setValidationErrors(prev => ({ ...prev, category: '' }));
    };

    const handlePriceLevelSelect = (selectedPriceLevel) => {
        setPriceLevel(selectedPriceLevel);
        setIsPriceLevelDropdownOpen(false);
        setValidationErrors(prev => ({ ...prev, priceLevel: '' }));
    };
    
    const parseCoordinates = (coordString) => {
        if (!coordString.trim()) return null;
        
        const coords = coordString.split(',').map(coord => parseFloat(coord.trim()));
        if (coords.length !== 2 || coords.some(isNaN)) {
            throw new Error('Invalid coordinates format. Use: latitude, longitude');
        }
        
        const [lat, lng] = coords;
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            throw new Error('Invalid coordinate values');
        }
        
        return { lat, lng };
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
            // Parse coordinates
            const location = parseCoordinates(coordinates);
            if (!location) {
                throw new Error('Please enter valid coordinates');
            }
            
            // Parse average price
            const avgPrice = averagePrice ? parseFloat(averagePrice) : undefined;
            
            // Parse and validate recommendation weight
            if (!recommendationWeight) {
                throw new Error('Recommendation weight is required');
            }
            const recommendationWeightNum = parseInt(recommendationWeight);
            if (isNaN(recommendationWeightNum) || recommendationWeightNum < 0 || recommendationWeightNum > 5) {
                throw new Error('Recommendation weight must be between 0 and 5');
            }

            // Validate required fields
            if (!shortDescription.trim()) {
                throw new Error('Short description is required');
            }
            if (!address.trim()) {
                throw new Error('Address is required');
            }
            if (!phone.trim()) {
                throw new Error('Phone is required');
            }
            if (!googleMapUrl.trim()) {
                throw new Error('Google Map URL is required');
            }
            if (selectedTravelStyles.length === 0) {
                throw new Error('At least one travel style is required');
            }
            
            // Create FormData for multipart/form-data
            const formData = new FormData();
            
            // Add text fields
            formData.append('name', normalizeText(name));
            formData.append('description', normalizeText(description));
            formData.append('shortDescription', normalizeText(shortDescription));

            // Add category IDs as array
            selectedCategories.forEach(categoryId => {
                formData.append('categories[]', categoryId);
            });
            
            // Add location as GeoJSON Point object
            const locationObject = {
                type: "Point",
                coordinates: [location.lng, location.lat] // [longitude, latitude]
            };
            formData.append('location', JSON.stringify(locationObject));
            
            formData.append('address', normalizeText(address));
            formData.append('priceLevel', priceLevel);
            if (avgPrice !== undefined) formData.append('averagePrice', avgPrice.toString());
            formData.append('recommendationWeight', recommendationWeightNum.toString());
            formData.append('isWheelchairAccessible', isWheelchairAccessible.toString());
            formData.append('requiresReservation', requiresReservation.toString());
            
            if (normalizeText(website)) formData.append('website', normalizeText(website));
            formData.append('phone', normalizeText(phone));
            if (normalizeText(email)) formData.append('email', normalizeText(email));
            formData.append('googleMapUrl', normalizeText(googleMapUrl));
            if (normalizeText(accessibilityInfo)) formData.append('accessibilityInfo', normalizeText(accessibilityInfo));

            // Add travel styles
            selectedTravelStyles.forEach(travelStyle => {
                formData.append('travelStyles[]', travelStyle);
            });

            // Add weekly schedule
            formData.append('weeklySchedule', JSON.stringify(weeklySchedule));

            // Add seasonal availability
            if (seasonalSeasons.length > 0) {
                formData.append('seasonalAvailability', JSON.stringify({ seasons: seasonalSeasons }));
            }

            // Add images
            selectedImages.forEach(imageObj => {
                formData.append('images', imageObj.file);
            });
            
            const response = await createRestaurant(formData);
            
            if (response.data.success) {
                // Reset form
                setName("");
                setDescription("");
                setShortDescription("");
                setSelectedCategories([]);
                setCoordinates("");
                setAddress("");
                setPriceLevel("");
                setAveragePrice("");
                setSelectedTravelStyles(["solo", "couple", "family", "friends"]);
                setRecommendationWeight("");
                setIsWheelchairAccessible(false);
                setRequiresReservation(false);
                setSelectedImages([]);
                setWebsite("");
                setPhone("");
                setEmail("");
                setAccessibilityInfo("");
                setGoogleMapUrl("");
                setWeeklySchedule({
                    monday: { isOpen: true, periods: [{ openTime: '09:00', closeTime: '17:00' }] },
                    tuesday: { isOpen: true, periods: [{ openTime: '09:00', closeTime: '17:00' }] },
                    wednesday: { isOpen: true, periods: [{ openTime: '09:00', closeTime: '17:00' }] },
                    thursday: { isOpen: true, periods: [{ openTime: '09:00', closeTime: '17:00' }] },
                    friday: { isOpen: true, periods: [{ openTime: '09:00', closeTime: '17:00' }] },
                    saturday: { isOpen: true, periods: [{ openTime: '09:00', closeTime: '17:00' }] },
                    sunday: { isOpen: false, periods: [] }
                });
                setSeasonalSeasons([]);
                setValidationErrors({});
                
                onClose();
            } else {
                setError(response.data.message || 'Failed to create restaurant');
            }
        } catch (error) {
            console.error('Error creating restaurant:', error);
            
            // Handle backend validation errors
            if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
                const errorMessages = error.response.data.errors.map(err => err.message).join(', ');
                setError(`Validation failed: ${errorMessages}`);
            } else if (error.response?.data?.message) {
                setError(error.response.data.message);
            } else {
                setError(error.message || 'Failed to create restaurant. Please try again.');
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
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <h2 className="text-2xl font-semibold text-center">Add Restaurant</h2>
                        
                        {/* Error Message */}
                        {error && (
                            <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        {/* Multiple Images Upload */}
                        <div>
                            <p className="mb-1 font-medium">
                                Restaurant Images (VERTICAL IMAGES PREFERABLY) <span className="text-red-500">*</span>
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
                                        {selectedImages.map((image) => (
                                            <div key={image.id} className="relative">
                                                <img
                                                    src={image.url}
                                                    alt="Selected"
                                                    className="w-full h-20 rounded-lg object-cover border border-gray-300"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        removeImage(image.id);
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

                        {/* Basic Information */}
                        <div className="grid grid-cols-1 gap-4">
                            <Input 
                                label="Restaurant Name" 
                                value={name} 
                                setValue={handleNameChange} 
                                required 
                                error={validationErrors.name}
                            />
                        </div>

                        {/* Categories Checkboxes */}
                        <div>
                            <p className="mb-3 font-medium">Categories <span className="text-red-500">*</span></p>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {categories.map((categoryOption) => (
                                    <label
                                        key={categoryOption.id}
                                        className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200 hover:border-gray-300 hover:bg-gray-50 cursor-pointer transition-all"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedCategories.includes(categoryOption.id)}
                                            onChange={() => toggleCategory(categoryOption.id)}
                                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                                        />
                                        <span className="text-sm font-medium text-gray-700 select-none">
                                            {categoryOption.name}
                                        </span>
                                    </label>
                                ))}
                            </div>
                            {selectedCategories.length > 0 && (
                                <p className="mt-2 text-sm text-gray-500">
                                    Selected: {selectedCategories.length} categor{selectedCategories.length === 1 ? 'y' : 'ies'}
                                </p>
                            )}
                            {validationErrors.category && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.category}</p>
                            )}
                        </div>

                        {/* Address and Coordinates */}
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

                        {/* Price Information */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Price Level Dropdown */}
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
                                            {priceLevel ? priceLevels.find(p => p.value === priceLevel)?.label || "Select price level" : "Select price level"}
                                        </span>
                                        <FaChevronDown
                                            className={`transition-transform duration-200 ${isPriceLevelDropdownOpen ? 'rotate-180' : ''}`}
                                        />
                                    </button>
                                    {isPriceLevelDropdownOpen && (
                                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                                            {priceLevels.map((levelOption) => (
                                                <button
                                                    key={levelOption.value}
                                                    type="button"
                                                    onClick={() => handlePriceLevelSelect(levelOption.value)}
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
                                label="Average Price (RON)"
                                value={averagePrice}
                                setValue={handleAveragePriceChange}
                                type="text"
                                error={validationErrors.averagePrice}
                            />
                        </div>

                        {/* Travel Styles - Multi-select */}
                        <div>
                            <p className="mb-1 font-medium">Travel Styles <span className="text-red-500">*</span></p>
                            <div className="grid grid-cols-2 gap-2">
                                {travelStyles.map((style) => (
                                    <div key={style} className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={selectedTravelStyles.includes(style)}
                                            onChange={() => toggleTravelStyle(style)}
                                            className="w-4 h-4 text-black bg-gray-100 border-gray-300 rounded focus:ring-2 focus:ring-black"
                                        />
                                        <label className="text-sm capitalize">{style}</label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Recommendation Weight */}
                        <Input
                            label="Recommendation Weight (0-5)"
                            value={recommendationWeight}
                            setValue={handleRecommendationWeightChange}
                            type="text"
                            required
                            error={validationErrors.recommendationWeight}
                        />

                        {/* Contact Information */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input 
                                label="Website" 
                                value={website} 
                                setValue={handleWebsiteChange} 
                                type="url" 
                                error={validationErrors.website}
                                placeholder="https://example.com"
                            />
                            <Input
                                label="Phone"
                                value={phone}
                                setValue={handlePhoneChange}
                                type="tel"
                                required
                                error={validationErrors.phone}
                                placeholder="Enter phone number"
                            />

                            <Input
                                label="Google Map URL"
                                value={googleMapUrl}
                                setValue={handleGoogleMapUrlChange}
                                type="url"
                                placeholder="https://maps.google.com/..."
                                required
                                error={validationErrors.googleMapUrl}
                            />
                            <Input 
                                label="Email" 
                                value={email} 
                                setValue={handleEmailChange} 
                                type="email" 
                                error={validationErrors.email}
                                placeholder="restaurant@example.com"
                            />
                        </div>

                        {/* Weekly Schedule */}
                        <WeeklyScheduleEditor schedule={weeklySchedule} setSchedule={setWeeklySchedule} />

                        {/* Seasonal Availability */}
                        <SeasonalAvailabilityEditor seasons={seasonalSeasons} setSeasons={setSeasonalSeasons} />
                        
                        {/* Accessibility Information */}
                        {/* <div>
                            <p className="mb-1 font-medium">Accessibility Information</p>
                            <textarea
                                placeholder="Describe accessibility features (optional, max 1000 characters)"
                                value={accessibilityInfo}
                                onChange={(e) => handleAccessibilityInfoChange(e.target.value)}
                                rows={2}
                                className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                    validationErrors.accessibilityInfo ? 'border-red-500' : 'border-gray-300'
                                }`}
                                maxLength={1000}
                            />
                            {validationErrors.accessibilityInfo && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.accessibilityInfo}</p>
                            )}
                            <p className="text-gray-500 text-sm mt-1">
                                {accessibilityInfo.length}/1000 characters
                            </p>
                        </div> */}

                        <div>
                            <p className="mb-1 font-medium">Short Description <span className="text-red-500">*</span></p>
                            <textarea
                                placeholder="Enter short restaurant description (optional, max 500 characters)"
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
                                placeholder="Enter restaurant description (minimum 10 characters)"
                                value={description}
                                onChange={(e) => handleDescriptionChange(e.target.value)}
                                rows={3}
                                className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                    validationErrors.description ? 'border-red-500' : 'border-gray-300'
                                }`}
                                minLength={10}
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

                        {/* Checkboxes */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    id="requiresReservation"
                                    checked={requiresReservation}
                                    onChange={(e) => setRequiresReservation(e.target.checked)}
                                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                                />
                                <label htmlFor="requiresReservation" className="font-medium">
                                    Requires Reservation
                                </label>
                            </div>

                            <div className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    id="wheelchairAccessible"
                                    checked={isWheelchairAccessible}
                                    onChange={(e) => setIsWheelchairAccessible(e.target.checked)}
                                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                                />
                                <label htmlFor="wheelchairAccessible" className="font-medium">
                                    Wheelchair Accessible
                                </label>
                            </div>
                        </div>

                        {/* Action Buttons */}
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
                                disabled={submitting}
                                className="w-1/2 py-3 rounded-lg bg-black text-white hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {submitting ? 'Adding...' : 'Add Restaurant'}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </motion.div>
    );
}

function Input({ label, value, setValue, type = "text", required = false, readonly = false, placeholder = "", min, max, step, error }) {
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
                placeholder={placeholder}
                min={min}
                max={max}
                step={step}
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

// Weekly Schedule Editor Component
function WeeklyScheduleEditor({ schedule, setSchedule }) {
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

    const toggleDayOpen = (day) => {
        setSchedule(prev => ({
            ...prev,
            [day]: {
                ...prev[day],
                isOpen: !prev[day].isOpen,
                periods: !prev[day].isOpen ? [{ openTime: '09:00', closeTime: '17:00' }] : []
            }
        }));
    };

    const updatePeriod = (day, periodIndex, field, value) => {
        setSchedule(prev => ({
            ...prev,
            [day]: {
                ...prev[day],
                periods: prev[day].periods.map((period, idx) =>
                    idx === periodIndex ? { ...period, [field]: value } : period
                )
            }
        }));
    };

    return (
        <div className="space-y-3">
            <p className="mb-2 font-medium">Weekly Schedule</p>
            {days.map(day => (
                <div key={day} className="border border-gray-300 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                        <input
                            type="checkbox"
                            checked={schedule[day].isOpen}
                            onChange={() => toggleDayOpen(day)}
                            className="w-4 h-4 text-black bg-gray-100 border-gray-300 rounded focus:ring-2 focus:ring-black"
                        />
                        <label className="font-medium capitalize">{day}</label>
                    </div>
                    {schedule[day].isOpen && schedule[day].periods.length > 0 && (
                        <div className="flex items-center gap-2 mt-2">
                            <input
                                type="time"
                                value={schedule[day].periods[0].openTime}
                                onChange={(e) => updatePeriod(day, 0, 'openTime', e.target.value)}
                                className="py-2 px-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black"
                            />
                            <span>to</span>
                            <input
                                type="time"
                                value={schedule[day].periods[0].closeTime}
                                onChange={(e) => updatePeriod(day, 0, 'closeTime', e.target.value)}
                                className="py-2 px-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black"
                            />
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}

// Seasonal Availability Editor Component
function SeasonalAvailabilityEditor({ seasons, setSeasons }) {
    const availableSeasons = ['spring', 'summer', 'autumn', 'winter'];

    const toggleSeason = (season) => {
        setSeasons(prev =>
            prev.includes(season)
                ? prev.filter(s => s !== season)
                : [...prev, season]
        );
    };

    return (
        <div>
            <p className="mb-2 font-medium">Seasonal Availability (Optional)</p>
            <div className="grid grid-cols-2 gap-2">
                {availableSeasons.map(season => (
                    <div key={season} className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={seasons.includes(season)}
                            onChange={() => toggleSeason(season)}
                            className="w-4 h-4 text-black bg-gray-100 border-gray-300 rounded focus:ring-2 focus:ring-black"
                        />
                        <label className="text-sm capitalize">{season}</label>
                    </div>
                ))}
            </div>
            <p className="text-xs text-gray-500 mt-1">
                Leave unchecked if available year-round
            </p>
        </div>
    );
}

AddRestaurantModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
};

export default AddRestaurantModal;