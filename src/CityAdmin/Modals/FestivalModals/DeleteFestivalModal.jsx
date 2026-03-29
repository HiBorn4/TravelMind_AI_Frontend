import React, { useState } from "react";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import { FaTimes, FaExclamationTriangle } from "react-icons/fa";
import { deleteFestival } from '../../../API/cityAdminService';

function DeleteFestivalModal({ isOpen, onClose, onConfirm, festival }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    
    if (!isOpen) return null;

    const handleConfirm = async () => {
        if (!festival?.id) return;
        
        setLoading(true);
        setError('');
        
        try {
            const response = await deleteFestival(festival.id);
            
            if (response.data.success) {
                if (onConfirm) onConfirm();
                onClose();
            } else {
                setError(response.data.message || 'Failed to delete festival');
            }
        } catch (error) {
            console.error('Error deleting festival:', error);
            setError(error.response?.data?.message || 'Failed to delete festival. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
                className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.7, opacity: 0 }}
                transition={{ duration: 0.3 }}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-900">Delete Festival</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <FaTimes className="w-4 h-4 text-gray-500" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    <div className="flex items-center mb-4">
                        <div className="flex-shrink-0 w-10 h-10 mx-auto flex items-center justify-center rounded-full bg-red-100">
                            <FaExclamationTriangle className="w-5 h-5 text-red-600" />
                        </div>
                        <div className="ml-4">
                            <h3 className="text-lg font-medium text-gray-900">
                                Are you sure?
                            </h3>
                            <p className="text-sm text-gray-500 mt-1">
                                Are you sure you want to delete "{festival?.name || 'this festival'}"? This action cannot be undone.
                            </p>
                        </div>
                    </div>
                    
                    {/* Error Message */}
                    {error && (
                        <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm mt-4">
                            {error}
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="flex gap-3 p-6 pt-0">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleConfirm}
                        className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={loading}
                    >
                        {loading ? 'Deleting...' : 'Delete'}
                    </button>
                </div>
            </motion.div>
        </div>
    );
}

DeleteFestivalModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    onConfirm: PropTypes.func.isRequired,
    festival: PropTypes.object,
};

export default DeleteFestivalModal;