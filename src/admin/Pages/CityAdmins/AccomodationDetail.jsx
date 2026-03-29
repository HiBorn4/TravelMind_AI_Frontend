import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapPin, Users, Wifi, Car, Utensils, Monitor, Wind, Home, Star, Phone, Mail, Globe, Heart, ChevronLeft, Edit, Trash2 } from 'lucide-react';
import { getAccommodationById } from '../../../API/cityAdminService';
import UpdateAccommodationModal from '../../Modals/AccommodationModals/UpdateAccommodationModal';
import DeleteAccomodationModal from '../../../CityAdmin/Modals/AccomodationModals/DeleteAccomodationModal';


function AccomodationDetail() {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [accommodation, setAccommodation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { id } = useParams();

  // Fetch accommodation data on component mount
  useEffect(() => {
    if (id) {
      fetchAccommodationDetails();
    }
  }, [id]);

  const fetchAccommodationDetails = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getAccommodationById(id);
      if (response.data.success) {
        setAccommodation(response.data.data.accommodation);
      } else {
        setError(response.data.message || 'Failed to fetch accommodation details');
      }
    } catch (error) {
      console.error('Error fetching accommodation details:', error);
      if (error.response?.status === 404) {
        setError('Accommodation not found');
      } else if (error.response?.status === 403) {
        setError('Access denied: You can only view accommodations in your assigned city');
      } else {
        setError('Failed to fetch accommodation details. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const getAmenityIcon = (amenity) => {
    const iconMap = {
      'WIFI': <Wifi className="w-4 h-4" />,
      'KITCHEN': <Utensils className="w-4 h-4" />,
      'AIR CONDITIONING': <Wind className="w-4 h-4" />,
      'TV': <Monitor className="w-4 h-4" />,
      'ELEVATOR': <Home className="w-4 h-4" />,
      'PARKING': <Car className="w-4 h-4" />,
      'FAMILY ROOMS': <Users className="w-4 h-4" />,
      'POOL': <Home className="w-4 h-4" />,
      'GYM': <Home className="w-4 h-4" />,
      'RESTAURANT': <Utensils className="w-4 h-4" />,
      'SPA': <Heart className="w-4 h-4" />,
      'BBQ': <Home className="w-4 h-4" />
    };
    return iconMap[amenity] || <Home className="w-4 h-4" />;
  };

  const getPriceLevelLabel = (priceLevel) => {
    switch (priceLevel) {
      case 'economic':
        return 'Economic';
      case 'moderate':
        return 'Moderate';
      case 'luxury':
        return 'Luxury';
      default:
        return 'Moderate';
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  // Loading state
  if (loading) {
    return (
      <div className="lg:ml-[287px] min-h-screen" style={{ backgroundColor: '#F4F8FC' }}>
        <div className="px-4 py-6 md:px-6 md:py-8">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#000] mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading accommodation details...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !accommodation) {
    return (
      <div className="lg:ml-[287px] min-h-screen" style={{ backgroundColor: '#F4F8FC' }}>
        <div className="px-4 py-6 md:px-6 md:py-8">
          <div className="text-center py-12">
            <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg inline-block">
              {error || 'Accommodation not found'}
            </div>
            <button 
              onClick={() => navigate(-1)}
              className="mt-4 px-4 py-2 bg-[#000] text-white rounded-lg hover:bg-[#006666] transition-colors"
            >
              Go Back
            </button>
          </div>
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
            
            {/* Image Gallery Section */}
            <div className="relative">
              <div className="h-64 md:h-80 lg:h-96 overflow-hidden">
                <img
                  src={accommodation.images && accommodation.images.length > 0 
                    ? accommodation.images[selectedImageIndex] 
                    : 'https://via.placeholder.com/800x600?text=No+Image'}
                  alt={`${accommodation.name} view ${selectedImageIndex + 1}`}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/800x600?text=No+Image';
                  }}
                />
                {accommodation.images && accommodation.images.length > 0 && (
                  <div className="absolute top-4 right-4 rounded-full px-3 py-1 text-sm font-medium text-white" style={{ backgroundColor: 'rgba(0, 128, 128, 0.9)' }}>
                    {selectedImageIndex + 1} / {accommodation.images.length}
                  </div>
                )}
              </div>
              
              {/* Image thumbnails */}
              {accommodation.images && accommodation.images.length > 1 && (
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
                  <div className="flex space-x-2 rounded-lg px-6 py-2" style={{ backgroundColor: 'rgba(0, 128, 128, 0.3)' }}>
                    {accommodation.images.slice(0, 5).map((img, imgIdx) => (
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
              )}
            </div>

            <div className="p-6 md:p-8">
              {/* Header Section */}
              <div className="mb-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">{accommodation.name}</h1>
                    <div className="flex items-center space-x-4 text-gray-600">
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-4 h-4" style={{ color: '#000' }} />
                        <span className="text-sm">{accommodation.address}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 fill-current" style={{ color: '#000' }} />
                        <span className="text-sm font-medium">{accommodation.recommendationWeight}</span>
                        <span className="text-sm text-gray-500">Recommendation Weight</span>
                      </div>
                      <div className="text-sm font-semibold" style={{ color: '#000' }}>
                        {accommodation.city?.name || 'Unknown City'}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold" style={{ color: '#000' }}>
                      {accommodation.pricePerNight} RON
                    </div>
                    <div className="text-sm text-gray-500">per night</div>
                    <div className="text-xs text-gray-500 mt-1 italic">
                      {getPriceLevelLabel(accommodation.priceLevel)} • {accommodation.category?.name || 'Unknown'}
                    </div>
                  </div>
                </div>
                {accommodation.shortDescription && (
                  <p className="text-gray-600 leading-relaxed mt-2 text-sm italic">{accommodation.shortDescription}</p>
                )}
                <p className="text-gray-700 leading-relaxed">{accommodation.description}</p>
                
              </div>

              {/* Key Info Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="p-4 rounded-xl text-center" style={{ backgroundColor: '#f0f8f8' }}>
                  <Users className="w-6 h-6 mx-auto mb-2" style={{ color: '#000' }} />
                  <div className="text-sm text-gray-600">Max Guests</div>
                  <div className="font-semibold text-gray-900">{accommodation.maxGuests || 'N/A'}</div>
                </div>
              
                <div className="p-4 rounded-xl text-center" style={{ backgroundColor: '#f0f8f8' }}>
                  <Home className="w-6 h-6 mx-auto mb-2" style={{ color: '#000' }} />
                  <div className="text-sm text-gray-600">Min Nights Stay</div>
                  <div className="font-semibold text-gray-900">{accommodation.minimumNightsStay || '1'} {accommodation.minimumNightsStay === 1 ? 'night' : 'nights'}</div>
                </div>
              
                <div className="p-4 rounded-xl text-center" style={{ backgroundColor: '#f0f8f8' }}>
                  <Star className="w-6 h-6 mx-auto mb-2" style={{ color: '#000' }} />
                  <div className="text-sm text-gray-600">Recommendation Weight</div>
                  <div className="font-semibold text-gray-900">{accommodation.recommendationWeight || 'N/A'}/5</div>
                </div>
              </div>

              {/* Amenities Section */}
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Amenities</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {accommodation.amenities && accommodation.amenities.length > 0 ? (
                    accommodation.amenities.map((amenity, i) => (
                      <div key={i} className="flex items-center space-x-3 p-3 rounded-lg transition-colors" style={{ backgroundColor: '#f0f8f8' }}
                           onMouseEnter={(e) => e.target.closest('div').style.backgroundColor = '#e6f2f2'}
                           onMouseLeave={(e) => e.target.closest('div').style.backgroundColor = '#f0f8f8'}>
                        <div style={{ color: '#000' }}>
                          {getAmenityIcon(amenity)}
                        </div>
                        <span className="text-gray-700 text-sm font-medium">{amenity}</span>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full text-center text-gray-500 py-4">
                      No amenities listed
                    </div>
                  )}
                </div>
              </div>

              {/* Family Friendly Section */}
              {accommodation.allowsFamilies && (
                <div className="mb-8 p-4 rounded-xl" style={{ backgroundColor: '#f0f8f8', borderColor: '#000', borderWidth: '1px' }}>
                  <div className="flex items-center space-x-3">
                    <Users className="w-5 h-5 flex-shrink-0" style={{ color: '#000' }} />
                    <div>
                      <h4 className="font-semibold" style={{ color: '#000' }}>Family Friendly</h4>
                      <p className="text-gray-700 text-sm">This accommodation welcomes families and provides family-friendly amenities.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Contact Information */}
              <div className="rounded-xl p-6" style={{ backgroundColor: '#f0f8f8' }}>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Contact Information</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {accommodation.website && (
                    <a 
                      href={accommodation.website} 
                      className="flex items-center space-x-3 p-3 bg-white rounded-lg transition-colors group hover:opacity-90"
                      style={{ borderColor: '#000', borderWidth: '1px' }}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={(e) => e.target.closest('a').style.backgroundColor = '#e6f2f2'}
                      onMouseLeave={(e) => e.target.closest('a').style.backgroundColor = 'white'}
                    >
                      <Globe className="w-5 h-5" style={{ color: '#000' }} />
                      <div>
                        <div className="text-sm text-gray-600">Website</div>
                        <div className="text-sm font-medium" style={{ color: '#000' }}>Visit Property</div>
                      </div>
                    </a>
                  )}
                  {accommodation.phone && (
                    <a 
                      href={`tel:${accommodation.phone}`}
                      className="flex items-center space-x-3 p-3 bg-white rounded-lg transition-colors group hover:opacity-90"
                      style={{ borderColor: '#000', borderWidth: '1px' }}
                      onMouseEnter={(e) => e.target.closest('a').style.backgroundColor = '#e6f2f2'}
                      onMouseLeave={(e) => e.target.closest('a').style.backgroundColor = 'white'}
                    >
                      <Phone className="w-5 h-5" style={{ color: '#000' }} />
                      <div>
                        <div className="text-sm text-gray-600">Phone</div>
                        <div className="text-sm font-medium" style={{ color: '#000' }}>{accommodation.phone}</div>
                      </div>
                    </a>
                  )}
                  {accommodation.googleMapUrl && (
                    <a 
                      href={accommodation.googleMapUrl}
                      className="flex items-center space-x-3 p-3 bg-white rounded-lg transition-colors group hover:opacity-90"
                      style={{ borderColor: '#000', borderWidth: '1px' }}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={(e) => e.target.closest('a').style.backgroundColor = '#e6f2f2'}
                      onMouseLeave={(e) => e.target.closest('a').style.backgroundColor = 'white'}
                    >
                      <MapPin className="w-5 h-5" style={{ color: '#000' }} />
                      <div>
                        <div className="text-sm text-gray-600">Location</div>
                        <div className="text-sm font-medium" style={{ color: '#000' }}>View on Map</div>
                      </div>
                    </a>
                  )}
                
                </div>
              </div>

            </div>
          </div>
      </div>

      {/* Modals */}
      <UpdateAccommodationModal
        isOpen={isUpdateModalOpen}
        onClose={() => {
          setIsUpdateModalOpen(false);
          // Refresh data after update
          fetchAccommodationDetails();
        }}
        accommodation={accommodation}
        onUpdate={fetchAccommodationDetails}
      />
      <DeleteAccomodationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        accommodation={accommodation}
        onDelete={() => {
          // Navigate back after successful delete
          navigate('/cityAdmin/accommodations');
        }}
      />
    </div>
  );
}

export default AccomodationDetail;