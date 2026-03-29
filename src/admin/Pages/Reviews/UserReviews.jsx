import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getUserReviews } from '../../../API/sAdminService';
import { Star, MapPin, Calendar, ArrowLeft } from 'lucide-react';

function UserReviews() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const userId = params.get('userId');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reviews, setReviews] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      if (!userId) return;
      setLoading(true);
      setError('');
      try {
        const res = await getUserReviews(userId);
        if (res.data && res.data.success) {
          setReviews(res.data.data.reviews || []);
          setUser(res.data.data.user || null);
        } else if (res.data) {
          // some backends return success:false
          setError(res.data.message || 'Failed to fetch reviews');
        } else {
          setError('Failed to fetch reviews');
        }
      } catch (err) {
        console.error(err);
        setError('Failed to fetch reviews');
      } finally {
        setLoading(false);
      }
    };

    fetch();
  }, [userId]);

  // Helper function to render star rating
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Star key={`full-${i}`} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
      );
    }

    if (hasHalfStar) {
      stars.push(
        <Star key="half" className="w-4 h-4 fill-yellow-400 text-yellow-400" style={{ clipPath: 'inset(0 50% 0 0)' }} />
      );
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <Star key={`empty-${i}`} className="w-4 h-4 text-gray-300" />
      );
    }

    return stars;
  };

  return (
    <div className="bg-transparent lg:ml-[290px] min-h-screen p-4 ">
      <div className="">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
          </div>
          {user && (
            <div className="flex items-center gap-4 ml-14">
              {user.profileImage ? (
                <img src={user.profileImage} alt={user.firstName} className="w-12 h-12 rounded-full object-cover" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-gray-700 font-semibold">{user.firstName?.[0]}{user.lastName?.[0]}</div>
              )}
              <div>
                <p className="font-medium text-gray-900">{user.firstName} {user.lastName}</p>
                <p className="text-sm text-gray-500">{user.email}</p>
              </div>
            </div>
          )}
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {/* Reviews Grid with Skeletons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {loading ? (
            // Skeleton Loaders
            [...Array(4)].map((_, index) => (
              <div
                key={index}
                className="bg-white rounded-xl border border-[#EBEBEC] p-5 shadow-sm animate-pulse"
              >
                {/* Header Skeleton */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="h-5 w-3/4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 w-1/2 bg-gray-200 rounded"></div>
                  </div>
                  <div className="h-8 w-20 bg-gray-200 rounded-full"></div>
                </div>

                {/* Rating Skeleton */}
                <div className="flex gap-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-4 w-4 bg-gray-200 rounded"></div>
                  ))}
                </div>

                {/* Location Skeleton */}
                <div className="flex items-center gap-2 mb-3 bg-gray-100 px-3 py-2 rounded-lg">
                  <div className="h-4 w-4 bg-gray-200 rounded"></div>
                  <div className="h-4 w-32 bg-gray-200 rounded"></div>
                </div>

                {/* Comment Skeleton */}
                <div className="space-y-2">
                  <div className="h-3 w-full bg-gray-200 rounded"></div>
                  <div className="h-3 w-full bg-gray-200 rounded"></div>
                  <div className="h-3 w-2/3 bg-gray-200 rounded"></div>
                </div>

                {/* Date Skeleton */}
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="h-3 w-32 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))
          ) : reviews.length === 0 ? (
            <div className="col-span-full py-12 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                <Star className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 text-lg">No reviews found for this user.</p>
            </div>
          ) : (
            // Actual Reviews
            reviews.map((r) => (
              <div
                key={r.id}
                className="bg-white rounded-xl border border-[#EBEBEC] p-5 shadow-sm hover:shadow-lg transition-shadow"
              >
                {/* Header with Location and Rating */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    {r.itinerary?.city && (
                      <div className="flex items-center gap-2 mb-2">
                        <MapPin className="w-5 h-5 text-blue-600" />
                        <h3 className="text-lg font-bold text-gray-900">
                          {r.itinerary.city.name}, {r.itinerary.city.country}
                        </h3>
                      </div>
                    )}
                    {r.itinerary?.startDate && r.itinerary?.endDate && (
                      <p className="text-xs text-gray-500 ml-7">
                        Trip: {new Date(r.itinerary.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} - {new Date(r.itinerary.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    )}
                  </div>
                  {r.rating && (
                    <div className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full font-semibold text-sm">
                      {r.rating}/5
                    </div>
                  )}
                </div>

                {/* Star Rating */}
                {r.rating && (
                  <div className="flex items-center gap-1 mb-3">
                    {renderStars(r.rating)}
                    <span className="ml-2 text-sm font-medium text-gray-700">{r.rating} out of 5</span>
                  </div>
                )}

                {/* Comment */}
                {r.comment && (
                  <div className="mb-3 p-4 bg-blue-50 rounded-lg border border-blue-100">
                    <p className="text-sm text-gray-800 leading-relaxed">{r.comment}</p>
                  </div>
                )}

                {/* Footer with Review Date */}
                <div className="mt-3 pt-3 border-t border-gray-200 flex items-center justify-between gap-2 text-xs text-gray-500">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      Reviewed on {new Date(r.createdAt).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {r.itinerary && (
                      <button
                        onClick={() => navigate(`/sadmin/itineraries/${r.itinerary.id}`)}
                        className="text-sm px-3 py-1 rounded-lg bg-[#EAF892] text-black hover:bg-[#dae682] transition-colors"
                      >
                        See Itinerary
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default UserReviews;
