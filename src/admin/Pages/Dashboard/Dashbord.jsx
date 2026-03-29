import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getSuperAdminDashboard } from "../../../API/sAdminService";

const Dashboard = () => {
    const navigate = useNavigate();
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                setError(null);
                const response = await getSuperAdminDashboard();
                if (response.data.success) {
                    setDashboardData(response.data.data);
                } else {
                    setError('Failed to fetch dashboard data');
                }
            } catch (error) {
                console.error('Error fetching dashboard:', error);
                setError('Failed to fetch dashboard data');
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const formatNumber = (num) => {
        return num?.toLocaleString() || '0';
    };

    const getStats = () => {
        if (!dashboardData) return [];

        return [
            { label: "All Users", value: formatNumber(dashboardData.allUsers), route: "/sadmin/Users", navigable: true },
            { label: "Total Cities", value: formatNumber(dashboardData.totalCities), route: "/sadmin/Cities", navigable: true },
            { label: "Total City Admins", value: formatNumber(dashboardData.totalCityAdmins), route: "/sadmin/CityAdmin", navigable: true },
            { label: "Total Accommodations", value: formatNumber(dashboardData.totalAccommodations), route: "/sadmin/Accommodations", navigable: true },
            { label: "Total Restaurants", value: formatNumber(dashboardData.totalRestaurants), route: "/sadmin/Restaurants", navigable: true },
            { label: "Tourist Attractions", value: formatNumber(dashboardData.touristAttractions), route: "/sadmin/TouristAttractions", navigable: true },
            { label: "Festivals", value: formatNumber(dashboardData.festivals), route: "/sadmin/Festivals", navigable: true },
            { label: "Helpful Things", value: formatNumber(dashboardData.helpfulThings), route: "/sadmin/HelpfulThings", navigable: true },
            { label: "Total Itineraries", value: formatNumber(dashboardData.totalItineraries), route: null, navigable: false },
            { label: "Monthly Itineraries", value: formatNumber(dashboardData.monthlyItineraries), route: null, navigable: false },
        ];
    };

    const handleTileClick = (stat) => {
        if (stat.navigable && stat.route) {
            navigate(stat.route);
        }
    };

    if (loading) {
        return (
            <div className="lg:ml-[290px] bg-transparent min-h-screen px-4 lg:px-6 py-3 lg:py-5">
                {/* Header Skeleton */}
                <div className="mb-6">
                    <div className="h-10 w-64 bg-gray-200 rounded mb-2 animate-pulse"></div>
                    <div className="h-6 w-80 bg-gray-200 rounded animate-pulse"></div>
                </div>

                {/* Stats Grid Skeleton */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {[...Array(10)].map((_, index) => (
                        <div
                            key={index}
                            className="bg-white rounded-[10px] border-[1.5px] py-8 px-8 border-[#E5E5E5] animate-pulse"
                        >
                            <div className="h-7 w-40 bg-gray-200 rounded mb-4"></div>
                            <div className="h-12 w-32 bg-gray-200 rounded"></div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="lg:ml-[290px] bg-[#f9fae9] min-h-screen px-4 lg:px-6 py-3 lg:py-5">
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    <p>{error}</p>
                </div>
            </div>
        );
    }

    const stats = getStats();

    return (
        <div className="lg:ml-[290px] bg-transparent min-h-screen px-4 lg:px-6 py-3 lg:py-5">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center gap-2 mb-2">
                    <h1 className="pl-1 text-[32px]  font-[600] text-[#000000]">
                        Welcome Back, Admin
                    </h1>
                </div>
                <p className="pl-1 text-[16px] md:text-[18px] font-[400] text-[#666666]">
                    {new Date().toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                    })}
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {stats.map((stat, index) => (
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
                        {stat.navigable && (
                            <div className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="text-[#000] text-sm font-medium">Click to view →</span>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Dashboard;