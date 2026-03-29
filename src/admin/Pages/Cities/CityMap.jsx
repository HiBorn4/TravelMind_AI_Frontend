import { use, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MapIcon, Satellite, Mountain } from "lucide-react";
import { getCityMap } from "../../../API/sAdminService";

const CityMap = () => {
    const mapRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const navigate = useNavigate();
    const [cityData, setCityData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [mapStyle, setMapStyle] = useState('streets');
    const [selectedCategory, setSelectedCategory] = useState(null); // null = show all

    const {id} = useParams();

    const getData = async (id) => {
        try {
            setLoading(true);
            const response = await getCityMap(id);
            if (response.data.success) {
                setCityData(response.data.data);
            } else {
                setError('Failed to fetch city data');
            }
        } catch (error) {
            console.error('Error fetching city data:', error);
            setError('Failed to fetch city data');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getData(id);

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
    }, [navigate, id]);

    useEffect(() => {
        if (!cityData || loading) return;

        // Cleanup existing map when style changes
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
            console.log('Initializing CityAdmin map with API data...');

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

                if (mapRef.current && window.mapboxgl) {
                    // Set access token
                    
                    // Get city coordinates
                    const cityCoordinates = cityData.city.location.coordinates;
                    const [lon, lat] = cityCoordinates;

                    // Map style URLs
                    const styleUrls = {
                        streets: 'mapbox://styles/mapbox/streets-v12',
                        satellite: 'mapbox://styles/mapbox/satellite-streets-v12',
                        outdoors: 'mapbox://styles/mapbox/outdoors-v12'
                    };

                    // Initialize the map
                    const map = new window.mapboxgl.Map({
                        container: mapRef.current,
                        style: styleUrls[mapStyle],
                        center: [lon, lat],
                        zoom: 13
                    });

                    // Store map instance for cleanup
                    mapInstanceRef.current = map;

                    // Create custom marker elements (plain colored dot, no icon)
                    const createMarkerElement = (bgColor = '#000000', size = 30) => {
                        const el = document.createElement('div');
                        el.innerHTML = `<div style="
                            background-color: ${bgColor};
                            width: ${size}px;
                            height: ${size}px;
                            border-radius: 50%;
                            border: 2px solid white;
                            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                            cursor: pointer;
                        "></div>`;
                        return el;
                    };

                    // Add city marker
                    const cityMarkerElement = document.createElement('div');
                    cityMarkerElement.innerHTML = `<div style="
                        background-color: #ff6b35;
                        width: 40px;
                        height: 40px;
                        border-radius: 50%;
                        border: 3px solid white;
                        box-shadow: 0 3px 6px rgba(0,0,0,0.4);
                        cursor: pointer;
                    "></div>`;

                    const cityMarker = new window.mapboxgl.Marker(cityMarkerElement)
                        .setLngLat([lon, lat])
                        .setPopup(new window.mapboxgl.Popup().setHTML(`<b>${cityData.city.name}</b><br/>City Center`))
                        .addTo(map);

                    cityMarker.getPopup().addTo(map);

                    // Add tourist attractions
                    if (cityData.attractions && cityData.attractions.length > 0) {
                        cityData.attractions.forEach(attraction => {
                            // Filter: show if no category selected or selectedCategory === 'attraction'
                            if (selectedCategory && selectedCategory !== 'attraction') return;
                            if (attraction.location && attraction.location.coordinates) {
                                const [attrLon, attrLat] = attraction.location.coordinates;
                                const markerElement = createMarkerElement('#8b5cf6');

                                const popup = new window.mapboxgl.Popup().setHTML(`
                                    <div style="min-width: 200px; max-width: 300px;">
                                        <h3 style="margin: 0 0 8px 0; color: #333; font-size: 16px; font-weight: 600;">${attraction.name}</h3>
                                        <p style="margin: 0 0 8px 0; color: #8b5cf6; text-transform: capitalize; font-weight: bold; font-size: 12px;">Tourist Attraction</p>
                                        ${attraction.shortDescription ? `<p style="margin: 0 0 8px 0; color: #666; font-size: 13px; line-height: 1.4;">${attraction.shortDescription.substring(0, 100)}${attraction.shortDescription.length > 100 ? '...' : ''}</p>` : ''}
                                        ${attraction.priceLevel ? `<p style="margin: 0 0 12px 0; color: #888; font-size: 12px;"><strong>Price:</strong> ${attraction.priceLevel}</p>` : ''}
                                        <div style="display: flex; gap: 8px;">
                                            <button
                                                onclick="window.viewAttractionDetail('${attraction.id}')"
                                                style="
                                                    flex: 1;
                                                    padding: 8px 12px;
                                                    background-color: #8b5cf6;
                                                    color: white;
                                                    border: none;
                                                    border-radius: 6px;
                                                    font-size: 13px;
                                                    font-weight: 600;
                                                    cursor: pointer;
                                                    transition: background-color 0.2s;
                                                "
                                                onmouseover="this.style.backgroundColor='#7c3aed'"
                                                onmouseout="this.style.backgroundColor='#8b5cf6'"
                                            >
                                                View Details
                                            </button>
                                            <button
                                                onclick="window.open('https://www.google.com/maps?q=${attrLat},${attrLon}', '_blank')"
                                                style="
                                                    flex: 1;
                                                    padding: 8px 12px;
                                                    background-color: #34a853;
                                                    color: white;
                                                    border: none;
                                                    border-radius: 6px;
                                                    font-size: 13px;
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
                                `);

                                new window.mapboxgl.Marker(markerElement)
                                    .setLngLat([attrLon, attrLat])
                                    .setPopup(popup)
                                    .addTo(map);
                            }
                        });
                    }

                    // Add accommodations
                    if (cityData.accommodations && cityData.accommodations.length > 0) {
                        cityData.accommodations.forEach(accommodation => {
                            if (selectedCategory && selectedCategory !== 'accommodation') return;
                            if (accommodation.location && accommodation.location.coordinates) {
                                const [accLon, accLat] = accommodation.location.coordinates;
                                const markerElement = createMarkerElement('#3b82f6');

                                const popup = new window.mapboxgl.Popup().setHTML(`
                                    <div style="min-width: 200px; max-width: 300px;">
                                        <h3 style="margin: 0 0 8px 0; color: #333; font-size: 16px; font-weight: 600;">${accommodation.name}</h3>
                                        <p style="margin: 0 0 8px 0; color: #3b82f6; text-transform: capitalize; font-weight: bold; font-size: 12px;">${accommodation.category?.name || 'Accommodation'}</p>
                                        ${accommodation.shortDescription ? `<p style="margin: 0 0 8px 0; color: #666; font-size: 13px; line-height: 1.4;">${accommodation.shortDescription.substring(0, 100)}${accommodation.shortDescription.length > 100 ? '...' : ''}</p>` : ''}
                                        ${accommodation.priceLevel ? `<p style="margin: 0 0 12px 0; color: #888; font-size: 12px;"><strong>Price:</strong> ${accommodation.priceLevel}</p>` : ''}
                                        <div style="display: flex; gap: 8px;">
                                            <button
                                                onclick="window.viewAccommodationDetail('${accommodation.id}')"
                                                style="
                                                    flex: 1;
                                                    padding: 8px 12px;
                                                    background-color: #3b82f6;
                                                    color: white;
                                                    border: none;
                                                    border-radius: 6px;
                                                    font-size: 13px;
                                                    font-weight: 600;
                                                    cursor: pointer;
                                                    transition: background-color 0.2s;
                                                "
                                                onmouseover="this.style.backgroundColor='#2563eb'"
                                                onmouseout="this.style.backgroundColor='#3b82f6'"
                                            >
                                                View Details
                                            </button>
                                            <button
                                                onclick="window.open('https://www.google.com/maps?q=${accLat},${accLon}', '_blank')"
                                                style="
                                                    flex: 1;
                                                    padding: 8px 12px;
                                                    background-color: #34a853;
                                                    color: white;
                                                    border: none;
                                                    border-radius: 6px;
                                                    font-size: 13px;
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
                                `);

                                new window.mapboxgl.Marker(markerElement)
                                    .setLngLat([accLon, accLat])
                                    .setPopup(popup)
                                    .addTo(map);
                            }
                        });
                    }

                    // Add restaurants
                    if (cityData.restaurants && cityData.restaurants.length > 0) {
                        cityData.restaurants.forEach(restaurant => {
                            if (selectedCategory && selectedCategory !== 'restaurant') return;
                            if (restaurant.location && restaurant.location.coordinates) {
                                const [restLon, restLat] = restaurant.location.coordinates;
                                const markerElement = createMarkerElement('#ef4444');

                                const popup = new window.mapboxgl.Popup().setHTML(`
                                    <div style="min-width: 200px; max-width: 300px;">
                                        <h3 style="margin: 0 0 8px 0; color: #333; font-size: 16px; font-weight: 600;">${restaurant.name}</h3>
                                        <p style="margin: 0 0 8px 0; color: #ef4444; text-transform: capitalize; font-weight: bold; font-size: 12px;">${restaurant.category?.name || 'Restaurant'}</p>
                                        ${restaurant.shortDescription ? `<p style="margin: 0 0 8px 0; color: #666; font-size: 13px; line-height: 1.4;">${restaurant.shortDescription.substring(0, 100)}${restaurant.shortDescription.length > 100 ? '...' : ''}</p>` : ''}
                                        ${restaurant.priceLevel ? `<p style="margin: 0 0 12px 0; color: #888; font-size: 12px;"><strong>Price:</strong> ${restaurant.priceLevel}</p>` : ''}
                                        <div style="display: flex; gap: 8px;">
                                            <button
                                                onclick="window.viewRestaurantDetail('${restaurant.id}')"
                                                style="
                                                    flex: 1;
                                                    padding: 8px 12px;
                                                    background-color: #ef4444;
                                                    color: white;
                                                    border: none;
                                                    border-radius: 6px;
                                                    font-size: 13px;
                                                    font-weight: 600;
                                                    cursor: pointer;
                                                    transition: background-color 0.2s;
                                                "
                                                onmouseover="this.style.backgroundColor='#dc2626'"
                                                onmouseout="this.style.backgroundColor='#ef4444'"
                                            >
                                                View Details
                                            </button>
                                            <button
                                                onclick="window.open('https://www.google.com/maps?q=${restLat},${restLon}', '_blank')"
                                                style="
                                                    flex: 1;
                                                    padding: 8px 12px;
                                                    background-color: #34a853;
                                                    color: white;
                                                    border: none;
                                                    border-radius: 6px;
                                                    font-size: 13px;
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
                                `);

                                new window.mapboxgl.Marker(markerElement)
                                    .setLngLat([restLon, restLat])
                                    .setPopup(popup)
                                    .addTo(map);
                            }
                        });
                    }

                    // Add helpful things
                    if (cityData.helpfulThings && cityData.helpfulThings.length > 0) {
                        cityData.helpfulThings.forEach(helpful => {
                            // Filter: show if no category selected or selectedCategory === 'helpful'
                            if (selectedCategory && selectedCategory !== 'helpful') return;
                            if (helpful.location && helpful.location.coordinates) {
                                const [helpLon, helpLat] = helpful.location.coordinates;
                                const markerElement = createMarkerElement('#10b981');

                                const popup = new window.mapboxgl.Popup().setHTML(`
                                    <div style="min-width: 200px; max-width: 300px;">
                                        <h3 style="margin: 0 0 8px 0; color: #333; font-size: 16px; font-weight: 600;">${helpful.title}</h3>
                                        <p style="margin: 0 0 8px 0; color: #10b981; text-transform: capitalize; font-weight: bold; font-size: 12px;">${helpful.category?.name || 'Helpful Information'}</p>
                                        ${helpful.description ? `<p style="margin: 0 0 12px 0; color: #666; font-size: 13px; line-height: 1.4;">${helpful.description.substring(0, 100)}${helpful.description.length > 100 ? '...' : ''}</p>` : ''}
                                        <div style="display: flex; gap: 8px;">
                                            <button
                                                onclick="window.viewHelpfulDetail('${helpful.id}')"
                                                style="
                                                    flex: 1;
                                                    padding: 8px 12px;
                                                    background-color: #10b981;
                                                    color: white;
                                                    border: none;
                                                    border-radius: 6px;
                                                    font-size: 13px;
                                                    font-weight: 600;
                                                    cursor: pointer;
                                                    transition: background-color 0.2s;
                                                "
                                                onmouseover="this.style.backgroundColor='#059669'"
                                                onmouseout="this.style.backgroundColor='#10b981'"
                                            >
                                                View Details
                                            </button>
                                            <button
                                                onclick="window.open('https://www.google.com/maps?q=${helpLat},${helpLon}', '_blank')"
                                                style="
                                                    flex: 1;
                                                    padding: 8px 12px;
                                                    background-color: #34a853;
                                                    color: white;
                                                    border: none;
                                                    border-radius: 6px;
                                                    font-size: 13px;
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
                                `);

                                new window.mapboxgl.Marker(markerElement)
                                    .setLngLat([helpLon, helpLat])
                                    .setPopup(popup)
                                    .addTo(map);
                            }
                        });
                    }

                    // Add festivals
                    if (cityData.festivals && cityData.festivals.length > 0) {
                        cityData.festivals.forEach(festival => {
                            if (selectedCategory && selectedCategory !== 'festival') return;
                            if (festival.location && festival.location.coordinates) {
                                const [festLon, festLat] = festival.location.coordinates;
                                const markerElement = createMarkerElement('#f59e0b');

                                const formatDate = (dateStr) => {
                                    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                                };

                                const formatTime = (timeStr) => {
                                    if (!timeStr) return 'N/A';
                                    return timeStr.substring(0, 5);
                                };

                                const popup = new window.mapboxgl.Popup().setHTML(`
                                    <div style="min-width: 200px; max-width: 300px;">
                                        <h3 style="margin: 0 0 8px 0; color: #333; font-size: 16px; font-weight: 600;">${festival.name}</h3>
                                        <p style="margin: 0 0 8px 0; color: #f59e0b; text-transform: capitalize; font-weight: bold; font-size: 12px;">Festival</p>
                                        ${festival.description ? `<p style="margin: 0 0 8px 0; color: #666; font-size: 13px; line-height: 1.4;">${festival.description.substring(0, 100)}${festival.description.length > 100 ? '...' : ''}</p>` : ''}
                                        <div style="margin: 0 0 8px 0; padding: 8px; background-color: #fef3c7; border-radius: 4px;">
                                            <p style="margin: 0 0 4px 0; color: #92400e; font-size: 12px;"><strong>Date:</strong> ${formatDate(festival.startDate)} - ${formatDate(festival.endDate)}</p>
                                            <p style="margin: 0; color: #92400e; font-size: 12px;"><strong>Time:</strong> ${festival.startTime && festival.endTime ? `${formatTime(festival.startTime)} - ${formatTime(festival.endTime)}` : ''}</p>
                                        </div>
                                        ${festival.ticketRequired ? '<p style="margin: 0 0 8px 0; color: #dc2626; font-size: 12px; font-weight: 600;">🎫 Ticket Required</p>' : '<p style="margin: 0 0 8px 0; color: #059669; font-size: 12px; font-weight: 600;">✓ Free Entry</p>'}
                                        <button
                                            onclick="window.open('https://www.google.com/maps?q=${festLat},${festLon}', '_blank')"
                                            style="
                                                width: 100%;
                                                padding: 8px 12px;
                                                background-color: #34a853;
                                                color: white;
                                                border: none;
                                                border-radius: 6px;
                                                font-size: 13px;
                                                font-weight: 600;
                                                cursor: pointer;
                                                transition: background-color 0.2s;
                                            "
                                            onmouseover="this.style.backgroundColor='#2d8e47'"
                                            onmouseout="this.style.backgroundColor='#34a853'"
                                        >
                                            Open in Google Maps
                                        </button>
                                    </div>
                                `);

                                new window.mapboxgl.Marker(markerElement)
                                    .setLngLat([festLon, festLat])
                                    .setPopup(popup)
                                    .addTo(map);
                            }
                        });
                    }

                    // Add navigation controls
                    map.addControl(new window.mapboxgl.NavigationControl());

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
                console.error('Error initializing CityAdmin map:', error);
            }
        };

        initializeMap();
    }, [cityData, loading, mapStyle, selectedCategory]);

    if (loading) {
        return (
            <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#171716] mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading map data...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen flex items-center justify-center">
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    <p>{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-transparent lg:ml-[287px] min-h-screen">
            <div className="p-4 md:p-6">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                        {cityData?.city?.name} Map
                    </h1>
                    <p className="text-gray-600 mt-2">
                        Explore all locations in your city
                    </p>
                </div>

                {/* Map Style Switcher and Legend */}
                <div className="mb-4 space-y-4">
                    {/* Map Style Switcher */}
                   

                    {/* Map Legend */}
                    <div className="bg-white p-4 rounded-lg shadow">
                        <h3 className="font-semibold text-gray-900 mb-3">Map Legend</h3>
                        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-6 bg-[#ff6b35] rounded-full border-2 border-white shadow-md"></div>
                                <span className="text-sm font-medium text-gray-700">City Center</span>
                            </div>

                            {/** Clickable legend items to filter categories. Clicking toggles selection. Helpful is always visible but can be used to focus only helpful entries. */}
                            <button
                                type="button"
                                onClick={() => setSelectedCategory(selectedCategory === 'attraction' ? null : 'attraction')}
                                className={`flex items-center gap-2 p-1 rounded ${selectedCategory === 'attraction' ? 'ring-2 ring-offset-2 ring-indigo-300' : ''}`}
                            >
                                <div className="w-6 h-6 bg-[#8b5cf6] rounded-full border-2 border-white shadow-md" />
                                <span className="text-sm font-medium text-gray-700">Attractions ({cityData?.attractions?.length || 0})</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setSelectedCategory(selectedCategory === 'accommodation' ? null : 'accommodation')}
                                className={`flex items-center gap-2 p-1 rounded ${selectedCategory === 'accommodation' ? 'ring-2 ring-offset-2 ring-blue-300' : ''}`}
                            >
                                <div className="w-6 h-6 bg-[#3b82f6] rounded-full border-2 border-white shadow-md" />
                                <span className="text-sm font-medium text-gray-700">Accommodations ({cityData?.accommodations?.length || 0})</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setSelectedCategory(selectedCategory === 'restaurant' ? null : 'restaurant')}
                                className={`flex items-center gap-2 p-1 rounded ${selectedCategory === 'restaurant' ? 'ring-2 ring-offset-2 ring-red-300' : ''}`}
                            >
                                <div className="w-6 h-6 bg-[#ef4444] rounded-full border-2 border-white shadow-md" />
                                <span className="text-sm font-medium text-gray-700">Restaurants ({cityData?.restaurants?.length || 0})</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setSelectedCategory(selectedCategory === 'helpful' ? null : 'helpful')}
                                className={`flex items-center gap-2 p-1 rounded ${selectedCategory === 'helpful' ? 'ring-2 ring-offset-2 ring-green-300' : ''}`}
                            >
                                <div className="w-6 h-6 bg-[#10b981] rounded-full border-2 border-white shadow-md" />
                                <span className="text-sm font-medium text-gray-700">Helpful ({cityData?.helpfulThings?.length || 0})</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setSelectedCategory(selectedCategory === 'festival' ? null : 'festival')}
                                className={`flex items-center gap-2 p-1 rounded ${selectedCategory === 'festival' ? 'ring-2 ring-offset-2 ring-yellow-300' : ''}`}
                            >
                                <div className="w-6 h-6 bg-[#f59e0b] rounded-full border-2 border-white shadow-md" />
                                <span className="text-sm font-medium text-gray-700">Festivals ({cityData?.festivals?.length || 0})</span>
                            </button>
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

export default CityMap;
