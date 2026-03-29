import { useState, useEffect } from "react";
import { MapPin, ChevronDown, User, Tag, DollarSign, Calendar, MoreHorizontal } from "lucide-react";
import { motion } from "framer-motion";
import search from "./search.png";
import { getUserSuggestions } from "../../../API/cityAdminService";
import { getCategory, updateUserSuggestionStatus } from "../../../API/sAdminService";

function UserSuggestions() {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [selectedCategoryType, setSelectedCategoryType] = useState('All');
  const [selectedTravelStyle, setSelectedTravelStyle] = useState("All");
  const [selectedBudget, setSelectedBudget] = useState("All");
  const [selectedSeason, setSelectedSeason] = useState("All");

  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [isTravelStyleDropdownOpen, setIsTravelStyleDropdownOpen] = useState(false);
  const [isBudgetDropdownOpen, setIsBudgetDropdownOpen] = useState(false);
  const [isSeasonDropdownOpen, setIsSeasonDropdownOpen] = useState(false);

  const [suggestions, setSuggestions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [updatingStatus, setUpdatingStatus] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [confirmSuggestionId, setConfirmSuggestionId] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null); // 'completed' | 'rejected'

  const travelStyles = ["All", "solo", "couple", "family", "friends"];
  const budgets = ["All", "economic", "moderate", "luxury"];
  const seasons = ["All", "spring", "summer", "autumn", "winter"];
  const categoryTypes = ['All', 'attraction', 'accommodation', 'restaurant', 'helpful_thing'];

  // Fetch initial data
  useEffect(() => {
    fetchCategories();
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
  }, [debouncedSearchTerm, selectedCategoryId, selectedCategoryType, selectedTravelStyle, selectedBudget, selectedSeason]);

  const fetchCategories = async () => {
    try {
      const response = await getCategory();
      if (response.data.success) {
        // store all categories; dropdown will show only types
        setCategories(response.data.data.categories || []);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      setError('Failed to load filters');
    }
  };

  const fetchSuggestions = async () => {
    setLoading(true);
    setError('');

    try {
      const params = {};
      if (selectedCategoryId) params.categoryId = selectedCategoryId;
      if (selectedTravelStyle !== "All") params.travelStyle = selectedTravelStyle;
      if (selectedBudget !== "All") params.budget = selectedBudget;
      if (selectedSeason !== "All") params.season = selectedSeason;
      params.sortBy = 'createdAt';
      params.order = 'DESC';

      const response = await getUserSuggestions(params);

      if (response.data.success) {
        let filteredSuggestions = response.data.data.suggestions || [];

        // Apply client-side search filter
        if (debouncedSearchTerm) {
          filteredSuggestions = filteredSuggestions.filter(s =>
            s.title?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
            s.user?.firstName?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
            s.user?.lastName?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
            s.user?.email?.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
          );
        }

        // Apply client-side category type filter when a specific type is selected
        if (selectedCategoryType && selectedCategoryType !== 'All') {
          filteredSuggestions = filteredSuggestions.filter(s =>
            (s.categories || []).some(c => c.type === selectedCategoryType)
          );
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
        <div className="w-full mb-6">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white text-black border outline-none border-[#E6E6E8] h-[50px] w-full rounded-lg pl-3 pr-11"
              placeholder="Search by title, user..."
            />
            <img
              src={search}
              alt="Search Icon"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 w-[18px] opacity-70"
            />
          </div>
        </div>

        {/* Filters */}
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
                      <h2 className="text-base font-semibold text-[#131313]">
                        {s.user.firstName} {s.user.lastName}
                      </h2>
                      <p className="text-xs text-gray-500">{s.user.email}</p>
                    </div>
                  </div>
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
                {/* Redesigned action buttons: pill-shaped with icons */}
                <div className="mt-3 flex items-center gap-2">
                  <button
                    disabled={s.status === 'completed' || updatingStatus[s.id]}
                    onClick={() => {
                      if (s.status === 'completed') return;
                      setConfirmSuggestionId(s.id);
                      setConfirmAction('completed');
                      setConfirming(true);
                    }}
                    title="Mark as done"
                    className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-full shadow-sm transition ${s.status === 'completed' ? 'bg-green-600 text-white' : 'bg-white text-green-700 border border-green-200 hover:bg-green-50'} ${updatingStatus[s.id] ? 'opacity-60 cursor-not-allowed' : ''}`}
                  >
                    {updatingStatus[s.id] ? (
                      '...'
                    ) : (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 00-1.414 0L8 12.586 4.707 9.293a1 1 0 10-1.414 1.414l4 4a1 1 0 001.414 0l8-8a1 1 0 000-1.414z" clipRule="evenodd" />
                        </svg>
                        <span className="hidden sm:inline">Done</span>
                      </>
                    )}
                  </button>

                  <button
                    disabled={s.status === 'rejected' || updatingStatus[s.id]}
                    onClick={() => {
                      if (s.status === 'rejected') return;
                      setConfirmSuggestionId(s.id);
                      setConfirmAction('rejected');
                      setConfirming(true);
                    }}
                    title="Reject suggestion"
                    className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-full shadow-sm transition ${s.status === 'rejected' ? 'bg-red-600 text-white' : 'bg-white text-red-700 border border-red-200 hover:bg-red-50'} ${updatingStatus[s.id] ? 'opacity-60 cursor-not-allowed' : ''}`}
                  >
                    {updatingStatus[s.id] ? (
                      '...'
                    ) : (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M6.707 4.293a1 1 0 00-1.414 1.414L8.586 9l-3.293 3.293a1 1 0 101.414 1.414L10 10.414l3.293 3.293a1 1 0 001.414-1.414L11.414 9l3.293-3.293a1 1 0 00-1.414-1.414L10 7.586 6.707 4.293z" clipRule="evenodd" />
                        </svg>
                        <span className="hidden sm:inline">Reject</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Confirmation Modal (DeleteModal style) */}
                {confirming && confirmSuggestionId === s.id && (
                  <motion.div
                    className="bg-black/50 backdrop-blur-lg overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-[calc(100%)] max-h-full poppins"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex items-center justify-center p-2 min-h-screen w-full">
                      <motion.div
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="bg-white rounded-xl w-[450px] p-6 flex flex-col items-center justify-center gap-2"
                      >
                        <div>
                          <MoreHorizontal className="w-12 h-12 text-[#301820]" />
                        </div>

                        <h2 className="text-[28px] text-[#301820] font-semibold">{confirmAction === 'completed' ? 'Mark as Completed' : 'Reject Suggestion'}</h2>
                        <p className="text-[#808080] text-center text-[16px] font-[400]">
                          This will mark the suggestion as <span className="font-medium">{confirmAction === 'completed' ? 'Completed' : 'Rejected'}</span>.
                        </p>

                        <div className="flex flex-row justify-center items-center gap-3 mt-3 w-full">
                          <button
                            className="font-[400] text-[18px] py-3 border border-[#0000001e] px-4 md:px-6 w-1/2 rounded-lg bg-[#F4F8FB] text-black cursor-pointer"
                            onClick={() => {
                              setConfirming(false);
                              setConfirmSuggestionId(null);
                              setConfirmAction(null);
                            }}
                          >
                            Cancel
                          </button>
                          <button
                            onClick={async () => {
                              const id = confirmSuggestionId;
                              const action = confirmAction;
                              setConfirming(false);
                              setConfirmSuggestionId(null);
                              setConfirmAction(null);
                              setUpdatingStatus(prev => ({ ...prev, [id]: true }));
                              try {
                                await updateUserSuggestionStatus(id, action);
                                setSuggestions(prev => prev.map(item => item.id === id ? { ...item, status: action } : item));
                              } catch (err) {
                                console.error('Failed to update suggestion status', err);
                                setError('Failed to update suggestion status');
                              } finally {
                                setUpdatingStatus(prev => { const copy = { ...prev }; delete copy[id]; return copy; });
                              }
                            }}
                            className="font-[400] rounded-lg text-[18px] py-3 px-4 md:px-6 w-1/2 text-white bg-[#171716] cursor-pointer"
                          >
                            {confirmAction === 'completed' ? 'Confirm Done' : 'Confirm Reject'}
                          </button>
                        </div>
                      </motion.div>
                    </div>
                  </motion.div>
                )}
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
