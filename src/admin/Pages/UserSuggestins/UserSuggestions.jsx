import { useState, useEffect } from "react";
import { useLocation } from 'react-router-dom';
import { MapPin, ChevronDown, User, Tag, DollarSign, Calendar } from "lucide-react";
import search from "./assets/search.png";
import { getUserSuggestions } from "../../../API/sAdminService";
import { getCities, getCategory } from "../../../API/sAdminService";

function UserSuggestions() {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [selectedCity, setSelectedCity] = useState("All Cities");
  const [selectedCityId, setSelectedCityId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [selectedCategoryType, setSelectedCategoryType] = useState('All');
  const [selectedTravelStyle, setSelectedTravelStyle] = useState("All");
  const [selectedBudget, setSelectedBudget] = useState("All");
  const [selectedSeason, setSelectedSeason] = useState("All");

  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [isTravelStyleDropdownOpen, setIsTravelStyleDropdownOpen] = useState(false);
  const [isBudgetDropdownOpen, setIsBudgetDropdownOpen] = useState(false);
  const [isSeasonDropdownOpen, setIsSeasonDropdownOpen] = useState(false);

  const [suggestions, setSuggestions] = useState([]);
  const [userIdParam, setUserIdParam] = useState(null);
  const [cities, setCities] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  

  const travelStyles = ["All", "solo", "couple", "family", "friends"];
  const budgets = ["All", "economic", "moderate", "luxury"];
  const seasons = ["All", "spring", "summer", "autumn", "winter"];
  const categoryTypes = ["All", "attraction", "accommodation", "restaurant", "helpful_thing"];

  // When category type changes, clear selected category selection
  useEffect(() => {
    setSelectedCategory('All Categories');
    setSelectedCategoryId(null);
  }, [selectedCategoryType]);

  const location = useLocation();

  // update userId from query params
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const uid = q.get('userId');
    setUserIdParam(uid);
  }, [location.search]);

  // Fetch initial data
  useEffect(() => {
    fetchInitialData();
  }, []);

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch suggestions when filters change
  useEffect(() => {
    fetchSuggestions();
  }, [debouncedSearchTerm, selectedCityId, selectedCategoryId, selectedTravelStyle, selectedBudget, selectedSeason, selectedCategoryType]);

  const fetchInitialData = async () => {
    try {
      const [citiesResponse, categoriesResponse] = await Promise.all([
        getCities(true),
        getCategory()
      ]);

      if (citiesResponse.data.success) {
        setCities(citiesResponse.data.data.cities || []);
      }

      if (categoriesResponse.data.success) {
        setCategories(categoriesResponse.data.data.categories || []);
      }
    } catch (error) {
      console.error('Error fetching initial data:', error);
      setError('Failed to load filters');
    }
  };

  const fetchSuggestions = async () => {
    setLoading(true);
    setError('');

    try {
      const params = {};
  if (selectedCityId) params.cityId = selectedCityId;
  if (selectedCategoryId) params.categoryId = selectedCategoryId;
  if (userIdParam) params.userId = userIdParam;
      if (selectedTravelStyle !== "All") params.travelStyle = selectedTravelStyle;
      if (selectedBudget !== "All") params.budget = selectedBudget;
      if (selectedSeason !== "All") params.season = selectedSeason;
      params.sortBy = 'createdAt';
      params.order = 'DESC';

      const response = await getUserSuggestions(params);

      if (response.data.success) {
        let filteredSuggestions = response.data.data.suggestions || [];

        // Apply client-side search filter (since API might not support search)
        if (debouncedSearchTerm) {
          filteredSuggestions = filteredSuggestions.filter(s =>
            s.title?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
            s.user?.firstName?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
            s.user?.lastName?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
            s.user?.email?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
            s.city?.name?.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
          );
        }

        // Filter by category type (client-side) if a specific type is selected
        if (selectedCategoryType && selectedCategoryType !== 'All') {
          filteredSuggestions = filteredSuggestions.filter(suggestion => {
            // suggestion.categories is an array of category objects with 'type'
            const suggestionTypes = (suggestion.categories || []).map(c => c.type);
            return suggestionTypes.includes(selectedCategoryType);
          });
        }

        setSuggestions(filteredSuggestions);
      } else {
        setError(response.data.message || 'Failed to fetch suggestions');
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setError('Failed to load suggestions');
    } finally {
      setLoading(false);
    }
  };

  const handleCityFilter = (city) => {
    if (city === "All Cities") {
      setSelectedCity("All Cities");
      setSelectedCityId(null);
    } else {
      setSelectedCity(city.name);
      setSelectedCityId(city.id);
    }
    setIsCityDropdownOpen(false);
  };

  const handleCategoryFilter = (category) => {
    if (category === "All Categories") {
      setSelectedCategory("All Categories");
      setSelectedCategoryId(null);
    } else {
      setSelectedCategory(category.name);
      setSelectedCategoryId(category.id);
    }
    setIsCategoryDropdownOpen(false);
  };

  const handleTravelStyleFilter = (style) => {
    setSelectedTravelStyle(style);
    setIsTravelStyleDropdownOpen(false);
  };

  const handleBudgetFilter = (budget) => {
    setSelectedBudget(budget);
    setIsBudgetDropdownOpen(false);
  };

  const handleSeasonFilter = (season) => {
    setSelectedSeason(season);
    setIsSeasonDropdownOpen(false);
  };

  return (
    <div className="bg-transparent lg:ml-[287px] min-h-screen">
      <div className="md:px-6 md:py-4 p-4">
        <style>{`::-webkit-scrollbar { display: none; }`}</style>

        {/* Error Display */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {/* Header Controls */}
        <div className="w-full flex flex-col md:flex-row gap-3 justify-between items-center mb-6">
          {/* Search */}
          <div className="w-full md:w-2/3">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white text-black border outline-none border-[#E6E6E8] h-[50px] w-full rounded-lg pl-3 pr-11"
                placeholder="Search by title, user, or city..."
              />
              <img
                src={search}
                alt="Search Icon"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 w-[18px] opacity-70"
              />
            </div>
          </div>

          {/* City Filter Dropdown */}
          <div className="relative w-full md:w-1/3">
            <button
              onClick={() => setIsCityDropdownOpen(!isCityDropdownOpen)}
              className="bg-white text-black border border-[#E6E6E8] h-[50px] w-full rounded-lg pl-3 pr-10 text-left flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gray-500" />
                <span className="text-sm">{selectedCity}</span>
              </div>
              <ChevronDown className={`w-4 h-4 transition-transform ${isCityDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {isCityDropdownOpen && (
              <div className="absolute top-12 left-0 right-0 bg-white border border-[#E6E6E8] rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                <button
                  onClick={() => handleCityFilter("All Cities")}
                  className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 ${
                    selectedCity === "All Cities" ? 'bg-gray-100 text-[#171716] font-medium' : 'text-gray-700'
                  }`}
                >
                  All Cities
                </button>
                {cities.map((city) => (
                  <button
                    key={city.id}
                    onClick={() => handleCityFilter(city)}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 ${
                      selectedCity === city.name ? 'bg-gray-100 text-[#171716] font-medium' : 'text-gray-700'
                    }`}
                  >
                    {city.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Additional Filters */}
        <div className="mb-6 flex flex-wrap gap-3">
          {/* Category Type Filter (show only types) */}
          <div className="relative">
            <button
              onClick={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
              className="bg-white text-black border border-[#E6E6E8] h-[45px] px-4 rounded-lg text-sm flex items-center gap-2 hover:bg-gray-50"
            >
              <Tag className="w-4 h-4 text-gray-500" />
              {selectedCategoryType === 'All' ? 'All Types' : selectedCategoryType}
              <ChevronDown className={`w-3 h-3 transition-transform ${isCategoryDropdownOpen ? 'rotate-180' : ''}`} />
            </button>
            {isCategoryDropdownOpen && (
              <div className="absolute top-12 left-0 bg-white border border-[#E6E6E8] rounded-lg shadow-lg z-10 max-h-40 overflow-y-auto min-w-[200px]">
                <div className="p-2 flex flex-col gap-1">
                  {categoryTypes.map((type) => (
                    <button
                      key={type}
                      onClick={() => {
                        setSelectedCategoryType(type);
                        // clear any specific category selection
                        setSelectedCategory('All Categories');
                        setSelectedCategoryId(null);
                        setIsCategoryDropdownOpen(false);
                      }}
                      className={`w-full text-left text-sm px-3 py-2 rounded hover:bg-gray-50 ${selectedCategoryType === type ? 'bg-gray-100 font-medium' : ''}`}
                    >
                      {type === 'All' ? 'All Types' : type}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          
      

     
        </div>

        {/* Suggestions Cards with Skeletons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
          {loading ? (
            // Skeleton Loaders
            [...Array(6)].map((_, index) => (
              <div
                key={index}
                className="bg-white rounded-xl border border-[#EBEBEC] p-5 shadow-sm animate-pulse"
              >
                {/* User Info Skeleton */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-200"></div>
                    <div>
                      <div className="h-4 w-24 bg-gray-200 rounded mb-2"></div>
                      <div className="h-3 w-32 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                </div>

                {/* Title Skeleton */}
                <div className="h-5 w-3/4 bg-gray-200 rounded mb-3"></div>

                {/* Location Skeleton */}
                <div className="h-10 bg-gray-100 rounded-lg mb-3"></div>

                {/* Address Skeleton */}
                <div className="h-14 bg-gray-100 rounded-lg mb-3"></div>

                {/* Details Grid Skeleton */}
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="h-14 bg-gray-100 rounded-lg"></div>
                  <div className="h-14 bg-gray-100 rounded-lg"></div>
                </div>

                {/* Categories Skeleton */}
                <div className="mb-3">
                  <div className="h-3 w-16 bg-gray-200 rounded mb-2"></div>
                  <div className="flex gap-1">
                    <div className="h-6 w-16 bg-gray-200 rounded-full"></div>
                    <div className="h-6 w-20 bg-gray-200 rounded-full"></div>
                  </div>
                </div>

                {/* Seasons Skeleton */}
                <div>
                  <div className="h-3 w-24 bg-gray-200 rounded mb-2"></div>
                  <div className="flex gap-1">
                    <div className="h-6 w-14 bg-gray-200 rounded-full"></div>
                    <div className="h-6 w-16 bg-gray-200 rounded-full"></div>
                  </div>
                </div>

                {/* Date Skeleton */}
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="h-3 w-32 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))
          ) : (
            // Actual Suggestions
            suggestions.map((s) => (
              <div
                key={s.id}
                className="bg-white rounded-xl border border-[#EBEBEC] p-5 shadow-sm hover:shadow-lg transition-shadow"
              >
                {/* User Info */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={s.user.profileImage || "https://via.placeholder.com/40"}
                      alt={s.user.firstName}
                      className="w-10 h-10 rounded-full object-cover border-2 border-gray-200"
                    />
                    <div>
                    {/* Status Badge */}
                    <div className="ml-4 flex-shrink-0">
                      {s.status === 'completed' ? (
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">Completed</span>
                      ) : s.status === 'rejected' ? (
                        <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full font-medium">Rejected</span>
                      ) : (
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full font-medium">Pending Review</span>
                      )}
                    </div>
                      <h2 className="text-base font-semibold text-[#131313]">
                        {s.user.firstName} {s.user.lastName}
                      </h2>
                      <p className="text-xs text-gray-500">{s.user.email}</p>
                    </div>
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold text-gray-900 mb-3">{s.title}</h3>

                {/* Location */}
                <div className="flex items-center gap-2 mb-3 bg-gray-50 px-3 py-2 rounded-lg">
                  <MapPin className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">{s.city.name}, {s.city.country}</span>
                </div>

                {/* Address */}
                {s.address && (
                  <div className="mb-3 px-3 py-2 bg-amber-50 rounded-lg">
                    <p className="text-xs text-gray-600 mb-1">Address:</p>
                    <p className="text-sm text-gray-800">{s.address}</p>
                  </div>
                )}

                {/* Budget */}
                <div className="mb-3 bg-green-50 px-3 py-2 rounded-lg">
                  <p className="text-xs text-gray-600 mb-1">Budget</p>
                  <p className="text-sm font-semibold text-green-800 capitalize">{s.budget}</p>
                </div>

                {/* Travel Styles */}
                {s.travelStyle && (Array.isArray(s.travelStyle) ? s.travelStyle.length > 0 : s.travelStyle) && (
                  <div className="mb-3">
                    <p className="text-xs text-gray-600 mb-1">Travel Style:</p>
                    <div className="flex flex-wrap gap-1">
                      {Array.isArray(s.travelStyle) ? (
                        s.travelStyle.map((style, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full capitalize font-medium"
                          >
                            {style}
                          </span>
                        ))
                      ) : (
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full capitalize font-medium">
                          {s.travelStyle}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Categories */}
                {s.categories && s.categories.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs text-gray-600 mb-2">Categories:</p>
                    {(() => {
                      const groupedCategories = s.categories.reduce((acc, cat) => {
                        const type = cat.type.replace('_', ' ');
                        if (!acc[type]) acc[type] = [];
                        acc[type].push(cat.name);
                        return acc;
                      }, {});
                      
                      return Object.entries(groupedCategories).map(([type, names]) => (
                        <div key={type} className="mb-2 last:mb-0">
                          <p className="text-xs text-gray-700 font-bold uppercase tracking-wide mb-1.5 capitalize">{type}:</p>
                          <div className="flex flex-wrap gap-1">
                            {names.map((name, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full font-medium"
                              >
                                {name}
                              </span>
                            ))}
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                )}

                {/* Seasons */}
                {s.popularSeasons && s.popularSeasons.length > 0 && (
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Popular Seasons:</p>
                    <div className="flex flex-wrap gap-1">
                      {s.popularSeasons.map((season, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full capitalize font-medium"
                        >
                          {season}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Created Date */}
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <p className="text-xs text-gray-500">
                    Submitted: {new Date(s.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </p>
                </div>
                {/* Status changes managed elsewhere; controls removed for super-admin */}
              </div>
            ))
          )}

          {!loading && suggestions.length === 0 && (
            <p className="col-span-full text-center text-gray-500 mt-6">
              No suggestions found matching your filters.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default UserSuggestions;
