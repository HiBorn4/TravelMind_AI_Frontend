import React, { Suspense, lazy } from 'react'
import { Route, Routes } from 'react-router-dom'

// Core components - keep these as regular imports since they're always needed
import AdminLayout from './Layout/AdminLayout'
import AdminLogin from './auth/AdminLogin'
import CityAdminLayout from './Layout/CityAdminLayout'
import ProtectedRoute from './components/ProtectedRoute'
import AuthRedirect from './components/AuthRedirect'

// Loading component
const LoadingSpinner = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#EAF892]"></div>
  </div>
);

// Lazy load all page components
const Dashboard = lazy(() => import('./admin/Pages/Dashboard/Dashbord'))
const Users = lazy(() => import('./admin/Pages/Users/Users'))
const UserItineraries = lazy(() => import('./admin/Pages/UserItineraries/UserItineraries'))
const ItineraryDetail = lazy(() => import('./admin/Pages/UserItineraries/ItineraryDetail'))
const ItineraryMap = lazy(() => import('./admin/Pages/UserItineraries/ItineraryMap'))
const CityAdmin = lazy(() => import('./admin/Pages/CityAdmins/CityAdmins'))
const CityAdminDetailPage = lazy(() => import('./admin/Pages/CityAdmins/CityAdminDetailPage'))
const Restaurents = lazy(() => import('./admin/Pages/CityAdmins/Restaurents'))
const HelpfulThingsOld = lazy(() => import('./admin/Pages/CityAdmins/HelpfulThings'))
const Accommodation = lazy(() => import('./admin/Pages/CityAdmins/Accommodation'))
const TouristAttractionsDetail = lazy(() => import('./admin/Pages/CityAdmins/TouristAttractionsDetail'))
const TouristAttractionsOld = lazy(() => import('./admin/Pages/CityAdmins/TouristAttractions'))
const HelpfulThingsDetail = lazy(() => import('./admin/Pages/CityAdmins/HelpfulThingsDetail'))
const RestaurantDetail = lazy(() => import('./admin/Pages/CityAdmins/RestaurentDetail'))
const AccommodationDetail = lazy(() => import('./admin/Pages/CityAdmins/AccomodationDetail'))
const Cities = lazy(() => import('./admin/Pages/Cities/Cities'))
const CityDetail = lazy(() => import('./admin/Pages/Cities/CityDetail'))
const CityMap = lazy(() => import('./admin/Pages/Cities/CityMap'))
const Accommodations = lazy(() => import('./admin/Pages/Accommodations/Accommodations'))
const Restaurants = lazy(() => import('./admin/Pages/Restaurants/Restaurants'))
const HelpfulThings = lazy(() => import('./admin/Pages/HelpfulThings/HelpfulThings'))
const TouristAttractions = lazy(() => import('./admin/Pages/TouristAttractions/TouristAttractions'))
const Categories = lazy(() => import('./admin/Pages/Categories/Categories'))
const UserSuggestions = lazy(() => import('./admin/Pages/UserSuggestins/UserSuggestions'))
const UserReviews = lazy(() => import('./admin/Pages/Reviews/UserReviews'))
const UserFavorites = lazy(() => import('./admin/Pages/Favorites/UserFavorites'))
const AdminFestivals = lazy(() => import('./admin/Pages/Festivals/AdminFestivals'))
const NotFound = lazy(() => import('./pages/NotFound'))

// City Admin Pages
const CityAdminDashboard = lazy(() => import('./CityAdmin/Pages/Dashboard/CityAdminDashbord'))
const CityAdminAccomodationDetail = lazy(() => import('./CityAdmin/Pages/Accommodations/CityAdminAccomodationDetail'))
const CtyAdminAccommodations = lazy(() => import('./CityAdmin/Pages/Accommodations/CtyAdminAccommodations'))
const CtyAdminRestaurants = lazy(() => import('./CityAdmin/Pages/Restaurants/CtyAdminRestaurants'))
const CityAdminRestaurentsDetail = lazy(() => import('./CityAdmin/Pages/Restaurants/CityAdminRestaurentsDetail'))
const CtyAdminHelpfulThings = lazy(() => import('./CityAdmin/Pages/HelpfulThings/CtyAdminHelpfulThings'))
const CityAdminHelpfullThingsDetail = lazy(() => import('./CityAdmin/Pages/HelpfulThings/CityAdminHelpfullThingsDetail'))
const CityAdminTouristAttractonsDetail = lazy(() => import('./CityAdmin/Pages/TouristAttractions/CityAdminTouristAttractonsDetail'))
const CtyAdminTouristAttractions = lazy(() => import('./CityAdmin/Pages/TouristAttractions/CtyAdminTouristAttractions'))
const CityAdminMap = lazy(() => import('./CityAdmin/Pages/CityMap/CityAdminMap'))
const AddImage = lazy(() => import('./CityAdmin/Pages/AddIImage.jsx/AddImage'))
const Festivals = lazy(() => import('./CityAdmin/Pages/Festivals/Festivals'))
const MyCity = lazy(() => import('./CityAdmin/Pages/MyCity/MyCity'))
const CityAdminUserSuggestions = lazy(() => import('./CityAdmin/Pages/UserSuggestions/UserSuggestions'))


