import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapPin, Phone, Mail, Globe, Star, ChevronLeft, Edit, Trash2 } from 'lucide-react';
import { getHelpfulThingById } from '../../../API/cityAdminService';
import UpdateHelpfullThingsModal from '../../Modals/HelpfulThingModals/UpdateHelpfulThingModal';
import DeleteHelpfullThingsModal from '../../../CityAdmin/Modals/HelpfullThingsModals/DeleteHelpfullThingsModal';

function CityAdminHelpfullThingsDetail() {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [helpfulThing, setHelpfulThing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { id } = useParams();

  // Fetch helpful thing data on component mount
  useEffect(() => {
    if (id) {
      fetchHelpfulThing();
    }
  }, [id]);

  const fetchHelpfulThing = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getHelpfulThingById(id);
      if (response.data.success) {
        setHelpfulThing(response.data.data.helpfulThing);
      } else {
        setError(response.data.message || 'Failed to fetch helpful thing details');
      }
    } catch (error) {
      console.error('Error fetching helpful thing:', error);
      setError('Failed to fetch helpful thing details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleUpdateSuccess = () => {
    setIsUpdateModalOpen(false);
    fetchHelpfulThing(); // Refresh data after update
  };

  const handleDeleteSuccess = () => {
    setIsDeleteModalOpen(false);
    navigate('/cityAdmin/helpful-things'); // Navigate back to list
  };

  // Loading state
  if (loading) {
    return (
      <div className="lg:ml-[287px] min-h-screen" style={{ backgroundColor: '#F4F8FC' }}>
        <div className="px-4 py-6 md:px-6 md:py-8 flex items-center justify-center min-h-screen">
          <p className="text-gray-500 text-lg">Loading helpful thing details...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="lg:ml-[287px] min-h-screen" style={{ backgroundColor: '#F4F8FC' }}>
        <div className="px-4 py-6 md:px-6 md:py-8 flex flex-col items-center justify-center min-h-screen">
          <p className="text-red-500 text-lg mb-4">{error}</p>
          <button 
            onClick={fetchHelpfulThing}
            className="bg-[#171716] text-white px-4 py-2 rounded-lg hover:bg-[#2a2a2a] transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Not found state
  if (!helpfulThing) {
    return (
      <div className="lg:ml-[287px] min-h-screen" style={{ backgroundColor: '#F4F8FC' }}>
        <div className="px-4 py-6 md:px-6 md:py-8 flex items-center justify-center min-h-screen">
          <p className="text-gray-500 text-lg">Helpful thing not found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="lg:ml-[287px] min-h-screen bg-transparent">
      <div className="px-4 py-6 md:px-6 md:py-8">
        {/* Header with Back Button */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={handleBack}
            className="w-12 h-12 rounded-full bg-white border flex items-center justify-center transition-colors hover:bg-gray-50 shadow-md"
            style={{ borderColor: '#000', color: '#000' }}
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="flex space-x-3">
            <button
              onClick={() => setIsUpdateModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-white rounded-lg border transition-colors hover:bg-gray-50"
              style={{ borderColor: '#000', color: '#000' }}
            >
              <Edit className="w-4 h-4" />
              <span className="font-medium">Edit</span>
            </button>
            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg transition-colors hover:bg-red-700"
            >
              <Trash2 className="w-4 h-4" />
              <span className="font-medium">Delete</span>
            </button>
          </div>
        </div>
        <div className="bg-white rounded-2xl overflow-hidden shadow-lg mb-8" style={{ borderColor: '#000', borderWidth: '1px' }}>
          {/* Image Gallery */}
          {helpfulThing.images && helpfulThing.images.length > 0 && (
            <div className="relative">
              <div className="h-64 md:h-80 lg:h-96 overflow-hidden">
                <img
                  src={helpfulThing.images[selectedImageIndex] || '/placeholder-helpful.jpg'}
                  alt={`${helpfulThing.title} view ${selectedImageIndex + 1}`}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                />
                <div className="absolute top-4 right-4 rounded-full px-3 py-1 text-sm font-medium text-white" style={{ backgroundColor: 'rgba(0, 128, 128, 0.9)' }}>
                  {selectedImageIndex + 1} / {helpfulThing.images.length}
                </div>
              </div>
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
                <div className="flex space-x-2 rounded-lg px-6 py-2" style={{ backgroundColor: 'rgba(0, 128, 128, 0.3)' }}>
                  {helpfulThing.images.map((img, imgIdx) => (
                    <button
                      key={imgIdx}
                      onClick={() => setSelectedImageIndex(imgIdx)}
                      className={`w-12 h-8 rounded-md overflow-hidden border-2 transition-all ${
                        selectedImageIndex === imgIdx ? 'scale-110' : 'hover:opacity-80'
                      }`}
                      style={{
                        borderColor: selectedImageIndex === imgIdx ? '#000' : '#b3d9d9'
                      }}
                    >
                      <img
                        src={img}
                        alt={`Thumbnail ${imgIdx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Content Section */}
          <div className="p-6 md:p-8">
            {/* Header */}
            <div className="mb-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold mb-2 text-gray-900">{helpfulThing.title}</h1>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    {helpfulThing.address && (
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-4 h-4" />
                        <span>{helpfulThing.address}</span>
                      </div>
                    )}
                    <span className="font-medium" style={{ color: '#000' }}>Active</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500">{helpfulThing.city?.name || 'City'}</div>
                  <div className="text-xs mt-1 text-gray-400">{helpfulThing.category?.name || 'General'}</div>
                </div>
              </div>
              <p className="leading-relaxed text-gray-700">{helpfulThing.description}</p>
            </div>

            {/* Contact Info */}
            {helpfulThing.contactInfo && (
              <div className="rounded-xl p-6 mb-6" style={{ backgroundColor: '#f0f8f8' }}>
                <h3 className="text-xl font-semibold mb-4 text-gray-900">Contact Information</h3>
                <div className="grid md:grid-cols-1 gap-4">
                  <div className="flex items-center space-x-3 p-3 bg-white rounded-lg" style={{ borderColor: '#000', borderWidth: '1px' }}>
                    <Phone className="w-5 h-5" style={{ color: '#000' }} />
                    <div>
                      <div className="text-sm text-gray-600">Contact Info</div>
                      <div className="text-sm font-medium" style={{ color: '#000' }}>{helpfulThing.contactInfo}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* External Links */}
            {helpfulThing.externalLinks?.length > 0 && (
              <div className="rounded-xl p-6" style={{ backgroundColor: '#f0f8f8' }}>
                <h3 className="text-xl font-semibold mb-4 text-gray-900">External Links</h3>
                <ul className="space-y-2">
                  {helpfulThing.externalLinks.map((link, i) => (
                    <li key={i}>
                      <a
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm hover:underline transition-colors"
                        style={{ color: '#000' }}
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* Modals */}
      <UpdateHelpfullThingsModal
        isOpen={isUpdateModalOpen}
        onClose={handleUpdateSuccess}
        helpfulThing={helpfulThing}
      />
      <DeleteHelpfullThingsModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        helpfulThing={helpfulThing}
        onConfirm={handleDeleteSuccess}
      />
    </div>
  );
}

export default CityAdminHelpfullThingsDetail;