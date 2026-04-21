export function getAISuggestions(trip) {
  if (!trip) return [];

  const destination = (trip.destination || "").toLowerCase();
  const budget = Number(trip.budget || 0);
  const travelers = Number(trip.travelers || 1);

  const start = new Date(trip.startDate);
  const end = new Date(trip.endDate);
  const diffDays =
    Math.max(
      1,
      Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1
    ) || 1;

  const suggestions = [];

  suggestions.push({
    id: "hotel-checkin",
    title: "Hotel Check-in",
    type: "Hotel",
    time: "12:00",
    day: "Day 1",
    cost: budget > 20000 ? 3000 : 1500,
    reason: "A smooth start for your trip.",
  });

  suggestions.push({
    id: "local-food",
    title: "Local Food Experience",
    type: "Food",
    time: "19:30",
    day: diffDays > 1 ? "Day 2" : "Day 1",
    cost: travelers > 2 ? 1800 : 900,
    reason: "Try popular food spots in the destination.",
  });

  if (
    destination.includes("goa") ||
    destination.includes("beach") ||
    destination.includes("pondicherry")
  ) {
    suggestions.push({
      id: "sunset-beach",
      title: "Sunset Beach Visit",
      type: "Sightseeing",
      time: "17:30",
      day: "Day 1",
      cost: 0,
      reason: "Best time for beach views and photos.",
    });
  }

  if (
    destination.includes("manali") ||
    destination.includes("shimla") ||
    destination.includes("mountain") ||
    destination.includes("kasol")
  ) {
    suggestions.push({
      id: "mountain-viewpoint",
      title: "Mountain Viewpoint Stop",
      type: "Sightseeing",
      time: "08:30",
      day: "Day 2",
      cost: 300,
      reason: "Perfect for scenic morning views.",
    });
  }

  if (
    destination.includes("delhi") ||
    destination.includes("mumbai") ||
    destination.includes("bangalore") ||
    destination.includes("kolkata") ||
    destination.includes("city")
  ) {
    suggestions.push({
      id: "city-market",
      title: "City Market Walk",
      type: "Exploration",
      time: "16:00",
      day: diffDays > 1 ? "Day 2" : "Day 1",
      cost: 500,
      reason: "Explore local shopping and city culture.",
    });
  }

  if (budget >= 50000) {
    suggestions.push({
      id: "premium-dinner",
      title: "Premium Dinner Reservation",
      type: "Food",
      time: "20:30",
      day: diffDays > 2 ? "Day 3" : "Day 2",
      cost: 4000,
      reason: "Your budget allows one premium experience.",
    });
  } else {
    suggestions.push({
      id: "budget-cafe",
      title: "Budget Cafe Stop",
      type: "Food",
      time: "18:00",
      day: diffDays > 1 ? "Day 2" : "Day 1",
      cost: 600,
      reason: "A lighter option that fits your budget.",
    });
  }

  if (diffDays >= 4) {
    suggestions.push({
      id: "rest-slot",
      title: "Free Exploration / Rest Slot",
      type: "Flexible",
      time: "15:00",
      day: "Day 3",
      cost: 0,
      reason: "Keeps the trip from feeling too packed.",
    });
  }

  return suggestions;
}