import React, { useState, useEffect } from 'react';
import { ChevronRight, User, MapPin, Mail, Phone, Calendar, Shield, Building, ChevronLeft, Users, Utensils, HelpCircle } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from "framer-motion";
import { getCityAdminSummaryById } from '../../../API/sAdminService';

function CityAdminDetailPage() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [summaryData, setSummaryData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (id) {
            fetchCityAdminSummary();
        }
    }, [id]);

    const fetchCityAdminSummary = async () => {
        try {
            const response = await getCityAdminSummaryById(id);
            if (response.data.success) {
                setSummaryData(response.data.data);
            } else {
                setError(response.data.message || 'Failed to fetch city admin summary');
            }
        } catch (error) {
            console.error('Error fetching city admin summary:', error);
            setError('Failed to load city admin details. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => {
        navigate(-1);
    };

    const getMenuItems = () => {
        if (!summaryData?.breakdown) {
            return [];
        }

        return [
            {
                title: "Accommodations",
                value: summaryData.breakdown.accommodations,
                icon: Building,
                color: "bg-[#EAF892]",
                onClick: () => navigate('/sadmin/Accommodations') 
            },
            {
                title: "Restaurants",
                value: summaryData.breakdown.restaurants,
                icon: Utensils,
                color: "bg-[#EAF892]",
                onClick: () => navigate('/sadmin/Restaurants') 
            },
            {
                title: "Tourist Attractions",
                value: summaryData.breakdown.attractions,
                icon: MapPin,
                color: "bg-[#EAF892]",
                onClick: () => navigate('/sadmin/TouristAttractions') 
            },
            {
                title: "Festival Events",
                value: summaryData.breakdown.festivalEvents,
                icon: Calendar,
                color: "bg-[#EAF892]",
                onClick: () => navigate('/sadmin/Festivals') 
            },
            {
                title: "Helpful Things",
                value: summaryData.breakdown.helpfulThings,
                icon: HelpCircle,
                color: "bg-[#EAF892]",
                onClick: () => navigate('/sadmin/HelpfulThings') 
            },
        ];
    };

    if (loading) {
        return (
            <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#EAF892]"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen">
                <div className="md:px-6 md:py-4 p-4">
                    <div className="flex items-center mb-6">
                        <button
                            onClick={handleBack}
                            className="w-12 h-12 rounded-full bg-white border flex items-center justify-center transition-colors hover:bg-gray-50 shadow-md"
                            style={{ borderColor: '#000000', color: '#000000' }}
                        >
                            <ChevronLeft className="w-6 h-6" />
                        </button>
                    </div>
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                        <div className="flex justify-between items-center">
                            <span>{error}</span>
                            <button
                                onClick={fetchCityAdminSummary}
                                className="ml-4 bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                            >
                                Retry
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!summaryData) {
        return (
            <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen">
                <div className="md:px-6 md:py-4 p-4">
                    <div className="flex items-center mb-6">
                        <button
                            onClick={handleBack}
                            className="w-12 h-12 rounded-full bg-white border flex items-center justify-center transition-colors hover:bg-gray-50 shadow-md"
                            style={{ borderColor: '#EAF892', color: '#EAF892' }}
                        >
                            <ChevronLeft className="w-6 h-6" />
                        </button>
                    </div>
                    <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">City admin not found.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen">
            <div className="md:px-6 md:py-4 p-4">
                {/* Header with Back Button */}
                <div className="flex items-center mb-6">
                    <button
                        onClick={handleBack}
                        className="w-12 h-12 rounded-full bg-white border flex items-center justify-center transition-colors hover:bg-gray-50 shadow-md"
                        style={{ borderColor: '#000', color: '#000' }}
                    >
                        <ChevronLeft className="w-6 h-6" />
                    </button>
                </div>
                
                {/* Header Card with Admin Info */}
                <motion.div 
                    className="bg-white rounded-xl p-6 mb-6 shadow-sm border border-[#E6E6E8]"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                        {/* Profile Section */}
                        <div className="flex items-center gap-4">
                            <div className="w-20 h-20 bg-[#000] rounded-full flex items-center justify-center shadow-lg">
                                <User className="w-10 h-10 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">{summaryData.admin.name}</h1>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                        Active
                                    </span>
                                    <span className="text-gray-600 text-sm">City Administrator</span>
                                </div>
                            </div>
                        </div>

                        {/* Contact & City Info */}
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-gray-600">
                                    <Mail className="w-4 h-4" />
                                    <span className="text-sm">{summaryData.admin.email}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-600">
                                    <Users className="w-4 h-4" />
                                    <span className="text-sm">Admin ID: {summaryData.admin.id}</span>
                                </div>
                            </div>
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-gray-600">
                                    <MapPin className="w-4 h-4" />
                                    <div>
                                        <span className="text-sm font-medium text-gray-900">
                                            {summaryData.city ? summaryData.city.name : 'No City Assigned'}
                                        </span>
                                        {summaryData.city && (
                                            <p className="text-xs text-gray-500">{summaryData.city.country}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 text-gray-600">
                                    <Building className="w-4 h-4" />
                                    <span className="text-sm">Total Created: <span className="font-bold text-[#000]">{summaryData.totalCreated}</span> items</span>
                                </div>
                            </div>
                        </div>
                    </div>

                   
                </motion.div>

                {/* Summary Stats Card */}
                <motion.div 
                    className="bg-white rounded-xl p-6 mb-6 shadow-sm border border-[#E6E6E8]"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                >
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Content Summary</h2>
                    <div className="text-center">
                        <div className="text-3xl font-bold text-[#000] mb-2">{summaryData.totalCreated}</div>
                        <p className="text-gray-600">Total Items Created</p>
                        <p className="text-sm text-gray-500 mt-2">
                            Managed content across {summaryData.city?.name || 'assigned city'}
                        </p>
                    </div>
                </motion.div>

                {/* Management Categories Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {getMenuItems().map((item, index) => (
                        <MenuItem key={index} {...item} index={index} />
                    ))}
                </div>

            </div>
        </div>
    );
}

function MenuItem({ title, value, onClick, icon: Icon, color, index }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="bg-white rounded-xl p-6 border border-[#E6E6E8] cursor-pointer hover:shadow-lg transition-all duration-300 hover:border-gray-300 group"
            onClick={onClick}
        >
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    {/* Icon with Teal Theme Background */}
                    <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-300`}>
                        <Icon className="w-6 h-6 text-black" />
                    </div>
                    
                    {/* Content */}
                    <div className="flex flex-col">
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                            {title}
                        </h3>
                        <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold text-gray-900">{value}</span>
                            <span className="text-sm text-gray-500">items</span>
                        </div>
                    </div>
                </div>

                {/* Arrow */}
                <div className="flex items-center">
                    <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600 group-hover:translate-x-1 transition-all duration-300" />
                </div>
            </div>

            {/* Progress bar or additional info */}
            <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Manage {title.toLowerCase()}</span>
                    <span className="text-gray-400">View all →</span>
                </div>
            </div>
        </motion.div>
    );
}

export default CityAdminDetailPage;