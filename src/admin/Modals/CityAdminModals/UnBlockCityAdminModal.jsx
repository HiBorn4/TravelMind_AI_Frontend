import React, { useState } from "react";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import UnBlock from "./../assets/UnblockUserIcon.png";
import { toggleCityAdmin } from "../../../API/sAdminService";

function UnBlockCityAdminModal({ isOpen, onClose, onConfirm, cityAdmin }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleUnblock = async () => {
        if (!cityAdmin) {
            setError("No city admin data available");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const response = await toggleCityAdmin(cityAdmin.id);
            
            if (response.data.success) {
                console.log("City admin unblocked successfully:", response.data);
                onClose();
                // Call onConfirm to refresh the list
                if (onConfirm) {
                    onConfirm();
                }
            } else {
                setError(response.data.message || "Failed to unblock city admin");
            }
        } catch (error) {
            console.error("Error unblocking city admin:", error);
            setError(error.response?.data?.message || "Failed to unblock city admin. Please try again.");
        } finally {
            setLoading(false);
        }
    };
    if (!isOpen) return null;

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
                    className="bg-white rounded-xl w-[450px] p-6 flex flex-col items-center justify-center gap-2"
                >
                    <div className="">
                        <img src={UnBlock} className="w-20" />
                    </div>

                    <h2 className="text-[28px] text-[#301820] font-semibold">Unblock CityAdmin</h2>
                    <p className="text-[#808080] text-center text-[16px] font-[400]">
                        Are you sure you want to unblock <strong>{cityAdmin?.firstName} {cityAdmin?.lastName || "this city admin"}</strong>?
                    </p>
                    <p className="text-[#808080] text-center text-[14px] font-[400] mb-2">
                        This will restore their access to the system.
                    </p>

                    {/* Error Message */}
                    {error && (
                        <div className="w-full p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm mb-3">
                            {error}
                        </div>
                    )}

                    <div className="flex flex-row justify-center items-center gap-3 mt-3 w-full">

                        <button
                            className="font-[400] text-[18px] py-3 border border-[#0000001e] px-4 md:px-6 w-1/2 rounded-lg bg-[#F4F8FB] text-black cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button 
                            className="font-[400] rounded-lg text-[18px] py-3 px-4 md:px-6 w-1/2 text-white bg-[#171716] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={handleUnblock}
                            disabled={loading}
                        >
                            {loading ? "Unblocking..." : "Unblock"}
                        </button>

                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
}
UnBlockCityAdminModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    onConfirm: PropTypes.func,
    cityAdmin: PropTypes.object,
};

export default UnBlockCityAdminModal;
