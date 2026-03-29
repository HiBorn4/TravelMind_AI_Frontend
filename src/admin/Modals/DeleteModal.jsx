import React from "react";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import DeleteIcon from "./assets/DeleteIcon.png";

function DeleteModal({ isOpen, onClose, onConfirm, title, message }) {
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
                        <img src={DeleteIcon} className="w-20" alt="Delete" />
                    </div>

                    <h2 className="text-[28px] text-[#301820] font-semibold">{title}</h2>
                    <p className="text-[#808080] text-center text-[16px] font-[400]">
                        {message}
                    </p>

                    <div className="flex flex-row justify-center items-center gap-3 mt-3 w-full">
                        <button
                            className="font-[400] text-[18px] py-3 border border-[#0000001e] px-4 md:px-6 w-1/2 rounded-lg bg-[#F4F8FB] text-black cursor-pointer"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button 
                            className="font-[400] rounded-lg text-[18px] py-3 px-4 md:px-6 w-1/2 text-white bg-[#171716] cursor-pointer"
                            onClick={onConfirm}
                        >
                            Delete
                        </button>
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
}

DeleteModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    onConfirm: PropTypes.func.isRequired,
    title: PropTypes.string.isRequired,
    message: PropTypes.string.isRequired,
};

export default DeleteModal;