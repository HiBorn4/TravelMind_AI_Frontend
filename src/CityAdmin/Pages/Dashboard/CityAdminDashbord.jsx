import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import handicon from "./assets/handicon.png";
import { getDashboard } from '../../../API/cityAdminService';
import { TrendingUp, Utensils, Building2 } from "lucide-react";

const CityAdminDashboard = () => {
    const navigate = useNavigate();
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await getDashboard();
            console.log('Dashboard API Response:', response.data); // Debug log
            if (response.data.success) {
                setDashboardData(response.data.data);
            } else {
                setError(response.data.message || 'Failed to fetch dashboard data');
            }
        } catch (error) {
            console.error('Error fetching dashboard:', error);
            setError('Failed to load dashboard data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const getStats = () => {
        if (!dashboardData?.statistics) {
            return [
                { label: "Total Accommodations", value: "0", route: "/cityAdmin/accommodations", navigable: true },
                { label: "Total Restaurants", value: "0", route: "/cityAdmin/restaurants", navigable: true },
                { label: "Tourist Attractions", value: "0", route: "/cityAdmin/tourist-attractions", navigable: true },
                { label: "Helpful Things", value: "0", route: "/cityAdmin/helpful-things", navigable: true },
                { label: "Festival Events", value: "0", route: "/cityAdmin/Festivals", navigable: true },
            ];
        }

        const stats = dashboardData.statistics;
        console.log('Dashboard statistics:', stats); // Debug log
        
        // Helper function to get stat value with multiple possible property names
        const getStatValue = (category, field) => {
            if (!category) return "0";
            // Try different possible property names
            return category[field] || category[field.toLowerCase()] || 
                   category[field.replace(/([A-Z])/g, '_$1').toLowerCase()] || "0";
        };
        
        return [
            { 
                label: "Total Accommodations", 
                value: getStatValue(stats.accommodations, 'createdByMe'), 
                subtitle: `${getStatValue(stats.accommodations, 'percentage')}% of ${getStatValue(stats.accommodations, 'totalInCity')} in city`,
                route: "/cityAdmin/accommodations", 
                navigable: true 
            },
            { 
                label: "Total Restaurants", 
                value: getStatValue(stats.restaurants, 'createdByMe'), 
                subtitle: `${getStatValue(stats.restaurants, 'percentage')}% of ${getStatValue(stats.restaurants, 'totalInCity')} in city`,
                route: "/cityAdmin/restaurants", 
                navigable: true 
            },
            { 
                label: "Tourist Attractions", 
                value: getStatValue(stats.touristAttractions || stats.attractions, 'createdByMe'), 
                subtitle: `${getStatValue(stats.touristAttractions || stats.attractions, 'percentage')}% of ${getStatValue(stats.touristAttractions || stats.attractions, 'totalInCity')} in city`,
                route: "/cityAdmin/tourist-attractions", 
                navigable: true 
            },
            { 
                label: "Helpful Things", 
                value: getStatValue(stats.helpfulThings || stats.helpful_things, 'createdByMe'), 
                subtitle: `${getStatValue(stats.helpfulThings || stats.helpful_things, 'percentage')}% of ${getStatValue(stats.helpfulThings || stats.helpful_things, 'totalInCity')} in city`,
                route: "/cityAdmin/helpful-things", 
                navigable: true 
            },
            { 
                label: "Festival Events", 
                value: getStatValue(stats.festivals || stats.festivalEvents || stats.festival_events, 'createdByMe'), 
                subtitle: `${getStatValue(stats.festivals || stats.festivalEvents || stats.festival_events, 'percentage')}% of ${getStatValue(stats.festivals || stats.festivalEvents || stats.festival_events, 'totalInCity')} in city`,
                route: "/cityAdmin/Festivals", 
                navigable: true 
            },
        ];
    };

    const handleTileClick = (stat) => {
        if (stat.navigable && stat.route) {
            navigate(stat.route);
        }
    };

    return (
        <div className="lg:ml-[290px] bg-transparent min-h-screen px-4 lg:px-6 py-3 lg:py-5">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center gap-2 mb-2">
                    <h1 className="pl-1 text-[32px]  font-[600] text-[#000000]">
                        Welcome Back, {dashboardData?.admin?.name || 'Admin'}
                    </h1>
                </div>
                {dashboardData?.city && (
                    <p className="pl-1 text-[14px] font-[500] text-[#000] mb-1">
                        Managing {dashboardData.city.name}, {dashboardData.city.country}
                    </p>
                )}
                <p className="pl-1 text-[16px] md:text-[18px] font-[400] text-[#666666]">
                    {new Date().toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                    })}
                </p>
            </div>

            {/* Loading State - Skeleton */}
            {loading && (
                <>
                    {/* Summary Stats Skeleton */}
                    <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
                        <div className="bg-white rounded-lg p-4 border border-gray-200">
                            <div className="h-4 w-32 bg-gray-200 rounded mb-2"></div>
                            <div className="h-8 w-20 bg-gray-200 rounded"></div>
                        </div>
                        <div className="bg-white rounded-lg p-4 border border-gray-200">
                            <div className="h-4 w-28 bg-gray-200 rounded mb-2"></div>
                            <div className="h-8 w-20 bg-gray-200 rounded"></div>
                        </div>
                    </div>

                    {/* Stats Grid Skeleton */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
                        {[...Array(5)].map((_, index) => (
                            <div
                                key={index}
                                className="bg-white rounded-[10px] border-[1.5px] py-8 px-8 border-[#E5E5E5]"
                            >
                                <div className="h-6 w-40 bg-gray-200 rounded mb-4"></div>
                                <div className="h-12 w-24 bg-gray-200 rounded mb-2"></div>
                                <div className="h-4 w-32 bg-gray-200 rounded"></div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* Error State */}
            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                    <div className="flex justify-between items-center">
                        <span>{error}</span>
                        <button
                            onClick={fetchDashboardData}
                            className="ml-4 bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                        >
                            Retry
                        </button>
                    </div>
                </div>
            )}

            {!loading && (
                <>
                    {/* Summary Stats */}
                    {dashboardData?.summary && (
                        <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-white rounded-lg p-4 border border-gray-200">
                                <h3 className="text-sm font-medium text-gray-600 mb-1">Total Created by You</h3>
                                <p className="text-2xl font-bold text-[#000]">{dashboardData.summary.totalCreatedByMe}</p>
                            </div>
                            <div className="bg-white rounded-lg p-4 border border-gray-200">
                                <h3 className="text-sm font-medium text-gray-600 mb-1">Total in Your City</h3>
                                <p className="text-2xl font-bold text-gray-900">{dashboardData.summary.totalInCity}</p>
                            </div>
                        </div>
                    )}

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {getStats().map((stat, index) => (
                    <div
                        key={index}
                        onClick={() => handleTileClick(stat)}
                        className={`bg-white rounded-[10px] border-[1.5px] py-8 px-8 border-[#E5E5E5] p-5 flex flex-col justify-between transition-all duration-300 group ${
                            stat.navigable 
                                ? 'cursor-pointer hover:shadow-lg hover:border-[#000] hover:transform hover:scale-105' 
                                : 'cursor-default'
                        }`}
                    >
                        <p className="text-[#000000] font-[400] text-[22px]">{stat.label}</p>
                        <h2 className="text-[#000000] text-[44px] font-bold">{stat.value}</h2>
                        {stat.subtitle && (
                            <p className="text-[#666666] text-sm mt-1">{stat.subtitle}</p>
                        )}
                        {stat.navigable && (
                            <div className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="text-[#000] text-sm font-medium">Click to view →</span>
                            </div>
                        )}
                    </div>
                        ))}
                    </div>
                </>
            )}

            {/* Usage Statistics Section */}
            {!loading && dashboardData?.usageStatistics && (
                <div className="mt-8">
                    <h2 className="text-[24px] font-[600] text-[#000000] mb-6">Usage Statistics</h2>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Top Restaurants */}
                        <div className="bg-white rounded-[10px] border-[1.5px] border-[#E5E5E5] p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <Utensils className="w-5 h-5 text-orange-600" />
                                <h3 className="text-[18px] font-[600] text-[#000000]">Top Restaurants</h3>
                            </div>
                            <div className="space-y-3 max-h-80 overflow-y-auto">
                                {dashboardData.usageStatistics.restaurants && dashboardData.usageStatistics.restaurants.length > 0 ? (
                                    dashboardData.usageStatistics.restaurants.slice(0, 10).map((restaurant, idx) => (
                                        <div key={restaurant.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition">
                                            <div className="flex items-center gap-3">
                                                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-orange-100 text-orange-700 text-sm font-semibold">{idx + 1}</span>
                                                <span className="text-sm text-gray-800 font-medium truncate">{restaurant.name}</span>
                                            </div>
                                            <div className="flex items-center gap-1 ml-2">
                                                <TrendingUp className="w-4 h-4 text-green-600" />
                                                <span className="text-sm font-bold text-gray-900 min-w-fit">{restaurant.usageCount}</span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-gray-500 text-sm">No usage data available</p>
                                )}
                            </div>
                        </div>

                        {/* Top Accommodations */}
                        <div className="bg-white rounded-[10px] border-[1.5px] border-[#E5E5E5] p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <Building2 className="w-5 h-5 text-blue-600" />
                                <h3 className="text-[18px] font-[600] text-[#000000]">Top Accommodations</h3>
                            </div>
                            <div className="space-y-3 max-h-80 overflow-y-auto">
                                {dashboardData.usageStatistics.accommodations && dashboardData.usageStatistics.accommodations.length > 0 ? (
                                    dashboardData.usageStatistics.accommodations.slice(0, 10).map((accommodation, idx) => (
                                        <div key={accommodation.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition">
                                            <div className="flex items-center gap-3">
                                                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-sm font-semibold">{idx + 1}</span>
                                                <span className="text-sm text-gray-800 font-medium truncate">{accommodation.name}</span>
                                            </div>
                                            <div className="flex items-center gap-1 ml-2">
                                                <TrendingUp className="w-4 h-4 text-green-600" />
                                                <span className="text-sm font-bold text-gray-900 min-w-fit">{accommodation.usageCount}</span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-gray-500 text-sm">No usage data available</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Insights Footer */}
                    {dashboardData.usageStatistics.totalItinerariesAnalyzed && (
                        <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
                            <p className="text-sm text-gray-700">
                                <span className="font-semibold text-blue-900">{dashboardData.usageStatistics.totalItinerariesAnalyzed}</span>
                                {' '}itineraries analyzed to generate usage statistics
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default CityAdminDashboard;