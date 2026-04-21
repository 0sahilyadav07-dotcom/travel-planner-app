function TripTimeline({
  dayOptions,
  activities,
  filterType,
  searchQuery,
  sortOrder,
  onEdit,
  onDelete,
  onToggleComplete,
}) {
  const hasVisibleActivities = dayOptions.some((dayItem) => {
    return activities.some((activity) => {
      const matchesDay = activity.day === dayItem;
      const matchesType = filterType === "All" || activity.type === filterType;
      const matchesSearch =
        activity.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        activity.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (activity.notes || "").toLowerCase().includes(searchQuery.toLowerCase());

      return matchesDay && matchesType && matchesSearch;
    });
  });

  if (!activities.length) {
    return (
      <div className="timeline-empty-state">
        <h4>No activities yet</h4>
        <p>Add activities or use AI suggestions.</p>
      </div>
    );
  }

  if (!hasVisibleActivities) {
    return (
      <div className="timeline-empty-state">
        <h4>No matching activities</h4>
        <p>Try changing filters.</p>
      </div>
    );
  }

  return (
    <div className="timeline-wrapper">
      {dayOptions.map((dayItem) => {
        const filteredActivities = activities
          .filter((activity) => {
            const matchesDay = activity.day === dayItem;
            const matchesType =
              filterType === "All" || activity.type === filterType;
            const matchesSearch =
              activity.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
              activity.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
              (activity.notes || "").toLowerCase().includes(searchQuery.toLowerCase());

            return matchesDay && matchesType && matchesSearch;
          })
          .sort((a, b) => {
            if (sortOrder === "asc") return a.time.localeCompare(b.time);
            return b.time.localeCompare(a.time);
          });

        if (!filteredActivities.length) return null;

        return (
          <div className="timeline-day-block" key={dayItem}>
            <div className="timeline-day-header">
              <div className="timeline-day-dot" />
              <h4>{dayItem}</h4>
            </div>

            <div className="timeline-items">
              {filteredActivities.map((activity) => (
                <div
                  className={`timeline-item-card ${activity.completed ? "completed-activity-card" : ""}`}
                  key={activity.id}
                >
                  <div className="timeline-time-column">
                    <span>{activity.time}</span>
                  </div>

                  <div className="timeline-content-column">
                    <div className="timeline-item-top">
                      <h5>{activity.title}</h5>

                      <div className="timeline-badges-row">
                        <span className="timeline-type-badge">{activity.type}</span>
                        <span
                          className={`priority-badge priority-${(activity.priority || "Medium").toLowerCase()}`}
                        >
                          {activity.priority || "Medium"}
                        </span>
                      </div>
                    </div>

                    <p className="timeline-cost">Cost: ₹{activity.cost}</p>

                    {activity.notes && (
                      <p className="activity-notes-text">{activity.notes}</p>
                    )}

                    <div className="timeline-actions">
                      <label className="complete-checkbox">
                        <input
                          type="checkbox"
                          checked={!!activity.completed}
                          onChange={() => onToggleComplete(activity.id)}
                        />
                        <span>{activity.completed ? "Completed" : "Mark Done"}</span>
                      </label>

                      <button
                        type="button"
                        className="edit-activity-btn"
                        onClick={() => onEdit(activity)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="delete-activity-btn"
                        onClick={() => onDelete(activity.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default TripTimeline;