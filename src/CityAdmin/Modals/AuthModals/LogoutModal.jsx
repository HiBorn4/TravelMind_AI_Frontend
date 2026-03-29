import React from "react";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import { LogOut } from "lucide-react";
import { useGlobal } from "../../../context/GlobalContext";

function LogoutModal({ isOpen, onClose }) {
    const { logout } = useGlobal();

    if (!isOpen) return null;

    const handleLogout = () => {
        // Close modal first
        onClose();

        // Use the global logout function which handles:
        // - Clearing user state
        // - Removing localStorage data
        // - Redirecting to login page
        logout();
    };

    return (
        <motion.div
            className="bg-black/50 backdrop-blur-lg overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-[calc(100%)] max-h-full poppins"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
        >
            <div className="flex items-center justify-center p-2 min-h-screen w-full">
                <motion.div
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.8 }}
                    transition={{ duration: 0.3 }}
                    className="bg-white rounded-xl w-[450px] p-6 flex flex-col items-center justify-center gap-4"
                >
                    {/* Logout Icon */}
                    <div className="w-20 h-20 bg-[#EAF892] rounded-full flex items-center justify-center">
                        <LogOut className="w-10 h-10 text-white" />
                    </div>

                    {/* Title */}
                    <h2 className="text-[28px] text-[#301820] font-semibold">Logout</h2>
                    
                    {/* Description */}
                    <p className="text-[#808080] text-center text-[16px] font-[400]">
                        Are you sure you want to logout from your account?
                    </p>

                    {/* Action Buttons */}
                    <div className="flex flex-row justify-center items-center gap-3 mt-3 w-full">
                        <button
                            className="font-[400] text-[18px] py-3 border border-[#0000001e] px-4 md:px-6 w-1/2 rounded-lg bg-[#F4F8FB] text-black cursor-pointer hover:bg-gray-100 transition-colors"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button 
                            className="font-[400] rounded-lg text-[18px] py-3 px-4 md:px-6 w-1/2 text-white bg-[#EAF892] cursor-pointer hover:bg-[#006666] transition-colors"
                            onClick={handleLogout}
                        >
                            Logout
                        </button>
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
}

LogoutModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
};

export default LogoutModal;