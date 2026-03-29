import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from 'react-router-dom';
import {
  MapPin,
  Star,
  Phone,
  Globe,
  Utensils,
  Calendar,
  Clock,
  Info,
  ChevronLeft,
  Edit,
  Trash2,
} from "lucide-react";
import { getTouristAttractionById } from "../../../API/cityAdminService";
import UpdateTouristAttractionModal from "../../../CityAdmin/Modals/TouristAttractionsModals/UpdateTouristAttractionModal";
import DeleteTouristAttractionModal from "../../../CityAdmin/Modals/TouristAttractionsModals/DeleteTouristAttractionModal";

function CityAdminTouristAttractonsDetail() {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [touristAttraction, setTouristAttraction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { id } = useParams();

  // Fetch tourist attraction data on component mount
  useEffect(() => {
    if (id) {
      fetchTouristAttraction();
    }
  }, [id]);

  const fetchTouristAttraction = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getTouristAttractionById(id);
      if (response.data.success) {
        setTouristAttraction(response.data.data.touristicAttraction);
      } else {
        setError(response.data.message || 'Failed to fetch tourist attraction details');
      }
    } catch (error) {
      console.error('Error fetching tourist attraction:', error);
      setError('Failed to fetch tourist attraction details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const placeholderImages = [
    "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1549144511-f099e773c147?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=600&fit=crop"
  ];

  const getPriceLevelLabel = (level) => {
    switch (level) {
      case "economic":
        return "Economic";
      case "moderate":
        return "Moderate";
      case "luxury":
        return "Luxury";
      default:
        return "Moderate";
    }
  };

  const formatOpeningHours = (opensAt, closesAt, reopens, reopensAt, closesAgainAt) => {
    if (!opensAt && !closesAt) return "Hours not specified";
    
    let hours = `${opensAt || 'N/A'} - ${closesAt || 'N/A'}`;
    if (reopens && reopensAt && closesAgainAt) {
      hours += `, ${reopensAt} - ${closesAgainAt}`;
    }
    return hours;
  };

  const handleBack = () => {
    navigate(-1);
  };

  if (loading) {
    return (
      <div className="lg:ml-[287px] min-h-screen" style={{ backgroundColor: '#F4F8FC' }}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#000]"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="lg:ml-[287px] min-h-screen" style={{ backgroundColor: '#F4F8FC' }}>
        <div className="flex flex-col items-center justify-center min-h-screen">
          <div className="text-red-600 text-lg mb-4">{error}</div>
          <button
            onClick={fetchTouristAttraction}
            className="px-4 py-2 bg-[#000] text-white rounded-lg hover:bg-[#006666]"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!touristAttraction) {
    return (
      <div className="lg:ml-[287px] min-h-screen" style={{ backgroundColor: '#F4F8FC' }}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-gray-600 text-lg">Tourist attraction not found</div>
        </div>
      </div>
    );
  }

  const images = touristAttraction.images && touristAttraction.images.length > 0 
    ? touristAttraction.images 
    : placeholderImages;

  return (
    <div className="lg:ml-[287px] min-h-screen bg-transparent">
      <div className="  px-4 py-6 md:px-6 md:py-8">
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
        <div
          className="bg-white rounded-2xl overflow-hidden shadow-lg mb-8"
          style={{ borderColor: '#000', borderWidth: '1px' }}
        >
            {/* Image Gallery */}
            <div className="relative">
              <div className="h-64 md:h-80 lg:h-96 overflow-hidden">
                <img
                  src={images[selectedImageIndex]}
                  alt={`${touristAttraction.name} image ${selectedImageIndex + 1}`}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                />
                <div className="absolute top-4 right-4 rounded-full px-3 py-1 text-sm font-medium text-white" style={{ backgroundColor: 'rgba(0, 128, 128, 0.9)' }}>
                  {selectedImageIndex + 1} / {images.length}
                </div>
              </div>
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
                <div className="flex space-x-2 rounded-lg px-6 py-2" style={{ backgroundColor: 'rgba(0, 128, 128, 0.3)' }}>
                  {images.map((img, imgIdx) => (
                    <button
                      key={imgIdx}
                      onClick={() => setSelectedImageIndex(imgIdx)}
                      className={`w-12 h-8 rounded-md overflow-hidden border-2 transition-all ${selectedImageIndex === imgIdx
                          ? "scale-110"
                          : "hover:opacity-80"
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

            {/* Content Section */}
            <div className="p-6 md:p-8">
              {/* Header */}
              <div className="mb-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                      {touristAttraction.name}
                    </h1>
                    <div className="flex items-center space-x-4 text-gray-600 flex-wrap">
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-4 h-4" style={{ color: '#000' }} />
                        <span className="text-sm">{touristAttraction.address}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 fill-current" style={{ color: '#000' }} />
                        <span className="text-sm font-medium">
                          {touristAttraction.recommendationWeight}/10
                        </span>
                      </div>
                      {touristAttraction.category && (
                        <div className="text-sm font-semibold" style={{ color: '#000' }}>
                          {touristAttraction.category.name}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold" style={{ color: '#000' }}>
                      {touristAttraction.priceRange}
                    </div>
                    <div className="text-sm text-gray-500">
                      {getPriceLevelLabel(touristAttraction.priceLevel)}
                    </div>
                  </div>
                </div>
                {touristAttraction.shortDescription && (
                                <p className="text-gray-600 text-sm italic">
                                    {touristAttraction.shortDescription}
                                </p>
                            )}
                <p className="text-gray-700 leading-relaxed">
                  {touristAttraction.description}
                </p>
              </div>

              {/* Info Cards */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                <div className="p-4 rounded-xl text-center" style={{ backgroundColor: '#f0f8f8' }}>
                  <Calendar className="w-6 h-6 mx-auto mb-2" style={{ color: '#000' }} />
                  <div className="text-sm text-gray-600">Seasons</div>
                  <div className="text-gray-900 font-semibold">
                    {touristAttraction.availableSeasons && touristAttraction.availableSeasons.length > 0 
                      ? touristAttraction.availableSeasons.join(", ") 
                      : "All seasons"}
                  </div>
                </div>
                <div className="p-4 rounded-xl text-center" style={{ backgroundColor: '#f0f8f8' }}>
                  <Clock className="w-6 h-6 mx-auto mb-2" style={{ color: '#000' }} />
                  <div className="text-sm text-gray-600">Duration</div>
                  <div className="text-gray-900 font-semibold">
                    {touristAttraction.durationMinutes} min
                  </div>
                </div>
                <div className="p-4 rounded-xl text-center" style={{ backgroundColor: '#f0f8f8' }}>
                  <Utensils className="w-6 h-6 mx-auto mb-2" style={{ color: '#000' }} />
                  <div className="text-sm text-gray-600">Meals</div>
                  <div className="text-gray-900 font-semibold">
                    {touristAttraction.includesMeal ? "Included" : "Not Included"}
                  </div>
                </div>
                <div className="p-4 rounded-xl text-center" style={{ backgroundColor: '#f0f8f8' }}>
                  <div className="text-xl mb-2" style={{ color: '#000' }}>🧭</div>
                  <div className="text-sm text-gray-600">Travel Styles</div>
                  <div className="text-gray-900 font-semibold">
                    {touristAttraction.travelStyles && touristAttraction.travelStyles.length > 0 
                      ? touristAttraction.travelStyles.join(", ") 
                      : "Various"}
                  </div>
                </div>
                <div className="p-4 rounded-xl text-center" style={{ backgroundColor: '#f0f8f8' }}>
                  <div className="text-xl mb-2" style={{ color: '#000' }}>📅</div>
                  <div className="text-sm text-gray-600">Reservation</div>
                  <div className="text-gray-900 font-semibold">
                    {touristAttraction.requiresReservation ? "Required" : "Not Required"}
                  </div>
                </div>
                <div className="p-4 rounded-xl text-center" style={{ backgroundColor: '#f0f8f8' }}>
                  <div className="text-xl mb-2" style={{ color: '#000' }}>♿</div>
                  <div className="text-sm text-gray-600">Accessibility</div>
                  <div className="text-gray-900 font-semibold">
                    {touristAttraction.isWheelchairAccessible ? "Wheelchair Accessible" : "Not Accessible"}
                  </div>
                </div>
              </div>


              {/* Opening Hours */}
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Opening Hours
                </h3>
                <p className="text-sm text-gray-700">
                  {formatOpeningHours(
                    touristAttraction.opensAt,
                    touristAttraction.closesAt,
                    touristAttraction.reopens,
                    touristAttraction.reopensAt,
                    touristAttraction.closesAgainAt
                  )}
                </p>
              </div>

              {/* Contact Info */}
              {(touristAttraction.website || touristAttraction.phone) && (
                <div className="rounded-xl p-6 mb-6" style={{ backgroundColor: '#f0f8f8' }}>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">
                    Contact Information
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {touristAttraction.website && (
                      <a
                        href={touristAttraction.website}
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
                          <div className="text-sm font-medium" style={{ color: '#000' }}>
                            Visit
                          </div>
                        </div>
                      </a>
                    )}
                    {touristAttraction.phone && (
                      <a
                        href={`tel:${touristAttraction.phone}`}
                        className="flex items-center space-x-3 p-3 bg-white rounded-lg transition-colors group hover:opacity-90"
                        style={{ borderColor: '#000', borderWidth: '1px' }}
                        onMouseEnter={(e) => e.target.closest('a').style.backgroundColor = '#e6f2f2'}
                        onMouseLeave={(e) => e.target.closest('a').style.backgroundColor = 'white'}
                      >
                        <Phone className="w-5 h-5" style={{ color: '#000' }} />
                        <div>
                          <div className="text-sm text-gray-600">Phone</div>
                          <div className="text-sm font-medium" style={{ color: '#000' }}>
                            {touristAttraction.phone}
                          </div>
                        </div>
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Special Notes */}
              {touristAttraction.specialNotes && (
                <div className="p-4 rounded-xl flex items-start space-x-3" style={{ backgroundColor: '#f0f8f8' }}>
                  <Info className="w-5 h-5 mt-0.5" style={{ color: '#000' }} />
                  <p className="text-sm text-gray-700">{touristAttraction.specialNotes}</p>
                </div>
              )}

              {/* Related Attraction */}
              {touristAttraction.relatedAttraction && (
                <div className="mt-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">
                    Related Attraction
                  </h3>
                  <div
                    onClick={() => navigate(`/sadmin/TouristAttractions/${touristAttraction.relatedAttraction.id}`)}
                    className="rounded-xl overflow-hidden cursor-pointer transition-all hover:shadow-xl border"
                    style={{ borderColor: '#000' }}
                  >
                    <div className="flex flex-col md:flex-row">
                      {/* Image */}
                      <div className="md:w-1/3 h-34 md:h-auto">
                        <img
                          src={touristAttraction.relatedAttraction.images?.[0] || placeholderImages[0]}
                          alt={touristAttraction.relatedAttraction.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {/* Content */}
                      <div className="md:w-2/3 p-5 bg-white">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h4 className="text-lg font-bold text-gray-900 mb-2">
                              {touristAttraction.relatedAttraction.name}
                            </h4>
                            {touristAttraction.relatedAttraction.shortDescription && (
                              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                {touristAttraction.relatedAttraction.shortDescription}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-3">
                          {touristAttraction.relatedAttraction.category && (
                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50">
                              <span className="text-xs font-medium text-blue-800">
                                {touristAttraction.relatedAttraction.category.name}
                              </span>
                            </div>
                          )}
                          {touristAttraction.relatedAttraction.priceLevel && (
                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-50">
                              <span className="text-xs font-medium text-green-800 capitalize">
                                {touristAttraction.relatedAttraction.priceLevel}
                              </span>
                            </div>
                          )}
                          {touristAttraction.relatedAttraction.durationMinutes && (
                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-50">
                              <Clock className="w-3.5 h-3.5 text-purple-600" />
                              <span className="text-xs font-medium text-purple-800">
                                {touristAttraction.relatedAttraction.durationMinutes} min
                              </span>
                            </div>
                          )}
                          {touristAttraction.relatedAttraction.city && (
                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-50">
                              <MapPin className="w-3.5 h-3.5 text-gray-600" />
                              <span className="text-xs font-medium text-gray-800">
                                {touristAttraction.relatedAttraction.city.name}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
        </div>
      </div>

      {/* Modals */}
      <UpdateTouristAttractionModal
        isOpen={isUpdateModalOpen}
        onClose={() => {setIsUpdateModalOpen(false), fetchTouristAttraction();}}
        touristAttraction={touristAttraction}
      />
      <DeleteTouristAttractionModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        touristAttraction={touristAttraction}
        onConfirm={() => navigate(-1)}
      />
    </div>
  );
}

export default CityAdminTouristAttractonsDetail;