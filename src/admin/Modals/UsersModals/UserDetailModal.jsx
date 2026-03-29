import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { FaTimes, FaMapMarkerAlt, FaCalendarAlt, FaCheckCircle, FaTimesCircle, FaRoute } from "react-icons/fa";
import { getUserById } from "../../../API/sAdminService";

function UserDetailModal({ isOpen, onClose, user }) {
    const navigate = useNavigate();
    const [userDetails, setUserDetails] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchUserDetails = async () => {
            // guard without optional chaining that some toolchains may not support
            if (!isOpen || !(user && user.id)) return;

            try {
                setLoading(true);
                setError(null);
                const response = await getUserById(user.id);
                if (response.data) {
                    setUserDetails(response.data.data);
                } else {
                    setError('Failed to fetch user details');
                }
            } catch (error) {
                console.error('Error fetching user details:', error);
                setError('Failed to fetch user details');
            } finally {
                setLoading(false);
            }
        };

        fetchUserDetails();
    }, [isOpen, user && user.id]);

    if (!isOpen) return null;

    if (!user) {
        return null;
    }

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const displayUser = userDetails?.user || user;

    return (
        <motion.div
            className="bg-black/40 fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="bg-white rounded-3xl max-w-lg sm:max-w-2xl w-full mx-2 sm:mx-4 max-h-[90vh] overflow-y-auto shadow-xl relative"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors z-10"
                >
                    <FaTimes className="w-5 h-5 text-gray-500" />
                </button>

                <div className="p-6 sm:p-8">
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
                        </div>
                    ) : error ? (
                        <div className="py-12 text-center">
                            <p className="text-red-600 mb-4">{error}</p>
                            <button
                                onClick={onClose}
                                className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
                            >
                                Close
                            </button>
                        </div>
                    ) : (
                        <>
                            {/* Profile Section */}
                            <div className="flex flex-col items-center pt-2 pb-6">
                                <div className="relative mb-4">
                                    {displayUser.profileImage ? (
                                        <img
                                            src={displayUser.profileImage}
                                            alt="Profile"
                                            className="h-20 w-20 sm:h-24 sm:w-24 object-cover rounded-full border-4 border-gray-100"
                                        />
                                    ) : (
                                        <div className="h-20 w-20 sm:h-24 sm:w-24 bg-gray-300 rounded-full border-4 border-gray-100 flex items-center justify-center text-white font-semibold text-xl sm:text-2xl">
                                            {displayUser.firstName?.[0]}{displayUser.lastName?.[0]}
                                        </div>
                                    )}
                                    {/* Verification indicator */}
                                    <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-white flex items-center justify-center ${displayUser.isVerified ? 'bg-green-500' : 'bg-red-500'
                                        }`}>
                                        {displayUser.isVerified ?
                                            <FaCheckCircle className="w-3 h-3 text-white" /> :
                                            <FaTimesCircle className="w-3 h-3 text-white" />
                                        }
                                    </div>
                                </div>

                                <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 text-center mb-2">
                                    {displayUser.firstName} {displayUser.lastName}
                                </h2>

                                <div className="flex items-center gap-2 mb-4">
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${displayUser.isVerified ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                        }`}>
                                        {displayUser.isVerified ? 'Verified User' : 'Unverified User'}
                                    </span>
                                </div>
                            </div>

                            {/* User Details Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Personal Information */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Personal Information</h3>

                                    <div>
                                        <p className="text-gray-400 text-sm mb-1">User ID:</p>
                                        <p className="text-gray-900 font-medium break-all text-sm">{displayUser.id}</p>
                                    </div>

                                    <div>
                                        <p className="text-gray-400 text-sm mb-1">Email Address:</p>
                                        <p className="text-gray-900 font-medium break-all">{displayUser.email}</p>
                                    </div>

                                    {displayUser.phone && (
                                        <div>
                                            <p className="text-gray-400 text-sm mb-1">Phone:</p>
                                            <p className="text-gray-900 font-medium">{displayUser.phone}</p>
                                        </div>
                                    )}
                                </div>

                                {/* Location Information */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Location Details</h3>

                                    <div className="flex items-center gap-2">
                                        <FaMapMarkerAlt className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-gray-400 text-sm mb-1">City:</p>
                                            <p className="text-gray-900 font-medium">{displayUser.city || 'N/A'}</p>
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-gray-400 text-sm mb-1">Country:</p>
                                        <p className="text-gray-900 font-medium">{displayUser.country || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Activity Information */}
                            <div className="mt-6 space-y-4">
                                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Account Activity</h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="flex items-center gap-2">
                                        <FaCalendarAlt className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-gray-400 text-sm mb-1">Last Login:</p>
                                            <p className="text-gray-900 font-medium">{formatDate(displayUser.lastLogin)}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <FaRoute className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-gray-400 text-sm mb-1">Total Itineraries:</p>
                                            <p className="text-gray-900 font-medium">{userDetails?.itineraryStats?.totalItineraries || 0}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <p className="text-gray-400 text-sm mb-1">Account Created:</p>
                                        <p className="text-gray-900 font-medium">{formatDate(displayUser.createdAt)}</p>
                                    </div>

                                    <div>
                                        <p className="text-gray-400 text-sm mb-1">This Month's Itineraries:</p>
                                        <p className="text-gray-900 font-medium">{userDetails?.itineraryStats?.thisMonthItineraries || 0}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Suggestions Summary */}
                            <div className="mt-6 space-y-4">
                                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Suggestions</h3>
                                <div className="flex items-center gap-2">
                                    <div>
                                        <p className="text-gray-400 text-sm mb-1">Total Suggestions:</p>
                                        <p className="text-gray-900 font-medium">{userDetails?.suggestionStats?.totalSuggestions || 0}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-400 text-sm mb-1">This Month:</p>
                                        <p className="text-gray-900 font-medium">{userDetails?.suggestionStats?.thisMonthSuggestions || 0}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Reviews Summary */}
                            <div className="mt-6 space-y-4">
                                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Reviews</h3>
                                <div className="flex items-center gap-4">
                                    <div>
                                        <p className="text-gray-400 text-sm mb-1">Total Reviews:</p>
                                        <p className="text-gray-900 font-medium">{userDetails?.reviewStats?.totalReviews || 0}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-400 text-sm mb-1">This Month:</p>
                                        <p className="text-gray-900 font-medium">{userDetails?.reviewStats?.thisMonthReviews || 0}</p>
                                    </div>
                                    <div className="ml-auto">
                                        <button
                                            className="font-[400] text-[14px] py-2 px-4 rounded-lg bg-[#A5D8FF] text-black hover:bg-[#8fd0ff] transition-colors cursor-pointer"
                                            onClick={() => {
                                                navigate(`/sadmin/user-reviews?userId=${displayUser.id}`);
                                                onClose();
                                            }}
                                        >
                                            Show All Reviews
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Technical Information */}
                            <div className="mt-6 space-y-4">
                                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Technical Details</h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <p className="text-gray-400 text-sm mb-1">Last Updated:</p>
                                        <p className="text-gray-900 font-medium">{formatDate(displayUser.updatedAt)}</p>
                                    </div>

                                    <div>
                                        <p className="text-gray-400 text-sm mb-1">Email Verification:</p>
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${displayUser.isVerified
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {displayUser.isVerified ? 'Verified' : 'Pending Verification'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:justify-center gap-3">
                                <button
                                    className="w-full sm:w-auto font-[400] text-[16px] py-3 px-8 rounded-lg bg-[#EAF892] text-black hover:bg-[#dae682] transition-colors cursor-pointer"
                                    onClick={() => {
                                        navigate(`/sadmin/users/${displayUser.id}/itineraries`);
                                        onClose();
                                    }}
                                >
                                    Show Itineraries
                                </button>
                                <button
                                    className="w-full sm:w-auto font-[400] text-[16px] py-3 px-8 rounded-lg bg-[#A5D8FF] text-black hover:bg-[#8fd0ff] transition-colors cursor-pointer"
                                    onClick={() => {
                                        navigate(`/sadmin/UserSuggestions?userId=${displayUser.id}`);
                                        onClose();
                                    }}
                                >
                                    See Suggestions
                                </button>
                                <button
                                    className="w-full sm:w-auto font-[400] text-[16px] py-3 px-8 rounded-lg bg-[#FFB5E8] text-black hover:bg-[#ff9fdc] transition-colors cursor-pointer"
                                    onClick={() => {
                                        navigate(`/sadmin/user-favorites?userId=${displayUser.id}`);
                                        onClose();
                                    }}
                                >
                                    See Favourite Places
                                </button>
                                <button
                                    className="w-full sm:w-auto font-[400] text-[16px] py-3 px-8 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors cursor-pointer"
                                    onClick={onClose}
                                >
                                    Close Details
                                </button>
                            </div>
                            </>
                        )}
                        </div>
            </motion.div>
        </motion.div>
    );
}

UserDetailModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    user: PropTypes.object,
};

export default UserDetailModal;