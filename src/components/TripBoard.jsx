function TripBoard({
  dayOptions,
  activities,
  onEdit,
  onDelete,
  onDragStart,
  onDropActivity,
  draggedActivityId,
  onToggleComplete,
}) {
  return (
    <div className="trip-board">
      {dayOptions.map((dayItem) => {
        const dayActivities = activities
          .filter((activity) => activity.day === dayItem)
          .sort((a, b) => a.time.localeCompare(b.time));

        return (
          <div
            key={dayItem}
            className="trip-board-column"
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => onDropActivity(dayItem)}
          >
            <div className="trip-board-header">
              <h4>{dayItem}</h4>
              <span>{dayActivities.length} item{dayActivities.length !== 1 ? "s" : ""}</span>
            </div>

            <div className="trip-board-list">
              {dayActivities.length === 0 ? (
                <div className="trip-board-empty">
                  <p>Drop activities here</p>
                </div>
              ) : (
                dayActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className={`trip-board-card ${
                      draggedActivityId === activity.id ? "dragging-card" : ""
                    } ${activity.completed ? "completed-activity-card" : ""}`}
                    draggable
                    onDragStart={() => onDragStart(activity.id)}
                  >
                    <div className="trip-board-card-top">
                      <span className="trip-board-time">{activity.time}</span>

                      <div className="timeline-badges-row">
                        <span className="timeline-type-badge">{activity.type}</span>
                        <span
                          className={`priority-badge priority-${(activity.priority || "Medium").toLowerCase()}`}
                        >
                          {activity.priority || "Medium"}
                        </span>
                      </div>
                    </div>

                    <h5>{activity.title}</h5>
                    <p className="trip-board-cost">₹{activity.cost}</p>

                    {activity.notes && (
                      <p className="activity-notes-text">{activity.notes}</p>
                    )}

                    <div className="trip-board-actions">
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
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default TripBoard;