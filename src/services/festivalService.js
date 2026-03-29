// Festival API service
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// Mock data for development - replace with actual API calls
const mockFestivals = [
    {
        id: "1",
        attractionId: "1",
        eventType: "festival",
        name: "Bucharest Music Festival",
        startDate: "2024-07-15",
        endDate: "2024-07-20",
        startTime: "18:00",
        endTime: "23:00",
        ticketRequired: true,
        isActive: true,
        description: "Annual music festival featuring local and international artists"
    },
    {
        id: "2",
        attractionId: "1", 
        eventType: "festival",
        name: "Romanian Folk Festival",
        startDate: "2024-08-10",
        endDate: "2024-08-12",
        startTime: "10:00",
        endTime: "22:00",
        ticketRequired: false,
        isActive: true,
        description: "Traditional Romanian folk music and dance celebration"
    }
];

let festivals = [...mockFestivals];

const festivalService = {
    // Get all festivals for a specific attraction
    async getFestivalsByAttraction(attractionId) {
        try {
            // Mock implementation - replace with actual API call
            // const response = await fetch(`${API_BASE_URL}/attractions/${attractionId}/festivals`);
            // const data = await response.json();
            
            // Return mock data filtered by attractionId
            return {
                success: true,
                data: festivals.filter(festival => festival.attractionId === attractionId)
            };
        } catch (error) {
            console.error('Error fetching festivals:', error);
            return {
                success: false,
                error: 'Failed to fetch festivals'
            };
        }
    },

    // Create a new festival
    async createFestival(festivalData) {
        try {
            // Mock implementation - replace with actual API call
            // const response = await fetch(`${API_BASE_URL}/festivals`, {
            //     method: 'POST',
            //     headers: {
            //         'Content-Type': 'application/json'
            //     },
            //     body: JSON.stringify(festivalData)
            // });
            // const data = await response.json();

            // Mock implementation
            const newFestival = {
                ...festivalData,
                id: (festivals.length + 1).toString(),
                eventType: 'festival'
            };
            festivals.push(newFestival);

            return {
                success: true,
                data: newFestival
            };
        } catch (error) {
            console.error('Error creating festival:', error);
            return {
                success: false,
                error: 'Failed to create festival'
            };
        }
    },

    // Update an existing festival
    async updateFestival(festivalId, festivalData) {
        try {
            // Mock implementation - replace with actual API call
            // const response = await fetch(`${API_BASE_URL}/festivals/${festivalId}`, {
            //     method: 'PUT',
            //     headers: {
            //         'Content-Type': 'application/json'
            //     },
            //     body: JSON.stringify(festivalData)
            // });
            // const data = await response.json();

            // Mock implementation
            const index = festivals.findIndex(f => f.id === festivalId);
            if (index !== -1) {
                festivals[index] = { ...festivals[index], ...festivalData };
                return {
                    success: true,
                    data: festivals[index]
                };
            } else {
                return {
                    success: false,
                    error: 'Festival not found'
                };
            }
        } catch (error) {
            console.error('Error updating festival:', error);
            return {
                success: false,
                error: 'Failed to update festival'
            };
        }
    },

    // Delete a festival
    async deleteFestival(festivalId) {
        try {
            // Mock implementation - replace with actual API call
            // const response = await fetch(`${API_BASE_URL}/festivals/${festivalId}`, {
            //     method: 'DELETE'
            // });

            // Mock implementation
            const index = festivals.findIndex(f => f.id === festivalId);
            if (index !== -1) {
                festivals.splice(index, 1);
                return {
                    success: true,
                    message: 'Festival deleted successfully'
                };
            } else {
                return {
                    success: false,
                    error: 'Festival not found'
                };
            }
        } catch (error) {
            console.error('Error deleting festival:', error);
            return {
                success: false,
                error: 'Failed to delete festival'
            };
        }
    },

    // Get a single festival by ID
    async getFestivalById(festivalId) {
        try {
            // Mock implementation - replace with actual API call
            // const response = await fetch(`${API_BASE_URL}/festivals/${festivalId}`);
            // const data = await response.json();

            // Mock implementation
            const festival = festivals.find(f => f.id === festivalId);
            if (festival) {
                return {
                    success: true,
                    data: festival
                };
            } else {
                return {
                    success: false,
                    error: 'Festival not found'
                };
            }
        } catch (error) {
            console.error('Error fetching festival:', error);
            return {
                success: false,
                error: 'Failed to fetch festival'
            };
        }
    }
};

export default festivalService;