function App() {

  return (
    <>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
        <Route path="/" element={
          <AuthRedirect>
            <AdminLogin />
          </AuthRedirect>
        } />

        {/* Super Admin Routes - Only accessible by super_admin */}
        <Route path="/sadmin" element={
          <ProtectedRoute allowedRoles={['super_admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }>
          <Route path="Dashboard" element={<Dashboard />} />
          <Route path="Users" element={<Users />} />
          <Route path="Users/:userId/itineraries" element={<UserItineraries />} />
          <Route path="itineraries/:itineraryId" element={<ItineraryDetail />} />
          <Route path="itineraries/:itineraryId/map" element={<ItineraryMap />} />
          <Route path="CityAdmin" element={<CityAdmin />} />
          <Route path="CityAdmin/:id" element={<CityAdminDetailPage />} />
          <Route path="city-admin/accommodations" element={<Accommodation />} />

          <Route path="city-admin/accommodation-detail" element={<AccommodationDetail />} />
          <Route path="city-admin/restaurants" element={<Restaurents />} />
          <Route path="city-admin/restaurant-detail" element={<RestaurantDetail />} />
          <Route path="city-admin/helpful-things-detail" element={<HelpfulThingsDetail />} />
          <Route path="city-admin/tourist-attractions-detail" element={<TouristAttractionsDetail />} />
          <Route path="HelpfulThings/:id" element={<HelpfulThingsDetail />} />
          <Route path="Restaurants/:id" element={<RestaurantDetail />} />
          <Route path="TouristAttractions/:id" element={<TouristAttractionsDetail />} />
          <Route path="Accommodations/:id" element={<AccommodationDetail />} />
          <Route path="Cities" element={<Cities />} />
          <Route path="Cities/:id" element={<CityDetail />} />
          <Route path="CityMap/:id" element={<CityMap />} />
          <Route path="Accommodations" element={<Accommodations />} />
          <Route path="Restaurants" element={<Restaurants />} />
          <Route path="HelpfulThings" element={<HelpfulThings />} />
          <Route path="city-admin/helpful-things" element={<HelpfulThingsOld />} />
          <Route path="TouristAttractions" element={<TouristAttractions />} />
          <Route path="city-admin/tourist-attractions" element={<TouristAttractionsOld />} />
          <Route path="Festivals" element={<AdminFestivals />} />
          <Route path="Categories" element={<Categories />} />
          <Route path="UserSuggestions" element={<UserSuggestions />} />
          <Route path="user-reviews" element={<UserReviews />} />
          <Route path="user-favorites" element={<UserFavorites />} />
        </Route>

        {/* City Admin Routes - Only accessible by city_admin */}
        <Route path="/cityAdmin" element={
          <ProtectedRoute allowedRoles={['city_admin']}>
            <CityAdminLayout />
          </ProtectedRoute>
        }>
          <Route path="Dashboard" element={<CityAdminDashboard />} />
          <Route path="MyCity" element={<MyCity />} />
          <Route path="accommodations" element={<CtyAdminAccommodations />} />
          <Route path="accommodations/:id" element={<CityAdminAccomodationDetail />} />
          <Route path="restaurants" element={<CtyAdminRestaurants />} />
          <Route path="restaurants/:id" element={<CityAdminRestaurentsDetail />} />
          <Route path="RestaurantDetail" element={<CityAdminRestaurentsDetail />} />
          <Route path="helpful-things" element={<CtyAdminHelpfulThings />} />
          <Route path="helpful-things/:id" element={<CityAdminHelpfullThingsDetail />} />
          <Route path="HelpfulThingsDetail" element={<CityAdminHelpfullThingsDetail />} />
          <Route path="HelpfulThings" element={<CtyAdminHelpfulThings />} />
          <Route path="tourist-attractions" element={<CtyAdminTouristAttractions />} />
          <Route path="tourist-attractions/:id" element={<CityAdminTouristAttractonsDetail />} />
          <Route path="TouristAttractions" element={<CtyAdminTouristAttractions />} />
          <Route path="TouristAttractionsDetail" element={<CityAdminTouristAttractonsDetail />} />
          <Route path="Festivals" element={<Festivals />} />
          <Route path="UserSuggestions" element={<CityAdminUserSuggestions />} />
          <Route path="CityMap" element={<CityAdminMap />} />
          <Route path="AddImage" element={<AddImage />} />
        </Route>

        {/* 404 Catch-all Route */}
        <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  )
}

export default App
