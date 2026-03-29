import React, { useState } from "react";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import DeleteIcon from "./../assets/DeleteIcon.png";
import { FaTrash } from "react-icons/fa";
import { deleteRestaurant } from '../../../API/cityAdminService';

function DeleteRestaurentModal({isOpen, onClose, restaurant, onConfirm }) {
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState('');

    const handleDelete = async () => {
        if (!restaurant) return;
        
        setDeleting(true);
        setError('');
        
        try {
            const response = await deleteRestaurant(restaurant.id);
            
            if (response.data.success) {
                onConfirm(); // Call the parent's confirmation handler to refresh data
                onClose();
            } else {
                setError(response.data.message || 'Failed to delete restaurant');
            }
        } catch (error) {
            console.error('Error deleting restaurant:', error);
            setError(error.response?.data?.message || 'Failed to delete restaurant. Please try again.');
        } finally {
            setDeleting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <motion.div
            className="bg-black/50 backdrop-blur-lg overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-[calc(100%)] max-h-full poppins"
            initial={{ opaRestaurent: 0 }}
            animate={{ opaRestaurent: 1 }}
            exit={{ opaRestaurent: 0 }}
            transition={{ duration: 0.3 }}
        >
            <div className="flex items-center justify-center p-2 min-h-screen w-full">
                <motion.div
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.8 }}
                    transition={{ duration: 0.3 }}
                    className="bg-white rounded-xl w-[450px] p-6 flex flex-col items-center justify-center gap-2"
                >
                    <div className="">
                        <img src={DeleteIcon} className="w-20" />
                    </div>

                    <h2 className="text-[28px] text-[#301820] font-semibold">Delete Restaurent</h2>
                    <p className="text-[#808080] text-center text-[16px] font-[400]">
                        Are you sure to Delete this Restaurent?
                    </p>
                    {restaurant && (
                        <p className="text-sm text-gray-600 text-center font-medium">
                            "{restaurant.name}"
                        </p>
                    )}
                    
                    {error && (
                        <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm w-full">
                            {error}
                        </div>
                    )}

                    <div className="flex flex-row justify-center items-center gap-3 mt-3 w-full">
                       <button
                            className="font-[400] text-[18px] py-3 border border-[#0000001e] px-4 md:px-6 w-1/2 rounded-lg bg-[#F4F8FB] text-black cursor-pointer hover:bg-gray-200 transition-colors"
                            onClick={onClose}
                            disabled={deleting}
                        >
                            Cancel
                        </button>
                        <button 
                            className="font-[400] rounded-lg text-[18px] py-3 px-4 md:px-6 w-1/2 text-white bg-[#171716] cursor-pointer hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={handleDelete}
                            disabled={deleting}
                        >
                            {deleting ? 'Deleting...' : 'Delete'}
                        </button>
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
}
DeleteRestaurentModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    restaurant: PropTypes.object,
    onConfirm: PropTypes.func.isRequired,
};

export default DeleteRestaurentModal;
