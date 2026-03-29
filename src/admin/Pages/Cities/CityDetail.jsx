import React, { useState, useEffect } from "react";
import { MapPin, Star, ChevronLeft, Calendar, Globe, Clock, Users } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getCityById } from '../../../API/sAdminService';

function CityDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [city, setCity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      fetchCityDetail();
    }
  }, [id]);

  const fetchCityDetail = async () => {
    try {
      const response = await getCityById(id);
      if (response.data.success) {
        setCity(response.data.data.city);
      } else {
        setError(response.data.message || 'Failed to fetch city details');
      }
    } catch (error) {
      console.error('Error fetching city:', error);
      setError('Failed to load city details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const formatBestMonths = (months) => {
    if (!months || !Array.isArray(months)) return 'N/A';
    return months.map(month => month.charAt(0).toUpperCase() + month.slice(1)).join(', ');
  };

  const formatCoordinates = (location) => {
    if (!location?.coordinates) return 'N/A';
    const [lng, lat] = location.coordinates;
    return `${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E`;
  };

  if (loading) {
    return (
      <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#EAF892]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen">
        <div className="md:px-6 md:py-6 p-4">
          <div className="flex items-center mb-6">
            <button
              onClick={handleBack}
              className="w-12 h-12 rounded-full bg-white border flex items-center justify-center transition-colors hover:bg-gray-50 shadow-md"
              style={{ borderColor: '#000', color: '#000' }}
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          </div>
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            <div className="flex justify-between items-center">
              <span>{error}</span>
              <button
                onClick={fetchCityDetail}
                className="ml-4 bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!city) {
    return (
      <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen">
        <div className="md:px-6 md:py-6 p-4">
          <div className="flex items-center mb-6">
            <button
              onClick={handleBack}
              className="w-12 h-12 rounded-full bg-white border flex items-center justify-center transition-colors hover:bg-gray-50 shadow-md"
              style={{ borderColor: '#000', color: '#000' }}
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          </div>
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">City not found.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen">
      <div className="md:px-6 md:py-6 p-4">
        {/* Header with Back Button */}
        <div className="flex items-center mb-6">
          <button
            onClick={handleBack}
            className="w-12 h-12 rounded-full bg-white border flex items-center justify-center transition-colors hover:bg-gray-50 shadow-md"
            style={{ borderColor: '#000', color: '#000' }}
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        </div>
        <div className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden">
          {/* City Images */}
          {city.image && city.image.length > 0 ? (
            <div className="relative">
              <img
                src={city.image[0]}
                alt={city.name}
                className="w-full h-80 object-cover"
              />
              {city.image.length > 1 && (
                <div className="absolute bottom-4 right-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm">
                  +{city.image.length - 1} more
                </div>
              )}
            </div>
          ) : (
            <div className="w-full h-80 bg-gray-200 flex items-center justify-center">
              <span className="text-gray-500">No image available</span>
            </div>
          )}

          {/* City Info */}
          <div className="p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-bold text-gray-900">{city.name}</h1>
              <div className="flex items-center gap-2">
                {city.isActive !== undefined && (
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    city.isActive 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {city.isActive ? 'Active' : 'Inactive'}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-gray-600">
              <div className="flex items-center space-x-2">
                <MapPin className="w-5 h-5" />
                <span className="text-md">
                  {city.region ? `${city.region}, ` : ''}{city.country}
                </span>
              </div>
              {city.timezone && (
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">{city.timezone}</span>
                </div>
              )}
              {city.language && (
                <div className="flex items-center space-x-2">
                  <Globe className="w-4 h-4" />
                  <span className="text-sm">{city.language.toUpperCase()}</span>
                </div>
              )}
            </div>

            <p className="text-gray-700 leading-relaxed">{city.description}</p>

            {/* Status Badge */}
            {city.isActive !== undefined && (
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  city.isActive 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {city.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            )}

            {/* Extra Details */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
              <div className="bg-[#F9FAFB] p-4 rounded-lg">
                <h3 className="text-sm text-gray-500">Best Months to Visit</h3>
                <p className="text-sm font-semibold text-gray-800">
                  {formatBestMonths(city.bestMonthsToVisit)}
                </p>
              </div>
              <div className="bg-[#F9FAFB] p-4 rounded-lg">
                <h3 className="text-sm text-gray-500">Popular Season</h3>
                <p className="text-sm font-semibold text-gray-800 capitalize">
                  {city.popularSeason || 'N/A'}
                </p>
              </div>
              <div className="bg-[#F9FAFB] p-4 rounded-lg">
                <h3 className="text-sm text-gray-500">Coordinates</h3>
                <p className="text-sm font-semibold text-gray-800">
                  {formatCoordinates(city.location)}
                </p>
              </div>
            </div>

            {/* Additional Images */}
            {city.image && city.image.length > 1 && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">More Images</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {city.image.slice(1).map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`${city.name} ${index + 2}`}
                      className="w-full h-32 object-cover rounded-lg border"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Metadata */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="grid md:grid-cols-2 gap-4 text-xs text-gray-500">
                <div>
                  <p><span className="font-medium">Created:</span> {new Date(city.createdAt).toLocaleDateString()}</p>
                  <p><span className="font-medium">Updated:</span> {new Date(city.updatedAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p><span className="font-medium">Version:</span> {city.version || 1}</p>
                  <p><span className="font-medium">City ID:</span> {city.id}</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default CityDetail;
