import API from "./axiosInstance";

// Cities APIs
export const getMyCity = () => API.get("/admin/cities/my-city");
export const getMyCityDetails = () => API.get("/admin/cities/my-city/details");
export const updateMyCity = (id, cityData) => API.put(`/admin/cities/update/${id}`, cityData, {
    headers: {
        'Content-Type': 'multipart/form-data'
    }
});

// Accommodation APIs
export const getAccommodations = () => API.get("/admin/accommodations");
export const getAccommodationById = (id) => API.get(`/admin/accommodations/${id}`);
export const createAccommodation = (accommodationData) => API.post("/admin/accommodations", accommodationData, {
    headers: {
        'Content-Type': 'multipart/form-data'
    }
});
export const updateAccommodation = (id, accommodationData) => API.put(`/admin/accommodations/${id}`, accommodationData, {
    headers: {
        'Content-Type': 'multipart/form-data'
    }
});
export const deleteAccommodation = (id) => API.delete(`/admin/accommodations/${id}`);
export const toggleAccommodationStatus = (id) => API.patch(`/admin/accommodations/${id}/toggle-status`);


export const toggleTouristicAttractionStatus = (id) => API.patch(`/admin/touristic-attractions/${id}/toggle-status`);


export const getRestaurants = () => API.get("/admin/restaurants");
export const getRestaurantById = (id) => API.get(`/admin/restaurants/${id}`);
export const createRestaurant = (restaurantData) => API.post("/admin/restaurants", restaurantData, {
    headers: {
        'Content-Type': 'multipart/form-data'
    }
});
export const updateRestaurant = (id, restaurantData) => API.put(`/admin/restaurants/${id}`, restaurantData, {
    headers: {
        'Content-Type': 'multipart/form-data'
    }
});
export const deleteRestaurant = (id) => API.delete(`/admin/restaurants/${id}`);
export const toggleRestaurantStatus = (id) => API.patch(`/admin/restaurants/${id}/toggle-status`);

// Helpful Things APIs
export const getHelpfulThings = () => API.get("/admin/helpful-things");
export const getHelpfulThingById = (id) => API.get(`/admin/helpful-things/${id}`);
export const createHelpfulThing = (helpfulThingData) => API.post("/admin/helpful-things", helpfulThingData, {
    headers: {
        'Content-Type': 'multipart/form-data'
    }
});
export const updateHelpfulThing = (id, helpfulThingData) => API.put(`/admin/helpful-things/${id}`, helpfulThingData, {
    headers: {
        'Content-Type': 'multipart/form-data'
    }
});
export const deleteHelpfulThing = (id) => API.delete(`/admin/helpful-things/${id}`);

// Tourist Attractions API functions
export const getTouristAttractions = () => API.get('/admin/attractions');
export const getTouristAttractionById = (id) => API.get(`/admin/attractions/${id}`);
export const createTouristAttraction = (formData) => API.post('/admin/attractions', formData, {
    headers: {
        'Content-Type': 'multipart/form-data'
    }
});
export const updateTouristAttraction = (id, formData) => API.put(`/admin/attractions/${id}`, formData, {
    headers: {
        'Content-Type': 'multipart/form-data'
    }
});
export const deleteTouristAttraction = (id) => API.delete(`/admin/attractions/${id}`);

// Festival APIs
export const getFestivals = () => API.get("/admin/festival-events");
export const getFestivalById = (id) => API.get(`/admin/festival-events/${id}`);
export const createFestival = (festivalData) => API.post("/admin/festival-events", festivalData);
export const updateFestival = (id, festivalData) => API.put(`/admin/festival-events/${id}`, festivalData);
export const deleteFestival = (id) => API.delete(`/admin/festival-events/${id}`);

// Dashboard API for City Admin
export const getDashboard = () => API.get('/admin/dashboard');

// Image Upload API for City Admin
export const uploadImage = (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);

    return API.post('/admin/upload/image', formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
};

// User Suggestions APIs for City Admin
export const getUserSuggestions = (params = {}) => {
    const queryParams = new URLSearchParams();

    // Add query parameters if provided (no cityId for city admin - automatically filtered by their city)
    if (params.categoryId) queryParams.append('categoryId', params.categoryId);
    if (params.travelStyle) queryParams.append('travelStyle', params.travelStyle);
    if (params.budget) queryParams.append('budget', params.budget);
    if (params.userId) queryParams.append('userId', params.userId);
    if (params.season) queryParams.append('season', params.season);
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params.order) queryParams.append('order', params.order);

    const queryString = queryParams.toString();
    return API.get(`/admin/user-suggestions${queryString ? `?${queryString}` : ''}`);
};