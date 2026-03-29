import API from "./axiosInstance";

// // Authentication APIs
export const login = (credentials) => API.post("admin/login", credentials, {
    headers: {
        'Content-Type': 'application/json'
    }
});
export const logout = () => API.get("/admin/logout");

// City APIs
export const createCity = (cityData) => API.post("/admin/cities", cityData, {
    headers: {
        'Content-Type': 'application/json'
    }
});
export const getCities = (isActive) => API.get(`/admin/cities?isActive=${isActive}`);
export const getCityById = (id) => API.get(`/admin/cities/${id}`);
export const getCityMap = (id) => API.get(`/admin/cities/${id}/details`);
export const deleteCity = (id) => API.delete(`/admin/cities/${id}`);
export const updateCity = (id, data) => API.put(`/admin/cities/${id}`, data, {
    headers: {
        'Content-Type': 'application/json'
    }
});

// Create City Admin
export const createCityAdmin = (adminData) => API.post("/admin/city-admin", adminData, {
    headers: {
        'Content-Type': 'application/json'
    }
});

export const updateCityAdmin = (id, adminData) => API.put(`/admin/city-admin/${id}`, adminData, {
    headers: {
        'Content-Type': 'application/json'
    }
});
export const toggleCityAdmin = (id) => API.get(`/admin/city-admin/${id}/toggle-active`);
export const deleteCityAdmin = (id) => API.delete(`/admin/city-admin/${id}`);

export const getCityAdmins = (isActive) => {
    if (isActive === undefined) {
        return API.get(`/admin/city-admins`);
    }
    return API.get(`/admin/city-admins?isActive=${isActive}`);
};

// Category APIs
export const createCategory = (categoryData) => API.post("/admin/categories", categoryData, {
    headers: {
        'Content-Type': 'application/json'
    }
});
export const updateCategory = (id, categoryData) => API.put(`/admin/categories/${id}`, categoryData, {
    headers: {
        'Content-Type': 'application/json'
    }
});

export const getCategory = () => API.get("/admin/categories");
export const deleteCategory = (id) => API.delete(`/admin/categories/${id}`);

// Accommodation APIs for Super Admin
export const getAccommodations = (params = {}) => {
    const queryParams = new URLSearchParams();
    
    // Add query parameters if provided
    if (params.search) queryParams.append('search', params.search);
    if (params.cityId) queryParams.append('cityId', params.cityId);
    if (params.categoryId) queryParams.append('categoryId', params.categoryId);
    if (params.priceLevel) queryParams.append('priceLevel', params.priceLevel);
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);
    
    const queryString = queryParams.toString();
    return API.get(`/admin/accommodations${queryString ? `?${queryString}` : ''}`);
};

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

// Restaurant APIs for Super Admin
export const getRestaurants = (params = {}) => {
    const queryParams = new URLSearchParams();
    
    // Add query parameters if provided
    if (params.search) queryParams.append('search', params.search);
    if (params.cityId) queryParams.append('cityId', params.cityId);
    if (params.categoryId) queryParams.append('categoryId', params.categoryId);
    if (params.priceLevel) queryParams.append('priceLevel', params.priceLevel);
    if (params.mealType) queryParams.append('mealType', params.mealType);
    if (params.travelStyle) queryParams.append('travelStyle', params.travelStyle);
    if (params.isWheelchairAccessible !== undefined) queryParams.append('isWheelchairAccessible', params.isWheelchairAccessible);
    if (params.requiresReservation !== undefined) queryParams.append('requiresReservation', params.requiresReservation);
    if (params.isActive !== undefined) queryParams.append('isActive', params.isActive);
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);
    
    const queryString = queryParams.toString();
    return API.get(`/admin/restaurants${queryString ? `?${queryString}` : ''}`);
};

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

// Helpful Things APIs for Super Admin
export const getHelpfulThings = (params = {}) => {
    const queryParams = new URLSearchParams();
    
    // Add query parameters if provided
    if (params.search) queryParams.append('search', params.search);
    if (params.cityId) queryParams.append('cityId', params.cityId);
    if (params.categoryId) queryParams.append('categoryId', params.categoryId);
    if (params.isActive !== undefined) queryParams.append('isActive', params.isActive);
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);
    
    const queryString = queryParams.toString();
    return API.get(`/admin/helpful-things${queryString ? `?${queryString}` : ''}`);
};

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

