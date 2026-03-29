import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, Users, DollarSign, MapPin, Clock, CheckCircle, Play, Map } from "lucide-react";
import { getItineraryById } from "../../../API/sAdminService";

function ItineraryDetail() {
    const { itineraryId } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [itinerary, setItinerary] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchItinerary = async () => {
            try {
                setLoading(true);
                setError(null);
                const response = await getItineraryById(itineraryId);
                if (response.data.success) {
                    setItinerary(response.data.data.itinerary);
                } else {
                    setError('Failed to fetch itinerary details');
                }
            } catch (error) {
                console.error('Error fetching itinerary:', error);
                setError('Failed to fetch itinerary details');
            } finally {
                setLoading(false);
            }
        };

        fetchItinerary();
    }, [itineraryId]);

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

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

    const getSlotStatus = (dayDate, slotTime) => {
        const now = new Date();
        const slotDateTime = new Date(dayDate);

        // Parse slot time (format: "HH:MM AM/PM" or "HH:MM")
        const timeMatch = slotTime.match(/(\d+):(\d+)\s*(AM|PM)?/i);
        if (!timeMatch) {
            console.log('Could not parse time:', slotTime);
            return null;
        }

        let hours = parseInt(timeMatch[1]);
        const minutes = parseInt(timeMatch[2]);
        const period = timeMatch[3] ? timeMatch[3].toUpperCase() : null;

        // Convert to 24-hour format if AM/PM is present
        if (period) {
            if (period === 'PM' && hours !== 12) hours += 12;
            if (period === 'AM' && hours === 12) hours = 0;
        }

        slotDateTime.setHours(hours, minutes, 0, 0);

        // Calculate slot end time (assuming each slot is approximately 2 hours)
        const slotEndTime = new Date(slotDateTime);
        slotEndTime.setHours(slotEndTime.getHours() + 2);

        console.log('Slot time check:', {
            slotTime,
            slotDateTime: slotDateTime.toString(),
            now: now.toString(),
            isPending: now < slotDateTime,
            isActive: now >= slotDateTime && now <= slotEndTime,
            isCompleted: now > slotEndTime
        });

        // Compare with current date/time
        if (now < slotDateTime) {
            // Slot hasn't started yet
            return {
                text: 'Pending',
                color: 'bg-yellow-100 text-yellow-800 border-yellow-300',
                Icon: Clock
            };
        } else if (now >= slotDateTime && now <= slotEndTime) {
            // Slot is currently active
            return {
                text: 'Active Now',
                color: 'bg-blue-100 text-blue-800 border-blue-300',
                Icon: Play
            };
        } else {
            // Slot has ended
            return {
                text: 'Completed',
                color: 'bg-green-100 text-green-800 border-green-300',
                Icon: CheckCircle
            };
        }
    };

    const renderSlot = (slot, dayDate) => {
        const getSlotColor = (type) => {
            switch (type) {
                case 'accommodation':
                    return 'bg-blue-50 border-blue-200';
                case 'restaurant':
                    return 'bg-red-50 border-red-200';
                case 'attraction':
                    return 'bg-purple-50 border-purple-200';
                case 'helpful_thing':
                    return 'bg-green-50 border-green-200';
                default:
                    return 'bg-gray-50 border-gray-200';
            }
        };

        const getTypeLabel = (type) => {
            switch (type) {
                case 'accommodation':
                    return 'Accommodation';
                case 'restaurant':
                    return 'Restaurant';
                case 'attraction':
                    return 'Tourist Attraction';
                case 'helpful_thing':
                    return 'Helpful Thing';
                default:
                    return type;
            }
        };

        const slotStatus = getSlotStatus(dayDate, slot.time);

        return (
            <div className={`border-2 rounded-xl p-5 ${getSlotColor(slot.type)} relative shadow-sm hover:shadow-md transition-shadow`}>
                {/* Header Section */}
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-gray-200">
                            <Clock className="w-5 h-5 text-gray-700" />
                            <span className="font-bold text-lg text-gray-900">{slot.time}</span>
                        </div>
                        <div>
                            <span className="block text-sm font-semibold text-gray-800 capitalize">
                                {getTypeLabel(slot.type)}
                            </span>
                            {slot.action && (
                                <span className="block text-xs text-gray-600 capitalize">
                                    {slot.action}
                                </span>
                            )}
                        </div>
                    </div>
                    {slotStatus && (
                        <span className={`px-3 py-1.5 text-sm font-semibold rounded-lg flex items-center gap-1.5 border-2 ${slotStatus.color}`}>
                            <slotStatus.Icon className="w-4 h-4" />
                            {slotStatus.text}
                        </span>
                    )}
                </div>

                {/* Content Section */}
                {slot.selected && (
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                        {/* Title and Duration */}
                        <div className="flex items-start justify-between mb-3">
                            <h4 className="font-bold text-lg text-gray-900 flex-1">{slot.selected.name}</h4>
                            {slot.type === 'attraction' && slot.selected.durationMinutes && (
                                <div className="ml-3 bg-indigo-100 text-indigo-800 px-3 py-1.5 rounded-lg flex items-center gap-2 whitespace-nowrap">
                                    <Clock className="w-4 h-4" />
                                    <span className="font-semibold text-sm">
                                        {Math.floor(slot.selected.durationMinutes / 60)}h {slot.selected.durationMinutes % 60}m
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Duration Description */}
                        {slot.type === 'attraction' && slot.selected.durationMinutes && (
                            <div className="mb-3 bg-indigo-50 border border-indigo-200 rounded-lg p-3">
                                <p className="text-sm text-indigo-900 font-medium flex items-center gap-2">
                                    <span className="text-lg">⏱️</span>
                                    Visitors typically spend {Math.floor(slot.selected.durationMinutes / 60)} hour{Math.floor(slot.selected.durationMinutes / 60) !== 1 ? 's' : ''} {slot.selected.durationMinutes % 60 > 0 ? `and ${slot.selected.durationMinutes % 60} minutes` : ''} here
                                </p>
                            </div>
                        )}

                        {/* Address */}
                        {slot.selected.address && (
                            <p className="text-sm text-gray-700 mb-3 flex items-start gap-2 bg-gray-50 p-2 rounded-lg">
                                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-gray-600" />
                                <span>{slot.selected.address}</span>
                            </p>
                        )}

                        {/* Images */}
                        {slot.selected.images && slot.selected.images.length > 0 && (
                            <div className="flex gap-3 overflow-x-auto pb-2">
                                {slot.selected.images.slice(0, 3).map((image, idx) => (
                                    <img
                                        key={idx}
                                        src={image}
                                        alt={`${slot.selected.name} ${idx + 1}`}
                                        className="w-32 h-32 object-cover rounded-lg border-2 border-gray-200 hover:border-gray-300 transition-colors flex-shrink-0"
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Nearby Suggestions Section */}
                {slot.nearbySuggestions && slot.nearbySuggestions.attractions && slot.nearbySuggestions.attractions.length > 0 && (
                    <div className="mt-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-5 border-2 border-indigo-200">
                        {/* Message Header */}
                        {slot.nearbySuggestions.message && (
                            <div className="flex items-center gap-2 mb-3">
                                <MapPin className="w-5 h-5 text-indigo-600" />
                                <h5 className="font-bold text-gray-900">{slot.nearbySuggestions.message}</h5>
                            </div>
                        )}

                        {/* Food Advice */}
                        {slot.nearbySuggestions.foodAdvice && (
                            <div className="mb-4 bg-amber-50 border-2 border-amber-300 rounded-lg p-3 flex items-start gap-2">
                                <span className="text-2xl">🍽️</span>
                                <p className="text-sm text-amber-900 font-medium flex-1">
                                    {slot.nearbySuggestions.foodAdvice}
                                </p>
                            </div>
                        )}

                        {/* Attractions Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {slot.nearbySuggestions.attractions.map((attraction) => (
                                <div
                                    key={attraction.id}
                                    className="bg-white rounded-lg p-4 border border-indigo-200 hover:border-indigo-400 transition-all hover:shadow-md"
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <h6 className="font-bold text-gray-900 text-sm flex-1 pr-2">
                                            {attraction.name}
                                        </h6>
                                        {attraction.includesMeal && (
                                            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full whitespace-nowrap flex items-center gap-1">
                                                <span>🍴</span>
                                                Meal Included
                                            </span>
                                        )}
                                    </div>

                                    {attraction.durationMinutes && (
                                        <div className="mb-2 flex items-center gap-1.5 text-xs text-gray-600">
                                            <Clock className="w-3.5 h-3.5" />
                                            <span className="font-medium">
                                                {Math.floor(attraction.durationMinutes / 60)}h {attraction.durationMinutes % 60}m
                                            </span>
                                        </div>
                                    )}

                                    {attraction.shortDescription && (
                                        <p className="text-xs text-gray-600 line-clamp-2">
                                            {attraction.shortDescription}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    if (loading) {
        return (
            <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#171716] mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading itinerary...</p>
                </div>
            </div>
        );
    }

    if (error || !itinerary) {
        return (
            <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen">
                <div className="md:px-6 md:py-4 p-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 hover:bg-white rounded-lg transition-colors mb-4"
                    >
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <div className="bg-white rounded-xl p-8 shadow-sm">
                        <p className="text-red-600 text-center">{error || 'Itinerary not found'}</p>
                    </div>
                </div>
            </div>
        );
    }

    const itineraryData = itinerary.itineraryData || {};
    const days = Object.keys(itineraryData).sort();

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
                    <div className="flex-1">
                        <div className="flex items-center gap-3 flex-wrap">
                            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                                Itinerary Details
                            </h1>
                            {(() => {
                                const status = getItineraryStatus(itinerary.startDate, itinerary.endDate);
                                return (
                                    <span className={`px-3 py-1 text-sm font-medium rounded-full flex items-center gap-1.5 ${status.color}`}>
                                        <status.Icon className="w-4 h-4" />
                                        {status.text}
                                    </span>
                                );
                            })()}
                        </div>
                        <p className="text-gray-600 mt-1">
                            {formatDate(itinerary.startDate)} - {formatDate(itinerary.endDate)}
                        </p>
                    </div>
                    <button
                        onClick={() => navigate(`/sadmin/itineraries/${itineraryId}/map`)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors shadow-md hover:shadow-lg"
                    >
                        <Map className="w-5 h-5" />
                        <span className="hidden sm:inline">View on Map</span>
                    </button>
                </div>

                {/* Summary Card */}
                <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div className="flex items-center gap-2">
                            <Users className="w-5 h-5 text-gray-400" />
                            <div>
                                <p className="text-xs text-gray-500">Travelers</p>
                                <p className="text-lg font-semibold text-gray-900">{itinerary.numberOfTravelers}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <DollarSign className="w-5 h-5 text-gray-400" />
                            <div>
                                <p className="text-xs text-gray-500">Budget</p>
                                <p className="text-lg font-semibold text-gray-900 capitalize">{itinerary.budget}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-gray-400" />
                            <div>
                                <p className="text-xs text-gray-500">Travel Style</p>
                                <p className="text-lg font-semibold text-gray-900 capitalize">{itinerary.travelStyle}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-5 h-5 text-gray-400">♿</div>
                            <div>
                                <p className="text-xs text-gray-500">Accessible</p>
                                <p className="text-lg font-semibold text-gray-900">
                                    {itinerary.disabledPerson ? 'Yes' : 'No'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {itinerary.userInterests && itinerary.userInterests.length > 0 && (
                        <div>
                            <p className="text-sm text-gray-500 mb-2">Interests:</p>
                            <div className="flex flex-wrap gap-2">
                                {itinerary.userInterests.map((interest, idx) => (
                                    <span
                                        key={idx}
                                        className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full capitalize"
                                    >
                                        {interest}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Daily Itinerary */}
                <div className="space-y-6">
                    {days.map((dayKey) => {
                        const day = itineraryData[dayKey];
                        return (
                            <div key={dayKey} className="bg-white rounded-xl p-6 shadow-sm">
                                <div className="mb-4 pb-3 border-b">
                                    <h2 className="text-xl font-bold text-gray-900 capitalize">
                                        {dayKey.replace('day', 'Day ')}
                                    </h2>
                                    <p className="text-sm text-gray-600 mt-1">
                                        {formatDate(day.date)}
                                        {day.type && (
                                            <span className="ml-2 px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded capitalize">
                                                {day.type}
                                            </span>
                                        )}
                                    </p>
                                </div>

                                <div className="space-y-4">
                                    {day.slots && day.slots.map((slot, idx) => (
                                        <div key={slot.slotId || idx}>
                                            {renderSlot(slot, day.date)}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export default ItineraryDetail;
