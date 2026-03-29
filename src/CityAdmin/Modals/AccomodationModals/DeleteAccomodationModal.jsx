import React, { useState } from "react";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import DeleteIcon from "./../assets/DeleteIcon.png";
import { FaTrash } from "react-icons/fa";
import { deleteAccommodation } from '../../../API/cityAdminService';

function DeleteAccomodationModal({isOpen, onClose, accommodation, onDelete }) {
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState('');
    
    const handleDelete = async () => {
        if (!accommodation) return;
        
        setDeleting(true);
        setError('');
        
        try {
            const response = await deleteAccommodation(accommodation.id);
            
            if (response.data.success) {
                if (onDelete) {
                    onDelete();
                }
                onClose();
            } else {
                setError(response.data.message || 'Failed to delete accommodation');
            }
        } catch (error) {
            console.error('Error deleting accommodation:', error);
            if (error.response?.status === 403) {
                setError('Only super admin can delete accommodations');
            } else {
                setError('Failed to delete accommodation. Please try again.');
            }
        } finally {
            setDeleting(false);
        }
    };
    if (!isOpen) return null;

    return (
        <motion.div
            className="bg-black/50 backdrop-blur-lg overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-[calc(100%)] max-h-full poppins"
            initial={{ opaAccomodation: 0 }}
            animate={{ opaAccomodation: 1 }}
            exit={{ opaAccomodation: 0 }}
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

                    <h2 className="text-[28px] text-[#301820] font-semibold">Delete Accommodation</h2>
                    <p className="text-[#808080] text-center text-[16px] font-[400]">
                        Are you sure you want to delete "{accommodation?.name || 'this accommodation'}"?
                    </p>
                    <p className="text-red-600 text-center text-[14px] font-[400]">
                        This action cannot be undone.
                    </p>
                    
                    {/* Error Message */}
                    {error && (
                        <div className="w-full p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm text-center">
                            {error}
                        </div>
                    )}

                    <div className="flex flex-row justify-center items-center gap-3 mt-3 w-full">
                       <button
                            className="font-[400] text-[18px] py-3 border border-[#0000001e] px-4 md:px-6 w-1/2 rounded-lg bg-[#F4F8FB] text-black cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={onClose}
                            disabled={deleting}
                        >
                            Cancel
                        </button>
                        <button 
                            className="font-[400] rounded-lg text-[18px] py-3 px-4 md:px-6 w-1/2 text-white bg-red-600 hover:bg-red-700 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            onClick={handleDelete}
                            disabled={deleting || !accommodation}
                        >
                            {deleting ? 'Deleting...' : 'Delete'}
                        </button>
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
}
DeleteAccomodationModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    accommodation: PropTypes.object,
    onDelete: PropTypes.func,
};

export default DeleteAccomodationModal;
