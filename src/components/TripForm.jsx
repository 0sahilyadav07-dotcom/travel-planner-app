import { useEffect, useState } from "react";

function TripForm({
  addTrip,
  editingTrip,
  updateTrip,
  cancelEdit,
  showToast,
}) {
  const [formData, setFormData] = useState({
    tripName: "",
    destination: "",
    startDate: "",
    endDate: "",
    budget: "",
    travelers: 1,
  });

  useEffect(() => {
    if (editingTrip) {
      setFormData({
        tripName: editingTrip.tripName,
        destination: editingTrip.destination,
        startDate: editingTrip.startDate,
        endDate: editingTrip.endDate,
        budget: editingTrip.budget,
        travelers: editingTrip.travelers,
      });
    } else {
      setFormData({
        tripName: "",
        destination: "",
        startDate: "",
        endDate: "",
        budget: "",
        travelers: 1,
      });
    }
  }, [editingTrip]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === "budget") {
      if (value === "") {
        setFormData((prev) => ({ ...prev, [name]: "" }));
        return;
      }

      setFormData((prev) => ({
        ...prev,
        [name]: Math.max(0, Number(value)),
      }));
      return;
    }

    if (name === "travelers") {
      if (value === "") {
        setFormData((prev) => ({ ...prev, [name]: "" }));
        return;
      }

      setFormData((prev) => ({
        ...prev,
        [name]: Math.max(1, Number(value)),
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData({
      tripName: "",
      destination: "",
      startDate: "",
      endDate: "",
      budget: "",
      travelers: 1,
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const { tripName, destination, startDate, endDate, budget, travelers } =
      formData;

    if (
      !tripName.trim() ||
      !destination.trim() ||
      !startDate ||
      !endDate ||
      budget === "" ||
      travelers === ""
    ) {
      showToast("Please fill all fields.", "error");
      return;
    }

    if (new Date(endDate) < new Date(startDate)) {
      showToast("End date cannot be before start date.", "error");
      return;
    }

    if (Number(budget) < 0 || Number(travelers) < 1) {
      showToast(
        "Budget cannot be negative and travelers must be at least 1.",
        "error"
      );
      return;
    }

    if (editingTrip) {
      updateTrip({
        ...editingTrip,
        tripName: tripName.trim(),
        destination: destination.trim(),
        startDate,
        endDate,
        budget: Number(budget),
        travelers: Number(travelers),
      });

      resetForm();
      showToast("Trip updated successfully.");
      return;
    }

    const newTrip = {
      id: Date.now(),
      tripName: tripName.trim(),
      destination: destination.trim(),
      startDate,
      endDate,
      budget: Number(budget),
      travelers: Number(travelers),
      activities: [],
      isFavorite: false,
    };

    addTrip(newTrip);
    resetForm();
    showToast("Trip created successfully.");
  };

  return (
    <section className="trip-form-section" id="trip-form">
      <div className="container">
        <div className="section-heading">
          <p className="section-tag">{editingTrip ? "Edit Trip" : "Create Trip"}</p>
          <h2>
            {editingTrip
              ? "Update Your Travel Plan"
              : "Start Planning Your Next Adventure"}
          </h2>
        </div>

        <form className="trip-form premium-trip-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="tripName">Trip Name</label>
            <input
              id="tripName"
              name="tripName"
              type="text"
              placeholder="Enter trip name"
              value={formData.tripName}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="destination">Destination</label>
            <input
              id="destination"
              name="destination"
              type="text"
              placeholder="Enter destination"
              value={formData.destination}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="startDate">Start Date</label>
            <input
              id="startDate"
              name="startDate"
              type="date"
              value={formData.startDate}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="endDate">End Date</label>
            <input
              id="endDate"
              name="endDate"
              type="date"
              value={formData.endDate}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="budget">Budget</label>
            <input
              id="budget"
              name="budget"
              type="number"
              min="0"
              placeholder="Enter budget"
              value={formData.budget}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="travelers">Travelers</label>
            <input
              id="travelers"
              name="travelers"
              type="number"
              min="1"
              placeholder="Number of travelers"
              value={formData.travelers}
              onChange={handleChange}
            />
          </div>

          <div className="trip-form-actions-row">
            <button type="submit" className="submit-btn">
              {editingTrip ? "Update Trip" : "Create Trip"}
            </button>

            {editingTrip && (
              <button
                type="button"
                className="cancel-edit-btn"
                onClick={() => {
                  cancelEdit();
                  resetForm();
                }}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}

export default TripForm;