import React, { useState, useRef } from 'react';
import { Upload, Image, X, Eye, Download, Link, Copy, CheckCircle, Trash2, AlertCircle } from 'lucide-react';
import { uploadImage } from '../../../API/cityAdminService';

function AddImage() {
    // Image Link Generator state
    const [linkGenerator, setLinkGenerator] = useState({
        uploadedImages: [],
        generatedLinks: [],
        copySuccess: '',
        uploading: false,
        error: ''
    });
    const linkGenImageInputRef = useRef(null);


    // Image Link Generator functions
    const handleLinkGenImageSelect = async (e) => {
        const files = Array.from(e.target.files);
        
        // Validate files
        for (const file of files) {
            if (!file.type.startsWith('image/')) {
                setLinkGenerator(prev => ({ ...prev, error: 'Please select only image files' }));
                return;
            }
            if (file.size > 10 * 1024 * 1024) {
                setLinkGenerator(prev => ({ ...prev, error: 'File size must be less than 10MB' }));
                return;
            }
        }
        
        setLinkGenerator(prev => ({ ...prev, uploading: true, error: '' }));
        
        try {
            for (const file of files) {
                const reader = new FileReader();
                reader.onload = async (e) => {
                    try {
                        const response = await uploadImage(file);
                        
                        if (response.data.success) {
                            const imageData = response.data.data;
                            const newImage = {
                                id: Date.now() + Math.random(),
                                file: file,
                                preview: e.target.result,
                                generatedUrl: imageData.url,
                                name: file.name,
                                size: imageData.size,
                                mimetype: imageData.mimetype
                            };
                            
                            setLinkGenerator(prev => ({
                                ...prev,
                                uploadedImages: [...prev.uploadedImages, newImage],
                                generatedLinks: [...prev.generatedLinks, {
                                    id: newImage.id,
                                    url: imageData.url,
                                    format: 'Uploaded Image Link',
                                    filename: imageData.filename,
                                    originalName: imageData.originalName
                                }]
                            }));
                        } else {
                            setLinkGenerator(prev => ({ ...prev, error: response.data.message || 'Upload failed' }));
                        }
                    } catch (error) {
                        console.error('Upload error:', error);
                        setLinkGenerator(prev => ({ ...prev, error: 'Failed to upload image. Please try again.' }));
                    }
                };
                reader.readAsDataURL(file);
            }
        } catch (error) {
            console.error('File processing error:', error);
            setLinkGenerator(prev => ({ ...prev, error: 'Failed to process files' }));
        } finally {
            setLinkGenerator(prev => ({ ...prev, uploading: false }));
        }
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text).then(() => {
            setLinkGenerator(prev => ({ ...prev, copySuccess: text }));
            setTimeout(() => {
                setLinkGenerator(prev => ({ ...prev, copySuccess: '' }));
            }, 2000);
        });
    };

    const deleteGeneratedLink = (id) => {
        setLinkGenerator(prev => ({
            ...prev,
            generatedLinks: prev.generatedLinks.filter(link => link.id !== id),
            uploadedImages: prev.uploadedImages.filter(image => image.id !== id)
        }));
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };


    const renderLinkGeneratorSection = () => (
        <div className="space-y-8">
            {/* Image Link Generator Section */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
                <h2 className="text-2xl font-semibold text-gray-800 mb-6">Image Link Generator</h2>
                
                {/* Loading State */}
                {linkGenerator.uploading && (
                    <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-center justify-center gap-3">
                            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                            <span className="text-blue-800 font-medium">Uploading images to server...</span>
                        </div>
                        <div className="mt-2 bg-blue-200 rounded-full h-2">
                            <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{width: '60%'}}></div>
                        </div>
                    </div>
                )}

                {/* Error Message */}
                {linkGenerator.error && (
                    <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3">
                        <div className="flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 text-red-600" />
                            <span className="text-red-800 text-sm">{linkGenerator.error}</span>
                        </div>
                    </div>
                )}

                {/* Upload Area for Link Generator */}
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center mb-6 hover:border-[#EAF892] transition-colors">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Upload Images to Generate Links</h3>
                    <p className="text-gray-500 mb-4">Upload your images and get shareable links instantly</p>
                    <p className="text-gray-400 text-xs mb-4">Supports: JPG, PNG, GIF, WebP (max 10MB each)</p>
                    <button
                        onClick={() => linkGenImageInputRef.current?.click()}
                        disabled={linkGenerator.uploading}
                        className="bg-[#EAF892] text-black px-6 py-2 rounded-lg hover:bg-[#006666] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 mx-auto"
                    >
                        {linkGenerator.uploading ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                Uploading...
                            </>
                        ) : (
                            'Choose Images'
                        )}
                    </button>
                    <input
                        ref={linkGenImageInputRef}
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleLinkGenImageSelect}
                        className="hidden"
                        disabled={linkGenerator.uploading}
                    />
                </div>

                {/* Uploaded Images Grid */}
                {linkGenerator.uploadedImages.length > 0 && (
                    <div className="mb-6">
                        <h3 className="text-lg font-medium text-gray-700 mb-4">Uploaded Images</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {linkGenerator.uploadedImages.map((image) => (
                                <div key={image.id} className="relative bg-gray-50 rounded-lg overflow-hidden">
                                    <div className="aspect-video relative">
                                        <img
                                            src={image.preview}
                                            alt={image.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="p-3">
                                        <p className="text-sm font-medium text-gray-800 truncate" title={image.name}>{image.name}</p>
                                        <p className="text-xs text-gray-500">{formatFileSize(image.size)} • {image.mimetype}</p>
                                        <p className="text-xs text-green-600">✓ Uploaded successfully</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Generated Links */}
                {linkGenerator.generatedLinks.length > 0 && (
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium text-gray-700">Generated Links</h3>
                        {linkGenerator.generatedLinks.map((link) => (
                            <div key={link.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <p className="text-sm font-medium text-gray-600">{link.format}</p>
                                        {link.originalName && (
                                            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                                {link.originalName}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-800 break-all font-mono bg-gray-100 p-2 rounded">{link.url}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => copyToClipboard(link.url)}
                                        className="p-2 bg-[#EAF892] text-white rounded-lg hover:bg-[#006666] transition-colors"
                                    >
                                        {linkGenerator.copySuccess === link.url ? (
                                            <CheckCircle className="w-4 h-4" />
                                        ) : (
                                            <Copy className="w-4 h-4" />
                                        )}
                                    </button>
                                    <button
                                        onClick={() => deleteGeneratedLink(link.id)}
                                        className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <div className="lg:ml-[290px] bg-transparent min-h-screen px-4 lg:px-6 py-3 lg:py-5">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Image Link Generator</h1>
                <p className="text-gray-600">Upload images and generate shareable links instantly</p>
            </div>

            {/* Image Link Generator Content */}
            {renderLinkGeneratorSection()}
        </div>
    );
}

export default AddImage;