// Touristic Attractions APIs for Super Admin
export const getTouristicAttractions = (params = {}) => {
    const queryParams = new URLSearchParams();
    
    // Add query parameters if provided
    if (params.search) queryParams.append('search', params.search);
    if (params.cityId) queryParams.append('cityId', params.cityId);
    if (params.categoryId) queryParams.append('categoryId', params.categoryId);
    if (params.priceLevel) queryParams.append('priceLevel', params.priceLevel);
    if (params.season) queryParams.append('season', params.season);
    if (params.travelStyle) queryParams.append('travelStyle', params.travelStyle);
    if (params.isWheelchairAccessible !== undefined) queryParams.append('isWheelchairAccessible', params.isWheelchairAccessible);
    if (params.includeMeals !== undefined) queryParams.append('includeMeals', params.includeMeals);
    if (params.requiresReservation !== undefined) queryParams.append('requiresReservation', params.requiresReservation);
    if (params.isActive !== undefined) queryParams.append('isActive', params.isActive);
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);
    
    const queryString = queryParams.toString();
    return API.get(`/admin/attractions${queryString ? `?${queryString}` : ''}`);
};

export const getTouristicAttractionById = (id) => API.get(`/admin/touristic-attractions/${id}`);
export const createTouristicAttraction = (attractionData) => API.post("/admin/touristic-attractions", attractionData, {
    headers: {
        'Content-Type': 'multipart/form-data'
    }
});
export const updateTouristicAttraction = (id, attractionData) => API.put(`/admin/touristic-attractions/${id}`, attractionData, {
    headers: {
        'Content-Type': 'multipart/form-data'
    }
});
export const deleteTouristicAttraction = (id) => API.delete(`/admin/touristic-attractions/${id}`);
export const toggleTouristicAttractionStatus = (id) => API.patch(`/admin/touristic-attractions/${id}/toggle-status`);

// Festival Events APIs for Super Admin
export const getFestivalEvents = (params = {}) => {
    const queryParams = new URLSearchParams();
    
    // Add query parameters if provided
    if (params.search) queryParams.append('search', params.search);
    if (params.cityId) queryParams.append('cityId', params.cityId);
    if (params.startDate) queryParams.append('startDate', params.startDate);
    if (params.endDate) queryParams.append('endDate', params.endDate);
    if (params.ticketRequired !== undefined) queryParams.append('ticketRequired', params.ticketRequired);
    if (params.isActive !== undefined) queryParams.append('isActive', params.isActive);
    if (params.upcoming !== undefined) queryParams.append('upcoming', params.upcoming);
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);
    
    const queryString = queryParams.toString();
    return API.get(`/admin/festival-events${queryString ? `?${queryString}` : ''}`);
};

export const getFestivalEventById = (id) => API.get(`/admin/festival-events/${id}`);
export const createFestivalEvent = (festivalData) => API.post("/admin/festival-events", festivalData, {
    headers: {
        'Content-Type': 'multipart/form-data'
    }
});
export const updateFestival = (id, festivalData) => API.put(`/admin/festival-events/${id}`, festivalData);
export const deleteFestivalEvent = (id) => API.delete(`/admin/festival-events/${id}`);

// Dashboard APIs
export const getSuperAdminDashboard = () => API.get(`/admin/dashboard/super-admin`);
export const getCityAdminSummaryById = (cityAdminId) => API.get(`/admin/dashboard/summary/${cityAdminId}`);

// User APIs
export const getUsers = () => API.get(`/admin/users`);
export const getUserById = (id) => API.get(`/admin/users/${id}`);
export const getUserItinerary = (id) => API.get(`/admin/users/${id}/itineraries`);
export const getItineraryById = (itineraryId) => API.get(`/admin/users/itineraries/${itineraryId}`);

// User Reviews
export const getUserReviews = (userId) => API.get(`/admin/itinerary-reviews/user/${userId}`);

// User Favorites
export const getUserFavorites = (userId) => API.get(`/admin/favorites/user/${userId}`);

// User Suggestions APIs
export const getUserSuggestions = (params = {}) => {
    const queryParams = new URLSearchParams();

    // Add query parameters if provided
    if (params.cityId) queryParams.append('cityId', params.cityId);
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

// Update suggestion status (completed / rejected)
export const updateUserSuggestionStatus = (suggestionId, status) => {
    return API.patch(`/admin/user-suggestions/${suggestionId}/status`, { status }, {
        headers: {
            'Content-Type': 'application/json'
        }
    });
};

