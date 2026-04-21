import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import TripForm from "../components/TripForm";
import TripCard from "../components/TripCard";

function Home() {
  const [trips, setTrips] = useState(() => {
    const saved = localStorage.getItem("travelPlannerTrips");
    return saved ? JSON.parse(saved) : [];
  });

  const [editingTripId, setEditingTripId] = useState(null);
  const [toast, setToast] = useState({ show: false, message: "" });

  useEffect(() => {
    localStorage.setItem("travelPlannerTrips", JSON.stringify(trips));
  }, [trips]);

  const showToast = (msg) => {
    setToast({ show: true, message: msg });
    setTimeout(() => setToast({ show: false, message: "" }), 2000);
  };

  const getTripStatus = (trip) => {
    const today = new Date();
    const start = new Date(trip.startDate);
    const end = new Date(trip.endDate);

    if (today < start) return "Upcoming";
    if (today > end) return "Completed";
    return "Ongoing";
  };

  const addTrip = (trip) => {
    setTrips((prev) => [trip, ...prev]);
    showToast("Trip added");
  };

  const updateTrip = (updated) => {
    setTrips((prev) =>
      prev.map((t) => (t.id === updated.id ? updated : t))
    );
    setEditingTripId(null);
    showToast("Trip updated");
  };

  const deleteTrip = (id) => {
    setTrips((prev) => prev.filter((t) => t.id !== id));
    showToast("Trip deleted");
  };

  const toggleFavorite = (id) => {
    setTrips((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, isFavorite: !t.isFavorite } : t
      )
    );
  };

  const editingTrip = trips.find((t) => t.id === editingTripId);

  const favoriteTrips = useMemo(
    () => trips.filter((t) => t.isFavorite),
    [trips]
  );

  return (
    <>
      <Navbar />
      <Hero />

      {toast.show && <div className="toast-message">{toast.message}</div>}

      <TripForm
        addTrip={addTrip}
        editingTrip={editingTrip}
        updateTrip={updateTrip}
        cancelEdit={() => setEditingTripId(null)}
        showToast={showToast}
      />

      {favoriteTrips.length > 0 && (
        <section className="featured-trips-section">
          <div className="container">
            <h2>Featured Trips</h2>

            <div className="trip-cards-grid">
              {favoriteTrips.map((trip) => (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  deleteTrip={() => deleteTrip(trip.id)}
                  editTrip={() => setEditingTripId(trip.id)}
                  tripStatus={getTripStatus(trip)}
                  toggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="trips-section">
        <div className="container">
          <h2>All Trips</h2>

          <div className="trip-cards-grid">
            {trips.map((trip) => (
              <TripCard
                key={trip.id}
                trip={trip}
                deleteTrip={() => deleteTrip(trip.id)}
                editTrip={() => setEditingTripId(trip.id)}
                tripStatus={getTripStatus(trip)}
                toggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export default Home;