function ExpenseBreakdown({ activities }) {
  const totals = activities.reduce((acc, activity) => {
    const type = activity.type || "Other";
    const cost = Number(activity.cost || 0);

    acc[type] = (acc[type] || 0) + cost;
    return acc;
  }, {});

  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const maxValue = entries.length ? entries[0][1] : 0;

  if (!entries.length) {
    return (
      <div className="expense-empty-state">
        <h4>No expense data yet</h4>
        <p>Add activities with costs to see your spending breakdown.</p>
      </div>
    );
  }

  return (
    <div className="expense-breakdown-card">
      <div className="expense-breakdown-header">
        <div>
          <p className="section-tag">Expense Breakdown</p>
          <h3>Category Spending</h3>
        </div>
      </div>

      <div className="expense-chart-list">
        {entries.map(([category, amount]) => {
          const widthPercent = maxValue > 0 ? (amount / maxValue) * 100 : 0;

          return (
            <div className="expense-chart-item" key={category}>
              <div className="expense-chart-top">
                <span>{category}</span>
                <strong>₹{amount}</strong>
              </div>

              <div className="expense-bar-track">
                <div
                  className="expense-bar-fill"
                  style={{ width: `${widthPercent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ExpenseBreakdown;