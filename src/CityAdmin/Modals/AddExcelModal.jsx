import React, { useState, useRef } from "react";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import { FaUpload, FaFileExcel, FaTimes } from "react-icons/fa";

function AddExcelModal({ isOpen, onClose, onFileUpload }) {
    const [isDragging, setIsDragging] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState([]);
    const fileInputRef = useRef(null);

    if (!isOpen) return null;

    const handleDragEnter = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        const files = Array.from(e.dataTransfer.files);
        const excelFiles = files.filter(file =>
            file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
            file.type === "application/vnd.ms-excel" ||
            file.name.endsWith('.xlsx') ||
            file.name.endsWith('.xls')
        );

        if (excelFiles.length > 0) {
            setSelectedFiles(excelFiles);
        }
    };

    const handleFileSelect = (e) => {
        const files = Array.from(e.target.files);
        setSelectedFiles(files);
    };

    const handleBrowseClick = () => {
        fileInputRef.current?.click();
    };

    const removeFile = (index) => {
        setSelectedFiles(files => files.filter((_, i) => i !== index));
    };

    const handleImport = () => {
        if (selectedFiles.length > 0 && onFileUpload) {
            onFileUpload(selectedFiles);
            setSelectedFiles([]);
            onClose();
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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
                    className="bg-white rounded-xl w-[500px] p-6 flex flex-col items-center justify-center gap-4"
                >
                    <h2 className="text-[28px] text-[#301820] font-semibold">Import Excel File</h2>

                    <div
                        className={`w-full border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 ${isDragging
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-300 hover:border-gray-400'
                            }`}
                        onDragEnter={handleDragEnter}
                        onDragLeave={handleDragLeave}
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                    >
                        <FaUpload className="mx-auto text-4xl text-gray-400 mb-4" />
                        <p className="text-lg text-gray-600 mb-2">
                            Drag and drop your Excel files here
                        </p>
                        <p className="text-sm text-gray-500 mb-4">
                            or
                        </p>
                        <button
                            onClick={handleBrowseClick}
                            className="bg-[#EAF892] text-white px-6 py-2 rounded-lg transition-colors"
                        >
                            Browse Files
                        </button>
                        <p className="text-xs text-gray-400 mt-2">
                            Supports .xlsx and .xls files
                        </p>
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
                        onChange={handleFileSelect}
                        className="hidden"
                    />

                    {selectedFiles.length > 0 && (
                        <div className="w-full max-h-32 overflow-y-auto">
                            <h3 className="text-sm font-medium text-gray-700 mb-2">
                                Selected Files ({selectedFiles.length})
                            </h3>
                            {selectedFiles.map((file, index) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-between bg-gray-50 p-3 rounded-lg mb-2"
                                >
                                    <div className="flex items-center gap-3">
                                        <FaFileExcel className="text-green-600 text-xl" />
                                        <div>
                                            <p className="text-sm font-medium text-gray-800">
                                                {file.name}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {formatFileSize(file.size)}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => removeFile(index)}
                                        className="text-red-500 hover:text-red-700 p-1"
                                    >
                                        <FaTimes />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-row justify-center items-center gap-3 mt-3 w-full">
                        <button
                            className="w-1/2 py-3 rounded-lg border border-gray-300 bg-gray-100 text-black hover:bg-gray-200 cursor-pointer transition-colors"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button
                            className={`w-1/2 py-3 rounded-lg border border-gray-300 bg-black text-white cursor-pointer transition-color`}
                            onClick={handleImport}
                            disabled={selectedFiles.length === 0}
                        >
                            Import ({selectedFiles.length})
                        </button>
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
}

AddExcelModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    onFileUpload: PropTypes.func,
};

export default AddExcelModal;