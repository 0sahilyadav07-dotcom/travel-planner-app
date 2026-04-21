import { Link } from "react-router-dom";
import { getTripImageUrls } from "../utils/tripVisuals";

function TripCard({
  trip,
  deleteTrip,
  editTrip,
  tripStatus,
  toggleFavorite,
}) {
  const [coverImage] = getTripImageUrls(trip.destination);

  return (
    <article
      className={`trip-card premium-trip-card ${
        trip.isFavorite ? "favorite-trip-card" : ""
      }`}
    >
      <div className="trip-card-cover">
        <img src={coverImage} alt={trip.destination} />

        <div className="trip-card-cover-overlay">
          <p className="trip-badge">{trip.destination}</p>

          <div className="trip-card-top-right">
            {trip.isFavorite && <span className="favorite-badge">★ Favorite</span>}

            <span
              className={`trip-status-badge card-status-badge ${
                tripStatus === "Upcoming"
                  ? "status-upcoming"
                  : tripStatus === "Ongoing"
                  ? "status-ongoing"
                  : "status-completed"
              }`}
            >
              {tripStatus}
            </span>
          </div>
        </div>
      </div>

      <div className="trip-card-top">
        <h3>{trip.tripName}</h3>
      </div>

      <div className="trip-card-details">
        <div className="trip-info-box">
          <span>Start Date</span>
          <strong>{trip.startDate}</strong>
        </div>

        <div className="trip-info-box">
          <span>End Date</span>
          <strong>{trip.endDate}</strong>
        </div>

        <div className="trip-info-box">
          <span>Budget</span>
          <strong>₹{trip.budget}</strong>
        </div>

        <div className="trip-info-box">
          <span>Travelers</span>
          <strong>{trip.travelers}</strong>
        </div>
      </div>

      <div className="trip-card-actions trip-card-actions-three">
        <button type="button" className="favorite-trip-btn" onClick={() => toggleFavorite(trip.id)}>
          {trip.isFavorite ? "Unfavorite" : "Favorite"}
        </button>

        <button type="button" className="edit-trip-btn" onClick={() => editTrip(trip)}>
          Edit
        </button>

        <button type="button" className="delete-trip-btn" onClick={deleteTrip}>
          Delete
        </button>
      </div>

      <Link to={`/trip/${trip.id}`} className="view-details-btn">
        View Details
      </Link>
    </article>
  );
}

export default TripCard;