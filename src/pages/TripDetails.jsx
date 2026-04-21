import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import TripTimeline from "../components/TripTimeline";
import TripBoard from "../components/TripBoard";
import MapView from "../components/MapView";
import WeatherCard from "../components/WeatherCard";
import PackingChecklist from "../components/PackingChecklist";
import ExpenseBreakdown from "../components/ExpenseBreakdown";
import { getAISuggestions } from "../utils/aiTripSuggestions";
import { exportTripPDF } from "../utils/exportTripPDF";

function TripDetails() {
  const { id } = useParams();

  const [trip, setTrip] = useState(null);
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const [filterType, setFilterType] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [editingActivityId, setEditingActivityId] = useState(null);
  const [draggedActivityId, setDraggedActivityId] = useState(null);
  const [viewMode, setViewMode] = useState("timeline");

  const [activityData, setActivityData] = useState({
    title: "",
    day: "Day 1",
    time: "",
    type: "",
    cost: "",
    priority: "Medium",
    notes: "",
  });

  const [checklistData, setChecklistData] = useState({
    name: "",
    category: "Clothes",
  });

  useEffect(() => {
    const savedTrips = JSON.parse(localStorage.getItem("travelPlannerTrips")) || [];
    const foundTrip = savedTrips.find((item) => String(item.id) === String(id));
    setTrip(foundTrip || null);
  }, [id]);

  useEffect(() => {
    if (!toast.show) return;

    const timer = setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 2200);

    return () => clearTimeout(timer);
  }, [toast.show]);

  const showToast = (message, type = "success") => {
    setToast({
      show: true,
      message,
      type,
    });
  };

  const saveTripToStorage = (updatedTrip) => {
    const savedTrips = JSON.parse(localStorage.getItem("travelPlannerTrips")) || [];
    const updatedTrips = savedTrips.map((item) =>
      String(item.id) === String(updatedTrip.id) ? updatedTrip : item
    );

    localStorage.setItem("travelPlannerTrips", JSON.stringify(updatedTrips));
    setTrip(updatedTrip);
  };

  const safeActivities = trip?.activities || [];
  const safeBudget = Number(trip?.budget || 0);

  const tripDays = useMemo(() => {
    if (!trip) return 1;

    const start = new Date(trip.startDate);
    const end = new Date(trip.endDate);
    const diffDays = Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;

    return diffDays > 0 ? diffDays : 1;
  }, [trip]);

  const dayOptions = useMemo(
    () => Array.from({ length: tripDays }, (_, index) => `Day ${index + 1}`),
    [tripDays]
  );

  const uniqueTypes = useMemo(() => {
    const types = safeActivities.map((activity) => activity.type?.trim()).filter(Boolean);
    return ["All", ...new Set(types)];
  }, [safeActivities]);

  const aiSuggestions = useMemo(() => getAISuggestions(trip), [trip]);

  const totalPlannedCost = useMemo(() => {
    return safeActivities.reduce((sum, activity) => sum + Number(activity.cost || 0), 0);
  }, [safeActivities]);

  const remainingBudget = safeBudget - totalPlannedCost;
  const totalActivities = safeActivities.length;
  const completedActivities = safeActivities.filter((activity) => activity.completed).length;

  const budgetUsedPercent =
    safeBudget > 0 ? Math.min((totalPlannedCost / safeBudget) * 100, 100) : 0;

  const visibleActivities = useMemo(() => {
    return safeActivities.filter((activity) => {
      const matchesType = filterType === "All" || activity.type === filterType;
      const matchesSearch =
        activity.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        activity.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (activity.notes || "").toLowerCase().includes(searchQuery.toLowerCase());

      return matchesType && matchesSearch;
    });
  }, [safeActivities, filterType, searchQuery]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === "cost") {
      if (value === "") {
        setActivityData((prev) => ({
          ...prev,
          cost: "",
        }));
        return;
      }

      setActivityData((prev) => ({
        ...prev,
        cost: Math.max(0, Number(value)),
      }));
      return;
    }

    setActivityData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetActivityForm = () => {
    setActivityData({
      title: "",
      day: "Day 1",
      time: "",
      type: "",
      cost: "",
      priority: "Medium",
      notes: "",
    });
    setEditingActivityId(null);
  };

  const handleAddOrUpdateActivity = (event) => {
    event.preventDefault();
    if (!trip) return;

    const { title, day, time, type, cost, priority, notes } = activityData;

    if (!title.trim() || !day || !time || !type.trim() || cost === "") {
      showToast("Please fill all required activity fields.", "error");
      return;
    }

    if (editingActivityId) {
      const updatedTrip = {
        ...trip,
        activities: safeActivities.map((activity) =>
          activity.id === editingActivityId
            ? {
                ...activity,
                title: title.trim(),
                day,
                time,
                type: type.trim(),
                cost: Number(cost),
                priority,
                notes: notes.trim(),
              }
            : activity
        ),
      };

      saveTripToStorage(updatedTrip);
      resetActivityForm();
      showToast("Activity updated successfully.");
      return;
    }

    const newActivity = {
      id: Date.now(),
      title: title.trim(),
      day,
      time,
      type: type.trim(),
      cost: Number(cost),
      priority,
      notes: notes.trim(),
      completed: false,
    };

    const updatedTrip = {
      ...trip,
      activities: [...safeActivities, newActivity],
    };

    saveTripToStorage(updatedTrip);
    resetActivityForm();
    showToast("Activity added successfully.");
  };

  const handleDeleteActivity = (activityId) => {
    if (!trip) return;

    const updatedTrip = {
      ...trip,
      activities: safeActivities.filter((activity) => activity.id !== activityId),
    };

    saveTripToStorage(updatedTrip);

    if (editingActivityId === activityId) {
      resetActivityForm();
    }

    showToast("Activity deleted.");
  };

  const handleEditActivity = (activity) => {
    setEditingActivityId(activity.id);
    setActivityData({
      title: activity.title,
      day: activity.day,
      time: activity.time,
      type: activity.type,
      cost: activity.cost,
      priority: activity.priority || "Medium",
      notes: activity.notes || "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleQuickAddSuggestion = (suggestion) => {
    if (!trip) return;

    const alreadyExists = safeActivities.some(
      (activity) =>
        activity.title.toLowerCase() === suggestion.title.toLowerCase() &&
        activity.day === suggestion.day
    );

    if (alreadyExists) {
      showToast("This suggestion is already added.", "error");
      return;
    }

    const updatedTrip = {
      ...trip,
      activities: [
        ...safeActivities,
        {
          id: Date.now(),
          title: suggestion.title,
          day: suggestion.day,
          time: suggestion.time,
          type: suggestion.type,
          cost: suggestion.cost,
          priority: "Medium",
          notes: suggestion.reason || "",
          completed: false,
        },
      ],
    };

    saveTripToStorage(updatedTrip);
    showToast("AI suggestion added to itinerary.");
  };

  const handleDragStart = (activityId) => {
    setDraggedActivityId(activityId);
  };

  const handleDropActivity = (targetDay) => {
    if (!trip || !draggedActivityId) return;

    const updatedTrip = {
      ...trip,
      activities: safeActivities.map((activity) =>
        activity.id === draggedActivityId
          ? { ...activity, day: targetDay }
          : activity
      ),
    };

    saveTripToStorage(updatedTrip);
    setDraggedActivityId(null);
    showToast(`Activity moved to ${targetDay}.`);
  };

  const handleToggleComplete = (activityId) => {
    if (!trip) return;

    const updatedTrip = {
      ...trip,
      activities: safeActivities.map((activity) =>
        activity.id === activityId
          ? { ...activity, completed: !activity.completed }
          : activity
      ),
    };

    saveTripToStorage(updatedTrip);
  };

  const handleChecklistChange = (event) => {
    const { name, value } = event.target;

    setChecklistData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddChecklistItem = (event) => {
    event.preventDefault();
    if (!trip) return;

    if (!checklistData.name.trim()) {
      showToast("Enter a packing item name.", "error");
      return;
    }

    const newItem = {
      id: Date.now(),
      name: checklistData.name.trim(),
      category: checklistData.category,
      packed: false,
    };

    const updatedTrip = {
      ...trip,
      packingList: [...(trip.packingList || []), newItem],
    };

    saveTripToStorage(updatedTrip);
    setChecklistData({
      name: "",
      category: "Clothes",
    });
    showToast("Packing item added.");
  };

  const handleTogglePacked = (itemId) => {
    if (!trip) return;

    const updatedTrip = {
      ...trip,
      packingList: (trip.packingList || []).map((item) =>
        item.id === itemId ? { ...item, packed: !item.packed } : item
      ),
    };

    saveTripToStorage(updatedTrip);
  };

  const handleDeleteChecklistItem = (itemId) => {
    if (!trip) return;

    const updatedTrip = {
      ...trip,
      packingList: (trip.packingList || []).filter((item) => item.id !== itemId),
    };

    saveTripToStorage(updatedTrip);
    showToast("Packing item deleted.");
  };

  if (!trip) {
    return (
      <section className="trip-details-page">
        <div className="container">
          <div className="trip-not-found">
            <h2>Trip not found</h2>
            <p>The trip you are looking for does not exist.</p>
            <Link to="/" className="back-home-btn">
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="trip-details-page">
      <div className="container">
        {toast.show && (
          <div className={`toast-message ${toast.type === "error" ? "toast-error" : ""}`}>
            {toast.message}
          </div>
        )}

        <div className="trip-details-wrapper">
          <div className="trip-dashboard-strip">
            <div className="trip-dashboard-chip">
              <span>Destination</span>
              <strong>{trip.destination}</strong>
            </div>
            <div className="trip-dashboard-chip">
              <span>Duration</span>
              <strong>{tripDays} Days</strong>
            </div>
            <div className="trip-dashboard-chip">
              <span>Activities</span>
              <strong>{totalActivities}</strong>
            </div>
            <div className="trip-dashboard-chip">
              <span>Completed</span>
              <strong>{completedActivities}</strong>
            </div>
          </div>

          <div className="trip-details-top">
            <div>
              <p className="section-tag">Trip Details</p>
              <h1>{trip.tripName}</h1>
              <p className="trip-details-destination">{trip.destination}</p>
            </div>

            <div className="trip-top-actions">
              <button
                type="button"
                className="export-pdf-btn"
                onClick={() => exportTripPDF(trip)}
              >
                Export PDF
              </button>

              <Link to="/" className="back-home-btn">
                Back to Home
              </Link>
            </div>
          </div>

          <div className="trip-summary-grid">
            <div className="trip-summary-card">
              <span>Start Date</span>
              <strong>{trip.startDate}</strong>
            </div>
            <div className="trip-summary-card">
              <span>End Date</span>
              <strong>{trip.endDate}</strong>
            </div>
            <div className="trip-summary-card">
              <span>Budget</span>
              <strong>₹{trip.budget}</strong>
            </div>
            <div className="trip-summary-card">
              <span>Travelers</span>
              <strong>{trip.travelers}</strong>
            </div>
            <div className="trip-summary-card">
              <span>Planned Cost</span>
              <strong>₹{totalPlannedCost}</strong>
            </div>
            <div className="trip-summary-card">
              <span>Budget Usage</span>
              <strong>{budgetUsedPercent.toFixed(0)}%</strong>
            </div>
          </div>

          <MapView destination={trip.destination} tripName={trip.tripName} />
          <WeatherCard destination={trip.destination} />

          <div className="budget-progress-card">
            <div className="budget-progress-top">
              <h3>Budget Usage</h3>
              <span>{budgetUsedPercent.toFixed(0)}%</span>
            </div>

            <div className="budget-progress-bar">
              <div
                className={`budget-progress-fill ${remainingBudget < 0 ? "budget-progress-over" : ""}`}
                style={{ width: `${budgetUsedPercent}%` }}
              />
            </div>

            <p className="budget-progress-text">
              ₹{totalPlannedCost} used out of ₹{trip.budget}
            </p>
          </div>

          <ExpenseBreakdown activities={safeActivities} />

          <PackingChecklist
            items={trip.packingList || []}
            checklistData={checklistData}
            onChange={handleChecklistChange}
            onAddItem={handleAddChecklistItem}
            onTogglePacked={handleTogglePacked}
            onDeleteItem={handleDeleteChecklistItem}
          />

          <div className="trip-ai-section">
            <div className="trip-ai-header">
              <div>
                <p className="section-tag">AI Suggestions</p>
                <h3>Smart Ideas For This Trip</h3>
              </div>
            </div>

            <div className="trip-ai-grid">
              {aiSuggestions.map((suggestion) => (
                <div className="trip-ai-card" key={suggestion.id}>
                  <div className="trip-ai-card-top">
                    <h4>{suggestion.title}</h4>
                    <span className="timeline-type-badge">{suggestion.type}</span>
                  </div>

                  <p className="trip-ai-reason">{suggestion.reason}</p>

                  <div className="trip-ai-meta">
                    <span>{suggestion.day}</span>
                    <span>{suggestion.time}</span>
                    <span>₹{suggestion.cost}</span>
                  </div>

                  <button
                    type="button"
                    className="ai-add-btn"
                    onClick={() => handleQuickAddSuggestion(suggestion)}
                  >
                    Add to Itinerary
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="itinerary-layout">
            <div className="activity-form-card">
              <h3>{editingActivityId ? "Edit Activity" : "Add Activity"}</h3>

              <form className="activity-form" onSubmit={handleAddOrUpdateActivity}>
                <div className="form-group">
                  <label htmlFor="title">Activity Title</label>
                  <input
                    id="title"
                    name="title"
                    type="text"
                    placeholder="Ex: Beach Visit"
                    value={activityData.title}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="day">Select Day</label>
                  <select
                    id="day"
                    name="day"
                    value={activityData.day}
                    onChange={handleChange}
                  >
                    {dayOptions.map((dayItem) => (
                      <option key={dayItem} value={dayItem}>
                        {dayItem}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="time">Time</label>
                  <input
                    id="time"
                    name="time"
                    type="time"
                    value={activityData.time}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="type">Type</label>
                  <input
                    id="type"
                    name="type"
                    type="text"
                    placeholder="Ex: Sightseeing / Food / Hotel"
                    value={activityData.type}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="cost">Cost</label>
                  <input
                    id="cost"
                    name="cost"
                    type="number"
                    min="0"
                    placeholder="Ex: 1200"
                    value={activityData.cost}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="priority">Priority</label>
                  <select
                    id="priority"
                    name="priority"
                    value={activityData.priority}
                    onChange={handleChange}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="notes">Notes</label>
                  <textarea
                    id="notes"
                    name="notes"
                    placeholder="Add notes for this activity"
                    value={activityData.notes}
                    onChange={handleChange}
                    rows="4"
                  />
                </div>

                <div className="activity-form-actions">
                  <button type="submit" className="submit-btn add-activity-btn">
                    {editingActivityId ? "Update Activity" : "Add Activity"}
                  </button>

                  {editingActivityId && (
                    <button
                      type="button"
                      className="cancel-edit-btn"
                      onClick={resetActivityForm}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="itinerary-card">
              <div className="itinerary-header">
                <h3>Trip Planner</h3>

                <div className="itinerary-controls">
                  <div className="filter-box">
                    <label htmlFor="filterType">Filter</label>
                    <select
                      id="filterType"
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                    >
                      {uniqueTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="filter-box">
                    <label htmlFor="sortOrder">Sort Time</label>
                    <select
                      id="sortOrder"
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value)}
                    >
                      <option value="asc">Earliest First</option>
                      <option value="desc">Latest First</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="search-box">
                <label htmlFor="searchActivity">Search Activity</label>
                <input
                  id="searchActivity"
                  type="text"
                  placeholder="Search by title, type, or notes"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="view-toggle-bar">
                <button
                  type="button"
                  className={`view-toggle-btn ${viewMode === "timeline" ? "active-view-toggle" : ""}`}
                  onClick={() => setViewMode("timeline")}
                >
                  Timeline View
                </button>
                <button
                  type="button"
                  className={`view-toggle-btn ${viewMode === "board" ? "active-view-toggle" : ""}`}
                  onClick={() => setViewMode("board")}
                >
                  Board View
                </button>
              </div>

              {viewMode === "timeline" ? (
                <TripTimeline
                  dayOptions={dayOptions}
                  activities={visibleActivities}
                  filterType="All"
                  searchQuery=""
                  sortOrder={sortOrder}
                  onEdit={handleEditActivity}
                  onDelete={handleDeleteActivity}
                  onToggleComplete={handleToggleComplete}
                />
              ) : (
                <TripBoard
                  dayOptions={dayOptions}
                  activities={visibleActivities}
                  onEdit={handleEditActivity}
                  onDelete={handleDeleteActivity}
                  onDragStart={handleDragStart}
                  onDropActivity={handleDropActivity}
                  draggedActivityId={draggedActivityId}
                  onToggleComplete={handleToggleComplete}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TripDetails;