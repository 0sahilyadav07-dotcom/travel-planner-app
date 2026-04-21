export function getTripImageUrls(destination = "travel") {
  const base = destination.trim().toLowerCase().replace(/\s+/g, "-") || "travel";

  return [
    `https://picsum.photos/seed/${base}-1/900/700`,
    `https://picsum.photos/seed/${base}-2/900/700`,
    `https://picsum.photos/seed/${base}-3/900/700`,
    `https://picsum.photos/seed/${base}-4/900/700`,
  ];
}