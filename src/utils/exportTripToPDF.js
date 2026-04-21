import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function exportTripToPDF(trip) {
  const doc = new jsPDF();

  const activities = trip.activities || [];

  const tripDays = (() => {
    const start = new Date(trip.startDate);
    const end = new Date(trip.endDate);
    const diffTime = end - start;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays > 0 ? diffDays : 1;
  })();

  const totalPlannedCost = activities.reduce(
    (sum, activity) => sum + Number(activity.cost || 0),
    0
  );

  const remainingBudget = Number(trip.budget) - totalPlannedCost;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("Travel Planner Trip Report", 14, 20);

  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text(`Trip Name: ${trip.tripName}`, 14, 32);
  doc.text(`Destination: ${trip.destination}`, 14, 40);
  doc.text(`Start Date: ${formatDate(trip.startDate)}`, 14, 48);
  doc.text(`End Date: ${formatDate(trip.endDate)}`, 14, 56);
  doc.text(`Travelers: ${trip.travelers}`, 14, 64);
  doc.text(`Trip Duration: ${tripDays} day(s)`, 14, 72);
  doc.text(`Total Budget: ${formatCurrency(trip.budget)}`, 14, 80);
  doc.text(`Planned Activity Cost: ${formatCurrency(totalPlannedCost)}`, 14, 88);
  doc.text(`Remaining Budget: ${formatCurrency(remainingBudget)}`, 14, 96);

  doc.setFont("helvetica", "bold");
  doc.text("Trip Overview", 14, 110);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);

  const overviewText = `This trip to ${trip.destination} is planned from ${formatDate(
    trip.startDate
  )} to ${formatDate(
    trip.endDate
  )}. The total trip budget is ${formatCurrency(
    trip.budget
  )} for ${trip.travelers} traveler${trip.travelers > 1 ? "s" : ""}.`;

  const splitOverview = doc.splitTextToSize(overviewText, 180);
  doc.text(splitOverview, 14, 118);

  autoTable(doc, {
    startY: 136,
    head: [["Day", "Time", "Activity", "Type", "Cost"]],
    body:
      activities.length > 0
        ? activities.map((activity) => [
            activity.day,
            activity.time,
            activity.title,
            activity.type,
            formatCurrency(activity.cost),
          ])
        : [["-", "-", "No activities added", "-", "-"]],
    styles: {
      fontSize: 10,
      cellPadding: 4,
      valign: "middle",
    },
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: 255,
    },
    alternateRowStyles: {
      fillColor: [248, 251, 255],
    },
    margin: { left: 14, right: 14 },
  });

  const finalY = doc.lastAutoTable?.finalY || 150;

  doc.setFont("helvetica", "italic");
  doc.setFontSize(10);
  doc.text(
    "Generated from Travel Planner App",
    14,
    Math.min(finalY + 16, 285)
  );

  doc.save(`${trip.tripName.replace(/\s+/g, "-").toLowerCase()}-trip-report.pdf`);
}
