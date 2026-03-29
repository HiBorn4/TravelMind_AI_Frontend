import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Camera, Upload, X, Calendar, MapPin, Trash2, Map, Heart, Users, Star, Crown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getMyCity, updateMyCity } from '../../../API/cityAdminService';

const MyCity = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        bestMonthsToVisit: []
    });
    const [newImage, setNewImage] = useState(null);
    const [existingImage, setExistingImage] = useState(null);
    const [shouldDeleteExisting, setShouldDeleteExisting] = useState(false);
    const [dragActive, setDragActive] = useState(false);

    // API states
    const [cityData, setCityData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState('');

    // UI states - removed dropdown since we're using boxes now

    // Constants
    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    // Fetch city data on component mount
    useEffect(() => {
        fetchMyCity();
    }, []);

    const fetchMyCity = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await getMyCity();
            if (response.data.success) {
                const city = response.data.data.city;
                setCityData(city);
                setFormData({
                    name: city.name,
                    description: city.description || '',
                    bestMonthsToVisit: city.bestMonthsToVisit || []
                });

                // Handle existing image if any
                if (city.image && Array.isArray(city.image) && city.image.length > 0) {
                    setExistingImage({
                        id: `city-image-0`,
                        url: city.image[0],
                        name: `${city.name} Image`,
                        isExisting: true
                    });
                } else {
                    setExistingImage(null);
                }

                // Reset states when fetching fresh data
                setShouldDeleteExisting(false);
                setNewImage(null);
            } else {
                setError(response.data.message || 'Failed to fetch city data');
            }
        } catch (error) {
            console.error('Error fetching city data:', error);
            setError('Failed to fetch city data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleImageUpload = (files) => {
        const file = files[0]; // Only take the first file
        if (file) {
            const uploadedImage = {
                id: Date.now() + Math.random(),
                file,
                url: URL.createObjectURL(file),
                name: file.name,
                isNew: true
            };
            setNewImage(uploadedImage);
            console.log('New image selected:', file.name);
        }
    };

    const handleFileSelect = (e) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            handleImageUpload(files);
            // Reset the input so the same files can be selected again if needed
            e.target.value = '';
        }
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleImageUpload(e.dataTransfer.files);
        }
    };

    const removeNewImage = () => {
        if (newImage && newImage.url.startsWith('blob:')) {
            URL.revokeObjectURL(newImage.url);
        }
        setNewImage(null);
    };

    const removeExistingImage = () => {
        if (existingImage) {
            console.log('Marking image for deletion:', existingImage.url);
            setShouldDeleteExisting(true);
            setExistingImage(null);
        }
    };

    const handleMonthToggle = (month) => {
        setFormData(prev => {
            // Check if month is already selected (case-insensitive)
            const isAlreadySelected = prev.bestMonthsToVisit.some(m =>
                m.toLowerCase() === month.toLowerCase()
            );

            if (isAlreadySelected) {
                // Remove the month (find the exact match to remove)
                return {
                    ...prev,
                    bestMonthsToVisit: prev.bestMonthsToVisit.filter(m =>
                        m.toLowerCase() !== month.toLowerCase()
                    )
                };
            } else {
                // Add the month (use the capitalized version for consistency)
                return {
                    ...prev,
                    bestMonthsToVisit: [...prev.bestMonthsToVisit, month]
                };
            }
        });
    };


    const handleViewCityMap = () => {
        // Get city coordinates based on city name or use default
        const getCityCoordinates = (cityName) => {
            const cityCoords = {
                "Bucharest": { lat: 44.4268, lon: 26.1025 },
                "Cluj-Napoca": { lat: 46.7712, lon: 23.6236 },
                "Timișoara": { lat: 45.7489, lon: 21.2087 },
                "Iași": { lat: 47.1585, lon: 27.6014 },
                "Constanța": { lat: 44.1598, lon: 28.6348 },
                "Brașov": { lat: 45.6427, lon: 25.5887 }
            };
            return cityCoords[cityName] || { lat: 44.4268, lon: 26.1025 }; // Default to Bucharest
        };

        const cityName = cityData?.name || formData.name || 'Unknown City';
        const location = cityData?.location || getCityCoordinates(cityName);

        navigate('/cityAdmin/CityMap', {
            state: {
                city: {
                    name: cityName,
                    location: {
                        lat: location.lat || location.latitude || 44.4268,
                        lon: location.lon || location.lng || location.longitude || 26.1025
                    }
                }
            }
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!cityData) return;

        setUpdating(true);
        setError('');

        try {
            // Create FormData for multipart/form-data
            const formDataToSend = new FormData();

            // Add text fields
            formDataToSend.append('description', formData.description.trim());

            // Add bestMonthsToVisit as individual array items
            formData.bestMonthsToVisit.forEach((month) => {
                formDataToSend.append('bestMonthsToVisit[]', month);
            });

            // Add new image if selected
            if (newImage) {
                formDataToSend.append('images', newImage.file);
            }

            // Mark existing image for deletion if user removed it or selected new one
            if (shouldDeleteExisting || (existingImage && newImage)) {
                const imagesToDelete = existingImage ? [existingImage.url] : [];
                if (imagesToDelete.length > 0) {
                    console.log('Sending deleted images to API:', imagesToDelete);
                    formDataToSend.append('deleteImages', JSON.stringify(imagesToDelete));
                }
            }

            // Debug: Log what we're sending
            console.log('Form data being sent:');
            for (let pair of formDataToSend.entries()) {
                console.log(pair[0] + ': ' + pair[1]);
            }

            const response = await updateMyCity(cityData.id, formDataToSend);

            if (response.data.success) {
                console.log('City updated successfully:', response.data);
                // Refresh city data
                await fetchMyCity();
                // Clear states after successful update
                setNewImage(null);
                setShouldDeleteExisting(false);
            } else {
                setError(response.data.message || 'Failed to update city');
            }
        } catch (error) {
            console.error('Error updating city:', error);
            setError(error.response?.data?.message || 'Failed to update city. Please try again.');
        } finally {
            setUpdating(false);
        }
    };

    // Get current image for display
    const currentImage = newImage || existingImage;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:ml-[290px] p-4 lg:p-6 bg-transparent min-h-screen"
        >
            <div className=" mx-auto">
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                    {/* Header */}
                    <div className="bg-[#000] p-6 text-white">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold">
                                    {loading ? 'Loading...' : formData.name || 'My City'}
                                </h1>
                                <p className="text-teal-100 mt-1">Manage your city information</p>
                            </div>
                            {!loading && cityData && (
                                <motion.button
                                    onClick={handleViewCityMap}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-all duration-200 backdrop-blur-sm border border-white/20"
                                >
                                    <Map size={20} />
                                    <span className="font-medium">View City Map</span>
                                </motion.button>
                            )}
                        </div>
                    </div>

                    {/* City Card Preview */}
                    {!loading && cityData && (
                        <div className="px-4  pt-6 pb-2">
                            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
                                <Star size={24} />
                                City Preview
                            </h2>
                            <div className="max-w-md mx-auto">
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6, delay: 0.15 }}
                                    whileHover={{ y: -8, scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="relative rounded-3xl shadow-2xl overflow-visible group cursor-pointer"
                                    style={{ borderRadius: 32 }}
                                >
                                    {/* Outer pale frame (matches light border seen in pic) */}
                                    <div className="absolute -inset-0.5 rounded-3xl bg-gradient-to-b from-sky-100 to-white/60 pointer-events-none" style={{ filter: 'blur(.5px)' }} />

                                    {/* Image container with large rounded corners */}
                                    <div className="relative rounded-3xl overflow-hidden bg-slate-300 aspect-[5/3]">
                                        <img
                                            src={currentImage?.url || "/mnt/data/5c51e084-91ae-4843-ae8a-9bb6e11264bc.png"}
                                            alt={formData.name || "Destination"}
                                            className="w-full h-full object-fill transition-transform duration-700 group-hover:scale-110"
                                        />

                                        {/* Decorative top-right white circular "blob" with heart */}
                                        <div
                                            className="absolute"
                                            style={{
                                                top: 18,
                                                right: 18,
                                                width: 42,
                                                height: 42,
                                                borderRadius: 9999,
                                                background: 'rgba(255,255,255,0.92)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                boxShadow: '0 8px 20px rgba(8,20,30,0.12)',
                                            }}
                                        >
                                            <Heart size={26} className="text-slate-700" />
                                        </div>

                                        {/* large bottom frosted card (left aligned, big radius) */}
                                        <div
                                            className="absolute left-4 right-4 bottom-4"
                                        >
                                            <div
                                                className="relative rounded-[24px] px-4 py-4 border border-white/25"
                                                style={{
                                                    background: 'linear-gradient(90deg, rgba(255,255,255,0.06), rgba(255,255,255,0.12))',
                                                    backdropFilter: 'blur(14px)',
                                                    WebkitBackdropFilter: 'blur(14px)',
                                                    boxShadow: '0 10px 30px rgba(2,6,23,0.18)',
                                                    overflow: 'hidden',
                                                }}
                                            >
                                                {/* bright blur bloom in center-right (to match the photo's soft blur spot) */}
                                                <div
                                                    style={{
                                                        position: 'absolute',
                                                        right: '12%',
                                                        top: 6,
                                                        width: 160,
                                                        height: 60,
                                                        borderRadius: 28,
                                                        background: 'rgba(255,255,255,0.55)',
                                                        filter: 'blur(22px)',
                                                        transform: 'translateX(10px)',
                                                        pointerEvents: 'none',
                                                    }}
                                                />

                                                {/* Title */}
                                                <h3 className="text-white text-2xl  leading-tight relative z-10">
                                                    {`${formData.name} - Romania`  || 'Borșa — Romania'}
                                                </h3>

                                                {/* chips row */}
                                                <div className="mt-2 flex items-start gap-3 text-white relative z-10 flex-wrap">
                                                    <div className="flex items-center gap-2 rounded-full  ">
                                                        <Calendar size={16} />
                                                        <span className="text-sm font-medium">5 Days</span>
                                                    </div>

                                                    <div className="flex items-center gap-2 rounded-full  ">
                                                        <Users size={16} />
                                                        <span className="text-sm font-medium">Couple</span>
                                                    </div>

                                                    <div className="flex items-center gap-2 rounded-full ">
                                                        <Crown size={16} />
                                                        <span className="text-sm font-medium">Luxury</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* subtle overall top-to-bottom overlay for better contrast */}
                                        <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.45), rgba(0,0,0,0.05))' }} />
                                    </div>
                                </motion.div>
                            </div>


                        </div>
                    )}

                    {/* Error Message */}
                    {error && (
                        <div className="mx-6 mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                            {error}
                        </div>
                    )}

                    {/* Loading State - Skeleton */}
                    {loading ? (
                        <div className="animate-pulse">
                            {/* City Card Preview Skeleton */}
                            <div className="px-4 sm:px-6 pt-6 pb-2">
                                <div className="h-7 w-40 bg-gray-200 rounded mb-6"></div>
                                <div className="max-w-lg mx-auto">
                                    <div className="relative overflow-hidden rounded-3xl aspect-[4/3] bg-gray-200">
                                        {/* Image placeholder */}
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 space-y-8">
                                {/* City Images Section Skeleton */}
                                <div>
                                    <div className="h-6 w-48 bg-gray-200 rounded mb-4"></div>

                                    {/* Upload Area Skeleton */}
                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 bg-gray-50">
                                        <div className="mx-auto w-12 h-12 bg-gray-200 rounded-full mb-4"></div>
                                        <div className="h-5 w-64 bg-gray-200 rounded mx-auto mb-2"></div>
                                        <div className="h-4 w-80 bg-gray-200 rounded mx-auto"></div>
                                    </div>
                                </div>

                                {/* City Information Form Skeleton */}
                                <div className="space-y-6">
                                    <div className="h-6 w-48 bg-gray-200 rounded"></div>

                                    {/* Description Skeleton */}
                                    <div>
                                        <div className="h-4 w-24 bg-gray-200 rounded mb-2"></div>
                                        <div className="w-full h-24 bg-gray-200 rounded-lg"></div>
                                    </div>

                                    {/* Best Months Skeleton */}
                                    <div>
                                        <div className="h-4 w-40 bg-gray-200 rounded mb-3"></div>
                                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 sm:gap-3">
                                            {[...Array(12)].map((_, i) => (
                                                <div key={i} className="h-10 bg-gray-200 rounded-lg"></div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Submit Button Skeleton */}
                                <div className="flex justify-end pt-6 border-t border-gray-200">
                                    <div className="h-12 w-56 bg-gray-200 rounded-lg"></div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="p-6 space-y-8">
                            {/* City Images Section */}
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <Camera size={24} />
                                    City Image {currentImage && <span className="text-sm font-normal text-green-600">(1 selected)</span>}
                                </h2>
                                {currentImage && (
                                    <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                                        <p className="text-sm text-amber-800">
                                            <strong>⚠️ Note:</strong> Only one image per city is allowed. Uploading a new image will replace the current one.
                                        </p>
                                    </div>
                                )}

                                {/* Upload Area */}
                                <div
                                    className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${dragActive
                                            ? 'border-[#000] bg-teal-50'
                                            : 'border-gray-300 hover:border-[#000]'
                                        }`}
                                    onDragEnter={handleDrag}
                                    onDragLeave={handleDrag}
                                    onDragOver={handleDrag}
                                    onDrop={handleDrop}
                                >
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileSelect}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    />
                                    <Upload size={48} className="mx-auto mb-4 text-gray-400" />
                                    <p className="text-lg font-medium text-gray-700 mb-2">
                                        {currentImage ? 'Replace city image' : 'Drop city image here or click to browse'}
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        {currentImage
                                            ? 'Select a new image to replace the current one.'
                                            : 'Support: JPG, PNG, WEBP (Max: 10MB each). Only one image per city.'}
                                    </p>
                                </div>

                                {/* Image Display */}
                                {currentImage && (
                                    <div className="mt-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-lg font-medium text-gray-700">
                                                Current City Image
                                            </h3>
                                            <div className="text-sm text-gray-500">
                                                <span className={currentImage.isExisting ? 'text-blue-600' : 'text-green-600'}>
                                                    {currentImage.isExisting ? 'Current image' : 'New image selected'}
                                                </span>
                                            </div>
                                        </div>

                                        <motion.div
                                            initial={{ scale: 0, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            transition={{ duration: 0.3 }}
                                            className="relative group aspect-video bg-gray-100 rounded-lg overflow-hidden max-w-md mx-auto"
                                        >
                                            <img
                                                src={currentImage.url}
                                                alt={currentImage.name}
                                                className="w-full h-full object-cover"
                                            />

                                            {/* Image Type Badge */}
                                            <div className={`absolute top-2 left-2 px-2 py-1 rounded-full text-xs font-medium ${currentImage.isExisting
                                                    ? 'bg-blue-100 text-blue-800'
                                                    : 'bg-green-100 text-green-800'
                                                }`}>
                                                {currentImage.isExisting ? 'Current' : 'New'}
                                            </div>

                                            {/* Delete Button */}
                                            <button
                                                type="button"
                                                onClick={() => currentImage.isExisting ? removeExistingImage() : removeNewImage()}
                                                className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-lg"
                                            >
                                                <Trash2 size={14} />
                                            </button>

                                            {/* Image Name */}
                                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent text-white p-2">
                                                <p className="text-xs truncate font-medium">{currentImage.name}</p>
                                            </div>
                                        </motion.div>
                                    </div>
                                )}
                            </div>

                            {/* City Information Form */}
                            <div className="space-y-6">
                                <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                                    <MapPin size={24} />
                                    City Information
                                </h2>

                                {/* Description */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Description <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        rows={4}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#000] focus:border-transparent outline-none resize-none"
                                        placeholder="Enter city description..."
                                        required
                                    />
                                </div>

                                {/* Best Months to Visit */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-3">
                                        Best Months to Visit
                                    </label>
                                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-6 gap-2 sm:gap-3">
                                        {months.map((month) => {
                                            // Fix case sensitivity issue - API returns lowercase, we use capitalized
                                            const isSelected = formData.bestMonthsToVisit.some(m =>
                                                m.toLowerCase() === month.toLowerCase()
                                            );
                                            return (
                                                <button
                                                    key={month}
                                                    type="button"
                                                    onClick={() => handleMonthToggle(month)}
                                                    className={`
                                                    px-2 py-2 sm:px-3 sm:py-3 rounded-lg border-2 text-xs sm:text-sm font-bold
                                                    transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500
                                                    ${isSelected
                                                            ? 'bg-black text-white border-black shadow-xl ring-2 ring-green-400 ring-offset-2'
                                                            : 'bg-white text-gray-700 border-gray-300 hover:border-black hover:bg-gray-100 hover:shadow-md'
                                                        }
                                                `}
                                                >
                                                    {isSelected ? `✓ ${month.substring(0, 3)}` : month.substring(0, 3)}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {formData.bestMonthsToVisit.length > 0 && (
                                        <div className="mt-4 p-3 sm:p-4 bg-gray-50 rounded-lg border border-gray-200">
                                            <p className="text-xs sm:text-sm text-gray-600 mb-2">
                                                Selected months ({formData.bestMonthsToVisit.length}):
                                            </p>
                                            <div className="flex flex-wrap gap-1 sm:gap-2">
                                                {formData.bestMonthsToVisit.map((month) => (
                                                    <span
                                                        key={month}
                                                        className="inline-flex items-center px-2 py-1 sm:px-3 sm:py-1 bg-[#000] text-white text-xs sm:text-sm rounded-full"
                                                    >
                                                        <span className="block sm:hidden">{month.substring(0, 3)}</span>
                                                        <span className="hidden sm:block">{month}</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleMonthToggle(month)}
                                                            className="ml-1 sm:ml-2 text-white hover:text-gray-300 transition-colors"
                                                            title={`Remove ${month}`}
                                                        >
                                                            <X size={12} className="sm:w-3.5 sm:h-3.5" />
                                                        </button>
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Popular Season */}
                                {/* <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Popular Season
                                </label>
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={() => setSeasonDropdownOpen(!seasonDropdownOpen)}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#000] focus:border-transparent outline-none text-left flex items-center justify-between bg-white"
                                    >
                                        <span className={formData.popularSeason ? 'text-gray-900' : 'text-gray-500'}>
                                            {getSeasonLabel()}
                                        </span>
                                        <ChevronDown className={`transform transition-transform ${seasonDropdownOpen ? 'rotate-180' : ''}`} size={20} />
                                    </button>
                                    
                                    {seasonDropdownOpen && (
                                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg">
                                            {seasons.map((season) => (
                                                <button
                                                    key={season.value}
                                                    type="button"
                                                    onClick={() => handleSeasonSelect(season)}
                                                    className="w-full px-4 py-3 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none first:rounded-t-lg last:rounded-b-lg"
                                                >
                                                    {season.label}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div> */}
                            </div>

                            {/* Submit Button */}
                            <div className="flex justify-end pt-6 border-t border-gray-200">
                                <motion.button
                                    type="submit"
                                    disabled={updating}
                                    whileHover={{ scale: updating ? 1 : 1.02 }}
                                    whileTap={{ scale: updating ? 1 : 0.98 }}
                                    className="px-8 py-3 text-black font-medium rounded-lg bg-[#EEF897] transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {updating ? 'Updating...' : 'Update City Information'}
                                </motion.button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default MyCity;