function PackingChecklist({
  items,
  checklistData,
  onChange,
  onAddItem,
  onTogglePacked,
  onDeleteItem,
}) {
  const packedCount = items.filter((item) => item.packed).length;

  return (
    <div className="packing-card">
      <div className="packing-card-header">
        <div>
          <p className="section-tag">Packing Checklist</p>
          <h3>Trip Packing Manager</h3>
        </div>

        <div className="packing-stats">
          <span>
            {packedCount} / {items.length} Packed
          </span>
        </div>
      </div>

      <form className="packing-form" onSubmit={onAddItem}>
        <div className="form-group">
          <label htmlFor="packingName">Item Name</label>
          <input
            id="packingName"
            name="name"
            type="text"
            placeholder="Ex: Passport"
            value={checklistData.name}
            onChange={onChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="packingCategory">Category</label>
          <select
            id="packingCategory"
            name="category"
            value={checklistData.category}
            onChange={onChange}
          >
            <option value="Clothes">Clothes</option>
            <option value="Electronics">Electronics</option>
            <option value="Documents">Documents</option>
            <option value="Toiletries">Toiletries</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <button type="submit" className="submit-btn packing-add-btn">
          Add Item
        </button>
      </form>

      {items.length === 0 ? (
        <div className="packing-empty-state">
          <h4>No packing items yet</h4>
          <p>Add items to build your trip packing checklist.</p>
        </div>
      ) : (
        <div className="packing-list">
          {items.map((item) => (
            <div
              key={item.id}
              className={`packing-item ${item.packed ? "packed-item" : ""}`}
            >
              <div className="packing-item-left">
                <label className="complete-checkbox">
                  <input
                    type="checkbox"
                    checked={!!item.packed}
                    onChange={() => onTogglePacked(item.id)}
                  />
                  <span>{item.packed ? "Packed" : "Pending"}</span>
                </label>

                <div className="packing-item-content">
                  <h5>{item.name}</h5>
                  <span className="packing-category-badge">{item.category}</span>
                </div>
              </div>

              <button
                type="button"
                className="delete-activity-btn"
                onClick={() => onDeleteItem(item.id)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default PackingChecklist;