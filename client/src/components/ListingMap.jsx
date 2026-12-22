import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

export default function ListingMap({ coordinates, locationText }) {
  const mapRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current) return;

    let lat = 23.588;
    let lng = 72.3693;

    if (
      Array.isArray(coordinates) &&
      coordinates.length === 2 &&
      !Number.isNaN(Number(coordinates[0])) &&
      !Number.isNaN(Number(coordinates[1])) &&
      (coordinates[0] !== 0 || coordinates[1] !== 0)
    ) {
      lng = Number(coordinates[0]);
      lat = Number(coordinates[1]);
    }

    const map = L.map(mapRef.current).setView([lat, lng], 10);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    const marker = L.marker([lat, lng]).addTo(map);
    const popupEl = document.createElement("div");
    popupEl.style.fontFamily = "'Plus Jakarta Sans', sans-serif";

    const titleEl = document.createElement("h5");
    titleEl.style.margin = "0";
    titleEl.style.fontWeight = "700";
    titleEl.style.color = "#222";
    titleEl.style.fontSize = "1rem";
    titleEl.textContent = locationText;

    const descEl = document.createElement("p");
    descEl.style.margin = "5px 0 0 0";
    descEl.style.color = "#555";
    descEl.style.fontSize = "0.85rem";
    descEl.textContent = "Exact Location provided after booking";

    popupEl.appendChild(titleEl);
    popupEl.appendChild(descEl);

    marker.bindPopup(popupEl);
    map.scrollWheelZoom.disable();

    return () => {
      map.remove();
    };
  }, [coordinates, locationText]);

  return <div id="map" ref={mapRef}></div>;
}
