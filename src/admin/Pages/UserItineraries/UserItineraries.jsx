import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, Users, DollarSign, MapPin, Clock, CheckCircle, Play } from "lucide-react";
import { getUserItinerary } from "../../../API/sAdminService";

function UserItineraries() {
    const { userId } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [itineraries, setItineraries] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        const getUserItineraries = async () => {
            try {
                setLoading(true);
                setError(null);
                const response = await getUserItinerary(userId);
                if (response.data.success) {
                    setItineraries(response.data.data.itineraries);
                } else {
                    setError('Failed to fetch itineraries');
                }
            } catch (error) {
                console.error('Error fetching itineraries:', error);
                setError('Failed to fetch itineraries');
            } finally {
                setLoading(false);
            }
        };

        getUserItineraries();
    }, [userId]);

    const getItineraryStatus = (startDate, endDate) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);

        if (today < start) {
            return {
                text: 'Will Start in Future',
                color: 'bg-purple-100 text-purple-800',
                Icon: Clock
            };
        } else if (today > end) {
            return {
                text: 'Completed',
                color: 'bg-gray-100 text-gray-800',
                Icon: CheckCircle
            };
        } else {
            return {
                text: 'Currently Active',
                color: 'bg-green-100 text-green-800',
                Icon: Play
            };
        }
    };

    return (
        <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen">
            <div className="md:px-6 md:py-4 p-4">
                {/* Header */}
                <div className="mb-6 flex items-center gap-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 hover:bg-white rounded-lg transition-colors"
                    >
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                            User Itineraries
                        </h1>
                    
                    </div>
                </div>

                {/* Content */}
                {loading ? (
                    <div className="bg-white rounded-xl p-8 shadow-sm flex items-center justify-center">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#171716] mx-auto mb-4"></div>
                            <p className="text-gray-600">Loading itineraries...</p>
                        </div>
                    </div>
                ) : error ? (
                    <div className="bg-white rounded-xl p-8 shadow-sm">
                        <div className="text-center py-12">
                            <p className="text-red-600 mb-4">{error}</p>
                        </div>
                    </div>
                ) : itineraries.length === 0 ? (
                    <div className="bg-white rounded-xl p-8 shadow-sm">
                        <div className="text-center py-12">
                            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                                <Calendar className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                No Itineraries Found
                            </h3>
                            <p className="text-gray-600">
                                This user hasn't created any itineraries yet.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {itineraries.map((itinerary, index) => {
                            const status = getItineraryStatus(itinerary.startDate, itinerary.endDate);
                            return (
                            <div key={itinerary.id} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                            Itinerary #{index + 1}
                                        </h3>
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <Calendar className="w-4 h-4" />
                                            <span>
                                                {new Date(itinerary.startDate).toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric'
                                                })} - {new Date(itinerary.endDate).toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric'
                                                })}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <span className={`px-3 py-1 text-sm font-medium rounded-full flex items-center gap-1.5 ${status.color}`}>
                                            <status.Icon className="w-4 h-4" />
                                            {status.text}
                                        </span>
                                        <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full capitalize">
                                            {itinerary.travelStyle}
                                        </span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                                    <div className="flex items-center gap-2">
                                        <Users className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Travelers</p>
                                            <p className="text-sm font-medium text-gray-900">{itinerary.numberOfTravelers}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <DollarSign className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Budget</p>
                                            <p className="text-sm font-medium text-gray-900 capitalize">{itinerary.budget}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Days</p>
                                            <p className="text-sm font-medium text-gray-900">
                                                {Object.keys(itinerary.itineraryData || {}).length}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-4 h-4 text-gray-400">♿</div>
                                        <div>
                                            <p className="text-xs text-gray-500">Accessible</p>
                                            <p className="text-sm font-medium text-gray-900">
                                                {itinerary.disabledPerson ? 'Yes' : 'No'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {itinerary.userInterests && itinerary.userInterests.length > 0 && (
                                    <div className="mb-4">
                                        <p className="text-xs text-gray-500 mb-2">Interests:</p>
                                        <div className="flex flex-wrap gap-2">
                                            {itinerary.userInterests.map((interest, idx) => (
                                                <span
                                                    key={idx}
                                                    className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full capitalize"
                                                >
                                                    {interest}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="pt-4 border-t">
                                    <button
                                        onClick={() => navigate(`/sadmin/itineraries/${itinerary.id}`)}
                                        className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                                    >
                                        View Full Itinerary →
                                    </button>
                                </div>
                            </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default UserItineraries;
