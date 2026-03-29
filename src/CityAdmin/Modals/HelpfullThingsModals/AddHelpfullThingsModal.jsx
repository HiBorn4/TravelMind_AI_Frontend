import React, { useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import { FaChevronDown, FaPlus, FaTrash } from "react-icons/fa";
import Upload from "./../assets/Upload.png";
import { createHelpfulThing } from '../../../API/cityAdminService';
import { getCategory } from '../../../API/sAdminService';
import imageCompression from 'browser-image-compression';

function AddHelpfullThingsModal({ isOpen, onClose }) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [contactInfo, setContactInfo] = useState("");
    const [category, setCategory] = useState("");
    const [coordinates, setCoordinates] = useState("");
    const [address, setAddress] = useState("");
    const [selectedImages, setSelectedImages] = useState([]);
    const [externalLinks, setExternalLinks] = useState([""]);
    
    // API states
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [validationErrors, setValidationErrors] = useState({});
    
    // Dropdown states
    const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
    
    const fileInputRef = useRef(null);

    // Load categories when modal opens
    useEffect(() => {
        if (isOpen) {
            fetchCategories();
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
                const helpfulThingsCategories = response.data.data.categories.filter(
                    cat => cat.type === 'helpful_thing'
                );
                setCategories(helpfulThingsCategories);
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

    const resetForm = () => {
        setTitle("");
        setDescription("");
        setContactInfo("");
        setCategory("");
        setCoordinates("");
        setAddress("");
        setSelectedImages([]);
        setExternalLinks([""]);
        setError('');
        setValidationErrors({});
    };

    // Validation functions
    const validateTitle = (value) => {
        const trimmed = value.trim();
        if (!trimmed) return 'Title is required';
        return '';
    };

    const validateDescription = (value) => {
        const trimmed = value.trim();
        if (!trimmed) return 'Description is required';
        return '';
    };

    const validateContactInfo = (value) => {
        const trimmed = value.trim();
        if (trimmed.length > 255) return 'Contact info must not exceed 255 characters';
        return '';
    };

    const validateAddress = (value) => {
        const trimmed = value.trim();
        if (trimmed.length > 500) return 'Address must not exceed 500 characters';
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

    const validateExternalLinks = (links) => {
        const errors = [];
        links.forEach((link, index) => {
            const trimmed = link.trim();
            if (trimmed) {
                const urlPattern = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
                if (!urlPattern.test(trimmed)) {
                    errors[index] = 'Please enter a valid URL (starting with http:// or https://)';
                }
            }
        });
        return errors;
    };

    // Real-time validation handlers
    const handleTitleChange = (value) => {
        setTitle(value);
        const error = validateTitle(value);
        setValidationErrors(prev => ({ ...prev, title: error }));
    };

    const handleDescriptionChange = (value) => {
        setDescription(value);
        const error = validateDescription(value);
        setValidationErrors(prev => ({ ...prev, description: error }));
    };

    const handleContactInfoChange = (value) => {
        setContactInfo(value);
        const error = validateContactInfo(value);
        setValidationErrors(prev => ({ ...prev, contactInfo: error }));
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

    const handleExternalLinkChange = (index, value) => {
        const newLinks = [...externalLinks];
        newLinks[index] = value;
        setExternalLinks(newLinks);
        
        // Validate this specific link
        const linkErrors = { ...validationErrors.externalLinks || {} };
        const trimmed = value.trim();
        if (trimmed) {
            const urlPattern = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
            if (!urlPattern.test(trimmed)) {
                linkErrors[index] = 'Please enter a valid URL (starting with http:// or https://)';
            } else {
                delete linkErrors[index];
            }
        } else {
            delete linkErrors[index];
        }
        
        setValidationErrors(prev => ({ ...prev, externalLinks: linkErrors }));
    };

    // Validate all fields
    const validateAllFields = () => {
        const errors = {
            title: validateTitle(title),
            description: validateDescription(description),
            contactInfo: validateContactInfo(contactInfo),
            address: validateAddress(address),
            coordinates: validateCoordinates(coordinates),
            externalLinks: validateExternalLinks(externalLinks)
        };

        // Category validation
        if (!category) {
            errors.category = 'Category is required';
        }

        setValidationErrors(errors);
        
        // Check if there are any errors
        const hasErrors = errors.title || errors.description || errors.contactInfo || 
                         errors.address || errors.coordinates || errors.category ||
                         Object.keys(errors.externalLinks || {}).length > 0;
        
        return !hasErrors;
    };

    const parseCoordinates = (coordString) => {
        if (!coordString.trim()) return null;
        
        const parts = coordString.split(',').map(part => part.trim());
        if (parts.length !== 2) {
            throw new Error('Coordinates must be in format: latitude, longitude');
        }
        const latitude = parseFloat(parts[0]);
        const longitude = parseFloat(parts[1]);
        if (isNaN(latitude) || isNaN(longitude)) {
            throw new Error('Invalid coordinate values');
        }
        return { lat: latitude, lng: longitude };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateAllFields()) {
            setError('Please fix the validation errors before submitting');
            return;
        }

        setSubmitting(true);
        setError('');

        try {
            const formData = new FormData();
            formData.append('title', title.trim());
            formData.append('description', description.trim());
            if (contactInfo.trim()) formData.append('contactInfo', contactInfo.trim());
            formData.append('categoryId', category);
            if (address.trim()) formData.append('address', address.trim());
            
            // Add location if coordinates provided
            if (coordinates.trim()) {
                const location = parseCoordinates(coordinates);
                const locationObject = {
                    type: "Point",
                    coordinates: [location.lng, location.lat]
                };
                formData.append('location', JSON.stringify(locationObject));
            }

            // Add images
            selectedImages.forEach(image => {
                if (image.file) {
                    formData.append('images', image.file);
                }
            });

            // Add external links (filter out empty ones)
            const validLinks = externalLinks.filter(link => link.trim());
            validLinks.forEach(link => {
                formData.append('externalLinks[]', link.trim());
            });

            const response = await createHelpfulThing(formData);
            
            if (response.data.success) {
                onClose();
            } else {
                setError(response.data.message || 'Failed to create helpful thing');
            }
        } catch (error) {
            console.error('Error creating helpful thing:', error);
            if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
                const errorMessages = error.response.data.errors.map(err => err.message).join(', ');
                setError(`Validation failed: ${errorMessages}`);
            } else if (error.response?.data?.message) {
                setError(error.response.data.message);
            } else {
                setError(error.message || 'Failed to create helpful thing. Please try again.');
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
            if (selectedImages.length + files.length > 5) {
                setValidationErrors(prev => ({
                    ...prev,
                    images: `Maximum 5 images allowed. You can add ${5 - selectedImages.length} more image(s).`
                }));
                return;
            }

            const options = {
                maxSizeMB: 1,
                maxWidthOrHeight: 1920,
                useWebWorker: true
            };

            try {
                const compressedImages = await Promise.all(
                    files.map(async (file, index) => {
                        try {
                            const compressedFile = await imageCompression(file, options);
                            return {
                                id: Date.now() + index,
                                url: URL.createObjectURL(compressedFile),
                                file: compressedFile
                            };
                        } catch (error) {
                            console.error('Error compressing image:', error);
                            // If compression fails, use original file
                            return {
                                id: Date.now() + index,
                                url: URL.createObjectURL(file),
                                file: file
                            };
                        }
                    })
                );

                setSelectedImages(prev => [...prev, ...compressedImages]);
                // Clear image error if any
                setValidationErrors(prev => ({ ...prev, images: '' }));
            } catch (error) {
                console.error('Error processing images:', error);
                setError('Failed to process images. Please try again.');
            }
        }
    };

    const removeImage = (imageId) => {
        setSelectedImages(prev => prev.filter(img => img.id !== imageId));
    };

    const handleCategorySelect = (selectedCategory) => {
        setCategory(selectedCategory);
        setIsCategoryDropdownOpen(false);
        setValidationErrors(prev => ({ ...prev, category: '' }));
    };

    const addExternalLink = () => {
        setExternalLinks(prev => [...prev, ""]);
    };

    const removeExternalLink = (index) => {
        setExternalLinks(prev => prev.filter((_, i) => i !== index));
        // Remove validation error for this link
        const linkErrors = { ...validationErrors.externalLinks || {} };
        delete linkErrors[index];
        // Reindex remaining errors
        const reindexedErrors = {};
        Object.keys(linkErrors).forEach(key => {
            const oldIndex = parseInt(key);
            if (oldIndex > index) {
                reindexedErrors[oldIndex - 1] = linkErrors[key];
            } else {
                reindexedErrors[key] = linkErrors[key];
            }
        });
        setValidationErrors(prev => ({ ...prev, externalLinks: reindexedErrors }));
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
                        <h2 className="text-2xl font-semibold text-center">Add Helpful Thing</h2>
                        
                        {/* Error Message */}
                        {error && (
                            <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        {/* Multiple Images Upload */}
                        {/* <div>
                            <p className="mb-1 font-medium">Images ({selectedImages.length}/5) <span className="text-gray-400 text-sm">(Max 5 images)</span></p>
                            <div
                                onClick={handleFileUpload}
                                className="py-8 px-4 border-2 border-dashed border-gray-300 rounded-xl text-center cursor-pointer hover:border-gray-600"
                            >
                                <div className="flex flex-col items-center">
                                    <img src={Upload} alt="Upload" className="w-12 h-12 mb-2" />
                                    <p className="text-gray-400">Click to upload images</p>
                                </div>
                            </div>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept="image/*"
                                multiple
                                className="hidden"
                            />
                            {validationErrors.images && (
                                <p className="mt-1 text-sm text-red-600">{validationErrors.images}</p>
                            )}
                            {/* Display selected images below upload area */}
                            {selectedImages.length > 0 && (
                                <div className="mt-4 grid grid-cols-3 gap-3">
                                    {selectedImages.map((image) => (
                                        <div key={image.id} className="relative">
                                            <img
                                                src={image.url}
                                                alt={`Selected`}
                                                className="w-full h-24 rounded-lg object-cover border border-gray-300"
                                            />
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    removeImage(image.id);
                                                }}
                                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 text-sm flex items-center justify-center hover:bg-red-600"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        {/* </div> */} 

                        {/* Basic Information */}
                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <p className="mb-1 font-medium">Title <span className="text-red-500">*</span></p>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => handleTitleChange(e.target.value)}
                                    className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                        validationErrors.title ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-black'
                                    }`}
                                    placeholder="Enter title"
                                    required
                                />
                                {validationErrors.title && (
                                    <p className="mt-1 text-sm text-red-600">{validationErrors.title}</p>
                                )}
                            </div>
                        </div>

                        {/* Category Dropdown */}
                        <div>
                            <p className="mb-1 font-medium">Category <span className="text-red-500">*</span></p>
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
                                    className={`w-full py-3 px-4 rounded-xl border shadow-sm text-left flex justify-between items-center bg-white focus:outline-none focus:ring-2 ${
                                        validationErrors.category ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-black'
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
                                                    category === cat.id ? "bg-gray-100 font-medium" : ""
                                                }`}
                                            >
                                                {cat.name}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                            {validationErrors.category && (
                                <p className="mt-1 text-sm text-red-600">{validationErrors.category}</p>
                            )}
                        </div>

                        {/* Description */}
                        <div>
                            <p className="mb-1 font-medium">Description <span className="text-red-500">*</span></p>
                            <textarea
                                value={description}
                                onChange={(e) => handleDescriptionChange(e.target.value)}
                                rows={4}
                                className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 resize-none ${
                                    validationErrors.description ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-black'
                                }`}
                                placeholder="Enter detailed description"
                                required
                            />
                            {validationErrors.description && (
                                <p className="mt-1 text-sm text-red-600">{validationErrors.description}</p>
                            )}
                        </div>

                        {/* Contact Info */}
                        <div>
                            <p className="mb-1 font-medium">Contact Information</p>
                            <input
                                type="text"
                                value={contactInfo}
                                onChange={(e) => handleContactInfoChange(e.target.value)}
                                className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                    validationErrors.contactInfo ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-black'
                                }`}
                                placeholder="Enter contact information (max 255 characters)"
                                maxLength={255}
                            />
                            {validationErrors.contactInfo && (
                                <p className="mt-1 text-sm text-red-600">{validationErrors.contactInfo}</p>
                            )}
                            <p className="text-gray-500 text-sm mt-1">
                                {contactInfo.length}/255 characters
                            </p>
                        </div>

                        {/* Address and Coordinates */}
                        <div>
                            <p className="mb-1 font-medium">Address</p>
                            <input
                                type="text"
                                value={address}
                                onChange={(e) => handleAddressChange(e.target.value)}
                                className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                    validationErrors.address ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-black'
                                }`}
                                placeholder="Enter address (max 500 characters)"
                                maxLength={500}
                            />
                            {validationErrors.address && (
                                <p className="mt-1 text-sm text-red-600">{validationErrors.address}</p>
                            )}
                            <p className="text-gray-500 text-sm mt-1">
                                {address.length}/500 characters
                            </p>
                        </div>

                        <div>
                            <p className="mb-1 font-medium">Coordinates (latitude, longitude)</p>
                            <input
                                type="text"
                                value={coordinates}
                                onChange={(e) => handleCoordinatesChange(e.target.value)}
                                className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                    validationErrors.coordinates ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-black'
                                }`}
                                placeholder="e.g., 44.4268, 26.1025"
                            />
                            {validationErrors.coordinates && (
                                <p className="mt-1 text-sm text-red-600">{validationErrors.coordinates}</p>
                            )}
                        </div>

                        {/* External Links */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <p className="font-medium">External Links</p>
                                <button
                                    type="button"
                                    onClick={addExternalLink}
                                    className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm"
                                >
                                    <FaPlus className="w-3 h-3" />
                                    Add Link
                                </button>
                            </div>
                            {externalLinks.map((link, index) => (
                                <div key={index} className="flex gap-2 mb-2">
                                    <div className="flex-1">
                                        <input
                                            type="url"
                                            value={link}
                                            onChange={(e) => handleExternalLinkChange(index, e.target.value)}
                                            className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:outline-none focus:ring-2 ${
                                                validationErrors.externalLinks?.[index] ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-black'
                                            }`}
                                            placeholder="https://example.com"
                                        />
                                        {validationErrors.externalLinks?.[index] && (
                                            <p className="mt-1 text-sm text-red-600">{validationErrors.externalLinks[index]}</p>
                                        )}
                                    </div>
                                    {externalLinks.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeExternalLink(index)}
                                            className="p-3 text-red-600 hover:text-red-700 rounded-xl border border-gray-300 hover:bg-red-50"
                                        >
                                            <FaTrash className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Submit Buttons */}
                        <div className="flex gap-4 mt-6">
                            <button
                                type="button"
                                onClick={onClose}
                                className="w-1/2 py-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                                disabled={submitting}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-1/2 py-3 rounded-lg bg-black text-white hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {submitting ? 'Adding...' : 'Add Helpful Thing'}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </motion.div>
    );
}

AddHelpfullThingsModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
};

export default AddHelpfullThingsModal;