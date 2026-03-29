import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MapIcon } from "lucide-react";
import { getItineraryById } from "../../../API/sAdminService";
import { getTouristAttractionById } from "../../../API/cityAdminService";

const ItineraryMap = () => {
    const mapRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const navigate = useNavigate();
    const { itineraryId } = useParams();
    const [itinerary, setItinerary] = useState(null);
    const [loading, setLoading] = useState(true);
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

        // Setup navigation handlers for map popups
        window.viewAttractionDetail = (id) => navigate(`/sadmin/TouristAttractions/${id}`);
        window.viewAccommodationDetail = (id) => navigate(`/sadmin/Accommodations/${id}`);
        window.viewRestaurantDetail = (id) => navigate(`/sadmin/Restaurants/${id}`);
        window.viewHelpfulDetail = (id) => navigate(`/sadmin/HelpfulThings/${id}`);

        return () => {
            delete window.viewAttractionDetail;
            delete window.viewAccommodationDetail;
            delete window.viewRestaurantDetail;
            delete window.viewHelpfulDetail;
        };
    }, [itineraryId, navigate]);

    useEffect(() => {
        if (!itinerary || loading) return;

        // Cleanup existing map
        if (mapInstanceRef.current) {
            mapInstanceRef.current.remove();
            mapInstanceRef.current = null;
        }

        // Dynamically load Mapbox GL JS CSS and JS
        const loadMapbox = async () => {
            // Load CSS
            if (!document.querySelector('link[href*="mapbox-gl"]')) {
                const mapboxCSS = document.createElement('link');
                mapboxCSS.rel = 'stylesheet';
                mapboxCSS.href = 'https://api.mapbox.com/mapbox-gl-js/v3.1.2/mapbox-gl.css';
                document.head.appendChild(mapboxCSS);
            }

            // Load JS
            if (!window.mapboxgl) {
                return new Promise((resolve) => {
                    const mapboxJS = document.createElement('script');
                    mapboxJS.src = 'https://api.mapbox.com/mapbox-gl-js/v3.1.2/mapbox-gl.js';
                    mapboxJS.onload = resolve;
                    document.head.appendChild(mapboxJS);
                });
            }
        };

        const initializeMap = async () => {
            try {
                // Clean up existing map if it exists
                if (mapInstanceRef.current) {
                    mapInstanceRef.current.remove();
                    mapInstanceRef.current = null;
                }

                // Clear the container
                if (mapRef.current) {
                    mapRef.current.innerHTML = '';
                }

                await loadMapbox();

                // Add custom CSS for responsive popups
                if (!document.querySelector('#mapbox-popup-styles')) {
                    const style = document.createElement('style');
                    style.id = 'mapbox-popup-styles';
                    style.innerHTML = `
                        .mapboxgl-popup {
                            max-width: none !important;
                        }
                        .mapboxgl-popup-content {
                            padding: 12px !important;
                            max-width: 280px !important;
                            width: calc(100vw - 60px) !important;
                            box-sizing: border-box !important;
                        }
                        @media (max-width: 640px) {
                            .mapboxgl-popup-content {
                                max-width: calc(100vw - 40px) !important;
                                width: calc(100vw - 40px) !important;
                            }
                        }
                    `;
                    document.head.appendChild(style);
                }

                if (mapRef.current && window.mapboxgl) {
                    // Set access token
                    
                    // Collect all locations from itinerary
                    const locations = [];
                    const itineraryData = itinerary.itineraryData || {};
                    const days = Object.keys(itineraryData).sort();

                    days.forEach((dayKey) => {
                        const day = itineraryData[dayKey];
                        if (day.slots) {
                            day.slots.forEach((slot) => {
                                if (slot.selected && slot.selected.location && slot.selected.location.coordinates) {
                                    locations.push({
                                        ...slot.selected,
                                        type: slot.type,
                                        time: slot.time,
                                        dayDate: day.date,
                                        dayKey: dayKey,
                                        nearbySuggestions: slot.nearbySuggestions || null
                                    });
                                }
                            });
                        }
                    });

                    if (locations.length === 0) {
                        console.error('No locations found in itinerary');
                        setError('No locations found in itinerary');
                        return;
                    }

                    // Calculate center point (average of all locations)
                    let avgLon = 0;
                    let avgLat = 0;
                    locations.forEach(loc => {
                        const [lon, lat] = loc.location.coordinates;
                        avgLon += lon;
                        avgLat += lat;
                    });
                    avgLon /= locations.length;
                    avgLat /= locations.length;

                    // Initialize the map
                    const map = new window.mapboxgl.Map({
                        container: mapRef.current,
                        style: 'mapbox://styles/mapbox/streets-v12',
                        center: [avgLon, avgLat],
                        zoom: 12
                    });

                    // Store map instance for cleanup
                    mapInstanceRef.current = map;

                    // Create custom marker card elements with image
                    const createMarkerCard = (location, dayNumber, bgColor) => {
                        const el = document.createElement('div');
                        const imageUrl = location.images?.[0] || location.image || 'https://via.placeholder.com/80x80?text=No+Image';

                        // Get type icon
                        const getTypeIcon = (type) => {
                            switch (type) {
                                case 'accommodation': return '🏨';
                                case 'restaurant': return '🍽️';
                                case 'attraction': return '🎯';
                                case 'helpful_thing': return '💡';
                                default: return '📍';
                            }
                        };

                        el.innerHTML = `
                            <div style="
                                width: 80px;
                                position: relative;
                                cursor: pointer;
                                transition: transform 0.2s;
                            " class="marker-card">
                                <div style="
                                    width: 80px;
                                    height: 80px;
                                    border-radius: 12px;
                                    overflow: hidden;
                                    border: 3px solid white;
                                    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
                                    background-color: white;
                                    position: relative;
                                ">
                                    <img src="${imageUrl}"
                                         style="width: 100%; height: 100%; object-fit: cover;"
                                         alt="${location.name || location.title}"
                                         onerror="this.src='https://via.placeholder.com/80x80?text=No+Image'"
                                    />
                                    <div style="
                                        position: absolute;
                                        bottom: 0;
                                        left: 0;
                                        right: 0;
                                        background: linear-gradient(to top, rgba(0,0,0,0.8), transparent);
                                        padding: 4px;
                                        display: flex;
                                        justify-content: center;
                                        align-items: center;
                                    ">
                                        <span style="font-size: 18px;">${getTypeIcon(location.type)}</span>
                                    </div>
                                </div>
                                <div style="
                                    position: absolute;
                                    top: -8px;
                                    right: -8px;
                                    background-color: ${bgColor};
                                    color: white;
                                    width: 28px;
                                    height: 28px;
                                    border-radius: 50%;
                                    border: 3px solid white;
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;
                                    font-weight: bold;
                                    font-size: 12px;
                                    box-shadow: 0 2px 6px rgba(0,0,0,0.3);
                                ">
                                    ${dayNumber}
                                </div>
                            </div>
                        `;

                        // Add hover effect
                        el.querySelector('.marker-card').addEventListener('mouseenter', function() {
                            this.style.transform = 'scale(1.1)';
                        });
                        el.querySelector('.marker-card').addEventListener('mouseleave', function() {
                            this.style.transform = 'scale(1)';
                        });

                        return el;
                    };

                    const getMarkerColor = (type) => {
                        switch (type) {
                            case 'accommodation':
                                return '#3b82f6'; // blue
                            case 'restaurant':
                                return '#ef4444'; // red
                            case 'attraction':
                                return '#8b5cf6'; // purple
                            case 'helpful_thing':
                                return '#10b981'; // green
                            default:
                                return '#6b7280'; // gray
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

                    const formatDate = (dateString) => {
                        return new Date(dateString).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                        });
                    };

                    // Create smaller marker for nearby suggestions
                    const createSuggestionMarker = (suggestion) => {
                        const el = document.createElement('div');
                        el.innerHTML = `
                            <div style="
                                width: 50px;
                                height: 50px;
                                border-radius: 50%;
                                overflow: hidden;
                                border: 3px solid #f59e0b;
                                box-shadow: 0 3px 8px rgba(0,0,0,0.4);
                                background-color: white;
                                cursor: pointer;
                                position: relative;
                                opacity: 0.9;
                            " class="suggestion-marker">
                                <div style="
                                    width: 100%;
                                    height: 100%;
                                    background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;
                                    font-size: 20px;
                                ">
                                    💡
                                </div>
                            </div>
                        `;

                        el.querySelector('.suggestion-marker').addEventListener('mouseenter', function() {
                            this.style.transform = 'scale(1.15)';
                            this.style.opacity = '1';
                        });
                        el.querySelector('.suggestion-marker').addEventListener('mouseleave', function() {
                            this.style.transform = 'scale(1)';
                            this.style.opacity = '0.9';
                        });

                        return el;
                    };

                    // Collect all nearby suggestions with their parent location info
                    const nearbySuggestionsData = [];
                    const suggestionIds = new Set();

                    locations.forEach((location) => {
                        if (location.nearbySuggestions && location.nearbySuggestions.attractions) {
                            location.nearbySuggestions.attractions.forEach((suggestion) => {
                                if (!suggestionIds.has(suggestion.id)) {
                                    suggestionIds.add(suggestion.id);
                                    nearbySuggestionsData.push({
                                        suggestion: suggestion,
                                        parentLocation: location
                                    });
                                }
                            });
                        }
                    });

                    // Fetch full details for all nearby suggestions to get their coordinates
                    const fetchSuggestionDetails = async () => {
                        const suggestionsWithLocations = [];

                        for (const data of nearbySuggestionsData) {
                            try {
                                const response = await getTouristAttractionById(data.suggestion.id);
                                if (response.data) {
                                    const attraction = response.data.data.touristicAttraction;
                                    if (attraction.location && attraction.location.coordinates) {
                                        suggestionsWithLocations.push({
                                            ...attraction,
                                            parentLocation: data.parentLocation,
                                            includesMeal: data.suggestion.includesMeal
                                        });
                                    }
                                }
                            } catch (error) {
                                console.error(`Error fetching suggestion ${data.suggestion.id}:`, error);
                            }
                        }

                        return suggestionsWithLocations;
                    };

                    // Add markers for all locations
                    locations.forEach((location) => {
                        const [lon, lat] = location.location.coordinates;
                        const markerColor = getMarkerColor(location.type);
                        // Extract day number from dayKey (e.g., "day1" -> "1")
                        const dayNumber = location.dayKey.replace('day', '');
                        const markerElement = createMarkerCard(location, dayNumber, markerColor);

                        const popupContent = `
                            <div>
                                <div style="margin-bottom: 8px; padding: 6px 8px; background-color: #f3f4f6; border-radius: 6px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 4px;">
                                    <span style="font-size: 11px; color: #6b7280; font-weight: 600;">${location.dayKey.replace('day', 'Day ')}</span>
                                    <span style="font-size: 11px; color: #6b7280;">${formatDate(location.dayDate)}</span>
                                </div>
                                <div style="margin-bottom: 8px; padding: 4px 8px; background-color: #fef3c7; border-radius: 6px; text-align: center;">
                                    <span style="font-size: 12px; color: #92400e; font-weight: 700;">⏰ ${location.time}</span>
                                </div>
                                <h3 style="margin: 0 0 6px 0; color: #333; font-size: 15px; font-weight: 600; line-height: 1.3; word-break: break-word; overflow-wrap: break-word;">${location.name || location.title}</h3>
                                <p style="margin: 0 0 6px 0; color: ${markerColor}; text-transform: capitalize; font-weight: bold; font-size: 11px;">${getTypeLabel(location.type)}</p>
                                ${location.shortDescription || location.description ? `<p style="margin: 0 0 6px 0; color: #666; font-size: 12px; line-height: 1.4; word-break: break-word; overflow-wrap: break-word;">${(location.shortDescription || location.description).substring(0, 100)}${(location.shortDescription || location.description).length > 100 ? '...' : ''}</p>` : ''}
                                ${location.address ? `<p style="margin: 0 0 8px 0; color: #888; font-size: 11px; word-break: break-word; overflow-wrap: break-word;"><strong>📍</strong> ${location.address}</p>` : ''}
                                ${location.durationMinutes ? `<p style="margin: 0 0 6px 0; color: #888; font-size: 11px;"><strong>⏱️</strong> ${Math.floor(location.durationMinutes / 60)}h ${location.durationMinutes % 60}m</p>` : ''}
                                ${location.nearbySuggestions && location.nearbySuggestions.attractions && location.nearbySuggestions.attractions.length > 0 ? `
                                    <div style="margin: 6px 0; padding: 6px; background-color: #fef3c7; border-left: 3px solid #f59e0b; border-radius: 4px;">
                                        <p style="margin: 0; font-size: 11px; color: #92400e; font-weight: 600;">💡 ${location.nearbySuggestions.attractions.length} Nearby</p>
                                    </div>
                                ` : ''}
                                <div style="display: flex; flex-direction: column; gap: 6px; margin-top: 10px;">
                                    ${location.id ? `<button
                                        onclick="window.view${location.type === 'attraction' ? 'Attraction' : location.type === 'accommodation' ? 'Accommodation' : location.type === 'restaurant' ? 'Restaurant' : 'Helpful'}Detail('${location.id}')"
                                        style="
                                            width: 100%;
                                            padding: 8px 12px;
                                            background-color: ${markerColor};
                                            color: white;
                                            border: none;
                                            border-radius: 6px;
                                            font-size: 12px;
                                            font-weight: 600;
                                            cursor: pointer;
                                            transition: background-color 0.2s;
                                        "
                                    >
                                        View Details
                                    </button>` : ''}
                                    <button
                                        onclick="window.open('https://www.google.com/maps?q=${lat},${lon}', '_blank')"
                                        style="
                                            width: 100%;
                                            padding: 8px 12px;
                                            background-color: #34a853;
                                            color: white;
                                            border: none;
                                            border-radius: 6px;
                                            font-size: 12px;
                                            font-weight: 600;
                                            cursor: pointer;
                                            transition: background-color 0.2s;
                                        "
                                        onmouseover="this.style.backgroundColor='#2d8e47'"
                                        onmouseout="this.style.backgroundColor='#34a853'"
                                    >
                                        Google Maps
                                    </button>
                                </div>
                            </div>
                        `;

                        const popup = new window.mapboxgl.Popup({
                            maxWidth: '280px',
                            className: 'custom-popup'
                        }).setHTML(popupContent);

                        new window.mapboxgl.Marker(markerElement)
                            .setLngLat([lon, lat])
                            .setPopup(popup)
                            .addTo(map);
                    });

                    // Fetch and add nearby suggestion markers
                    fetchSuggestionDetails().then((suggestionsWithLocations) => {
                        // Add markers for nearby suggestions
                        suggestionsWithLocations.forEach((suggestion) => {
                            const [sugLon, sugLat] = suggestion.location.coordinates;
                            const suggestionMarker = createSuggestionMarker(suggestion);

                            const suggestionPopupContent = `
                                <div>
                                    <div style="margin-bottom: 8px; padding: 6px; background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%); border-radius: 6px; text-align: center;">
                                        <span style="font-size: 12px; color: white; font-weight: 700;">💡 Nearby Suggestion</span>
                                    </div>
                                    <h3 style="margin: 0 0 6px 0; color: #333; font-size: 15px; font-weight: 600; line-height: 1.3; word-break: break-word; overflow-wrap: break-word;">${suggestion.name}</h3>
                                    ${suggestion.shortDescription ? `<p style="margin: 0 0 6px 0; color: #666; font-size: 12px; line-height: 1.4; word-break: break-word; overflow-wrap: break-word;">${suggestion.shortDescription.substring(0, 100)}${suggestion.shortDescription.length > 100 ? '...' : ''}</p>` : ''}
                                    ${suggestion.address ? `<p style="margin: 0 0 6px 0; color: #888; font-size: 11px; word-break: break-word; overflow-wrap: break-word;"><strong>📍</strong> ${suggestion.address}</p>` : ''}
                                    ${suggestion.durationMinutes ? `<p style="margin: 0 0 6px 0; color: #888; font-size: 11px;"><strong>⏱️</strong> ${Math.floor(suggestion.durationMinutes / 60)}h ${suggestion.durationMinutes % 60}m</p>` : ''}
                                    ${suggestion.includesMeal ? `<p style="margin: 0 0 6px 0; color: #059669; font-size: 11px; font-weight: 600;">🍴 Includes Meal</p>` : ''}
                                    <div style="margin-top: 6px; padding: 6px; background-color: #fef3c7; border-radius: 4px;">
                                        <p style="margin: 0; font-size: 10px; color: #92400e; word-break: break-word; overflow-wrap: break-word;">
                                            <strong>Near:</strong> ${suggestion.parentLocation.name || suggestion.parentLocation.title}
                                        </p>
                                    </div>
                                    <div style="display: flex; flex-direction: column; gap: 6px; margin-top: 10px;">
                                        <button
                                            onclick="window.viewAttractionDetail('${suggestion.id}')"
                                            style="
                                                width: 100%;
                                                padding: 8px 12px;
                                                background-color: #f59e0b;
                                                color: white;
                                                border: none;
                                                border-radius: 6px;
                                                font-size: 12px;
                                                font-weight: 600;
                                                cursor: pointer;
                                                transition: background-color 0.2s;
                                            "
                                            onmouseover="this.style.backgroundColor='#d97706'"
                                            onmouseout="this.style.backgroundColor='#f59e0b'"
                                        >
                                            View Details
                                        </button>
                                        <button
                                            onclick="window.open('https://www.google.com/maps?q=${sugLat},${sugLon}', '_blank')"
                                            style="
                                                width: 100%;
                                                padding: 8px 12px;
                                                background-color: #34a853;
                                                color: white;
                                                border: none;
                                                border-radius: 6px;
                                                font-size: 12px;
                                                font-weight: 600;
                                                cursor: pointer;
                                                transition: background-color 0.2s;
                                            "
                                            onmouseover="this.style.backgroundColor='#2d8e47'"
                                            onmouseout="this.style.backgroundColor='#34a853'"
                                        >
                                            Google Maps
                                        </button>
                                    </div>
                                </div>
                            `;

                            const suggestionPopup = new window.mapboxgl.Popup({
                                maxWidth: '280px',
                                className: 'custom-popup'
                            }).setHTML(suggestionPopupContent);

                            new window.mapboxgl.Marker(suggestionMarker)
                                .setLngLat([sugLon, sugLat])
                                .setPopup(suggestionPopup)
                                .addTo(map);
                        });

                        // After adding suggestion markers, draw connection lines
                        if (map.isStyleLoaded()) {
                            drawSuggestionLines(suggestionsWithLocations);
                        } else {
                            map.on('load', () => {
                                drawSuggestionLines(suggestionsWithLocations);
                            });
                        }
                    });

                    // Function to draw lines connecting suggestions to their parent locations
                    const drawSuggestionLines = (suggestionsWithLocations) => {
                        const lineFeatures = [];

                        suggestionsWithLocations.forEach((suggestion) => {
                            if (suggestion.parentLocation && suggestion.parentLocation.location && suggestion.parentLocation.location.coordinates) {
                                lineFeatures.push({
                                    type: 'Feature',
                                    geometry: {
                                        type: 'LineString',
                                        coordinates: [
                                            suggestion.parentLocation.location.coordinates,
                                            suggestion.location.coordinates
                                        ]
                                    },
                                    properties: {
                                        from: suggestion.parentLocation.name || suggestion.parentLocation.title,
                                        to: suggestion.name
                                    }
                                });
                            }
                        });

                        if (lineFeatures.length > 0) {
                            // Remove existing layers if they exist
                            if (map.getLayer('suggestions-lines-layer')) {
                                map.removeLayer('suggestions-lines-layer');
                            }
                            if (map.getLayer('suggestions-lines-glow')) {
                                map.removeLayer('suggestions-lines-glow');
                            }
                            if (map.getSource('suggestions-lines')) {
                                map.removeSource('suggestions-lines');
                            }

                            map.addSource('suggestions-lines', {
                                type: 'geojson',
                                data: {
                                    type: 'FeatureCollection',
                                    features: lineFeatures
                                }
                            });

                            // Add glow effect layer
                            map.addLayer({
                                id: 'suggestions-lines-glow',
                                type: 'line',
                                source: 'suggestions-lines',
                                layout: {
                                    'line-join': 'round',
                                    'line-cap': 'round'
                                },
                                paint: {
                                    'line-color': '#f59e0b',
                                    'line-width': 6,
                                    'line-opacity': 0.3,
                                    'line-blur': 4
                                }
                            });

                            // Add dashed line layer
                            map.addLayer({
                                id: 'suggestions-lines-layer',
                                type: 'line',
                                source: 'suggestions-lines',
                                layout: {
                                    'line-join': 'round',
                                    'line-cap': 'round'
                                },
                                paint: {
                                    'line-color': '#f59e0b',
                                    'line-width': 3,
                                    'line-dasharray': [2, 2],
                                    'line-opacity': 0.7
                                }
                            });
                        }
                    };

                    // Add navigation controls
                    map.addControl(new window.mapboxgl.NavigationControl());

                    // Fit map to show all markers
                    if (locations.length > 1) {
                        const bounds = new window.mapboxgl.LngLatBounds();
                        locations.forEach(loc => {
                            bounds.extend(loc.location.coordinates);
                        });
                        map.fitBounds(bounds, { padding: 50 });
                    }

                    return () => {
                        if (mapInstanceRef.current) {
                            mapInstanceRef.current.remove();
                            mapInstanceRef.current = null;
                        }
                    };
                } else {
                    console.error('Map container or Mapbox GL not available');
                }
            } catch (error) {
                console.error('Error initializing itinerary map:', error);
                setError('Failed to initialize map');
            }
        };

        initializeMap();
    }, [itinerary, loading, navigate]);

    if (loading) {
        return (
            <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#171716] mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading itinerary map...</p>
                </div>
            </div>
        );
    }

    if (error) {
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
                        <p className="text-red-600 text-center">{error}</p>
                    </div>
                </div>
            </div>
        );
    }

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
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-2">
                            <MapIcon className="w-8 h-8" />
                            Itinerary Map
                        </h1>
                        <p className="text-gray-600 mt-1">
                            View all locations from your itinerary
                        </p>
                    </div>
                </div>

                {/* Legend */}
                <div className="bg-white p-4 rounded-lg shadow mb-4">
                    <h3 className="font-semibold text-gray-900 mb-3">Map Legend</h3>
                    <div className="space-y-4">
                        <div>
                            <p className="text-xs text-gray-500 mb-2 font-semibold uppercase">Itinerary Locations</p>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 bg-[#8b5cf6] rounded-lg border-2 border-white shadow-md"></div>
                                    <span className="text-sm font-medium text-gray-700">Attractions</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 bg-[#3b82f6] rounded-lg border-2 border-white shadow-md"></div>
                                    <span className="text-sm font-medium text-gray-700">Accommodations</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 bg-[#ef4444] rounded-lg border-2 border-white shadow-md"></div>
                                    <span className="text-sm font-medium text-gray-700">Restaurants</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 bg-[#10b981] rounded-lg border-2 border-white shadow-md"></div>
                                    <span className="text-sm font-medium text-gray-700">Helpful Things</span>
                                </div>
                            </div>
                        </div>
                        <div className="border-t pt-3">
                            <p className="text-xs text-gray-500 mb-2 font-semibold uppercase">Suggested Locations</p>
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full border-3 border-[#f59e0b] bg-gradient-to-br from-[#fbbf24] to-[#f59e0b] shadow-md flex items-center justify-center text-sm">
                                    💡
                                </div>
                                <span className="text-sm font-medium text-gray-700">Nearby Suggestions</span>
                                <span className="text-xs text-gray-500 italic">(connected with dashed lines)</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Map Container */}
                <div className="bg-white rounded-xl shadow-lg overflow-hidden" style={{ height: 'calc(100vh - 300px)', minHeight: '500px' }}>
                    <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
                </div>
            </div>
        </div>
    );
};

export default ItineraryMap;
