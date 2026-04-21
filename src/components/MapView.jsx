import { useEffect, useState } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";

function ChangeMapView({ center, zoom }) {
  const map = useMap();

  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);

  return null;
}

function MapView({ destination, tripName }) {
  const [mapState, setMapState] = useState({
    loading: true,
    error: "",
    center: [20.5937, 78.9629],
    displayName: "",
  });

  useEffect(() => {
    let ignore = false;

    const fetchCoordinates = async () => {
      try {
        setMapState((prev) => ({
          ...prev,
          loading: true,
          error: "",
        }));

        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
            destination
          )}&limit=1`
        );

        if (!response.ok) {
          throw new Error("Unable to fetch map location.");
        }

        const data = await response.json();

        if (!data.length) {
          throw new Error("No location found for this destination.");
        }

        const place = data[0];
        const lat = Number(place.lat);
        const lon = Number(place.lon);

        if (!ignore) {
          setMapState({
            loading: false,
            error: "",
            center: [lat, lon],
            displayName: place.display_name || destination,
          });
        }
      } catch (error) {
        if (!ignore) {
          setMapState({
            loading: false,
            error: error.message || "Failed to load map.",
            center: [20.5937, 78.9629],
            displayName: destination,
          });
        }
      }
    };

    if (destination?.trim()) {
      fetchCoordinates();
    }

    return () => {
      ignore = true;
    };
  }, [destination]);

  return (
    <div className="map-card">
      <div className="map-card-header">
        <div>
          <p className="section-tag">Trip Map</p>
          <h3>{tripName} Location View</h3>
        </div>
      </div>

      {mapState.loading ? (
        <div className="map-status-box">
          <p>Loading map for {destination}...</p>
        </div>
      ) : mapState.error ? (
        <div className="map-status-box map-error-box">
          <p>{mapState.error}</p>
        </div>
      ) : (
        <>
          <div className="map-meta">
            <span>Destination</span>
            <strong>{mapState.displayName}</strong>
          </div>

          <MapContainer
            center={mapState.center}
            zoom={12}
            scrollWheelZoom={true}
            className="trip-map"
          >
            <ChangeMapView center={mapState.center} zoom={12} />

            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <CircleMarker center={mapState.center} radius={12} pathOptions={{ weight: 2 }}>
              <Popup>
                <strong>{tripName}</strong>
                <br />
                {mapState.displayName}
              </Popup>
            </CircleMarker>
          </MapContainer>
        </>
      )}
    </div>
  );
}

export default MapView;