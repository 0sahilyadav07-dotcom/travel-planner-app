import jsPDF from "jspdf";

export function exportTripPDF(trip) {
  const doc = new jsPDF();
  const activities = trip.activities || [];

  let y = 20;

  const addLine = (text, spacing = 8) => {
    doc.text(text, 14, y);
    y += spacing;
  };

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  addLine("Travel Planner - Trip Summary", 12);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);

  addLine(`Trip Name: ${trip.tripName}`);
  addLine(`Destination: ${trip.destination}`);
  addLine(`Start Date: ${trip.startDate}`);
  addLine(`End Date: ${trip.endDate}`);
  addLine(`Budget: ₹${trip.budget}`);
  addLine(`Travelers: ${trip.travelers}`, 12);

  const totalCost = activities.reduce(
    (sum, activity) => sum + Number(activity.cost || 0),
    0
  );
  const completedCount = activities.filter((activity) => activity.completed).length;

  addLine(`Total Activities: ${activities.length}`);
  addLine(`Completed Activities: ${completedCount}`);
  addLine(`Planned Cost: ₹${totalCost}`, 12);

  doc.setFont("helvetica", "bold");
  addLine("Activity Details", 10);

  doc.setFont("helvetica", "normal");

  if (activities.length === 0) {
    addLine("No activities added.");
  } else {
    activities.forEach((activity, index) => {
      if (y > 260) {
        doc.addPage();
        y = 20;
      }

      doc.setFont("helvetica", "bold");
      addLine(`${index + 1}. ${activity.title}`, 7);

      doc.setFont("helvetica", "normal");
      addLine(`Day: ${activity.day}`);
      addLine(`Time: ${activity.time}`);
      addLine(`Type: ${activity.type}`);
      addLine(`Cost: ₹${activity.cost}`);
      addLine(`Priority: ${activity.priority || "Medium"}`);
      addLine(`Completed: ${activity.completed ? "Yes" : "No"}`);

      const notes = activity.notes?.trim() ? activity.notes : "No notes";
      const splitNotes = doc.splitTextToSize(`Notes: ${notes}`, 180);
      doc.text(splitNotes, 14, y);
      y += splitNotes.length * 6 + 4;
    });
  }

  doc.save(`${trip.tripName.replace(/\s+/g, "-").toLowerCase()}-plan.pdf`);
}