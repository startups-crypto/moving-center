import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Endpoint, Point, Route } from "./route-fields";
import styles from "./route-map.module.css";

type Props = {
  route: Route;
  active: Endpoint;
  onPick: (point: Point) => void;
  unavailable: string;
};

export default function RouteMap({ route, active, onPick, unavailable }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const initialRoute = useRef({ route, active });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const instance = L.map(container.current!, { minZoom: 6, maxZoom: 19 });
    map.current = instance;
    const { route: initial, active: target } = initialRoute.current;
    const { from, to } = initial;
    const points = [from, to].filter((value): value is Point => typeof value !== "string");
    if (points.length === 2 || typeof initial[target] !== "string") {
      instance.fitBounds(L.latLngBounds(points), { padding: [46, 46], maxZoom: 15 });
    } else {
      instance.setView([31.5, 34.95], 7);
    }

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    })
      .on("tileerror", () => setFailed(true))
      .on("tileload", () => setFailed(false))
      .addTo(instance);

    return () => {
      instance.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    const instance = map.current!;
    const pick = ({ latlng }: L.LeafletMouseEvent) => {
      if (!failed) onPick({ lat: latlng.lat, lng: latlng.lng });
    };
    instance.on("click", pick);
    return () => { instance.off("click", pick); };
  }, [onPick, failed]);

  useEffect(() => {
    const markers = L.layerGroup().addTo(map.current!);
    [route.from, route.to].forEach((point, index) => {
      if (typeof point === "string") return;
      const icon = L.divIcon({
        className: index === 0 ? styles.marker : `${styles.marker} ${styles.destination}`,
        html: index === 0 ? "A" : "B",
        iconSize: [32, 32],
        iconAnchor: [16, 36],
      });
      L.marker(point, { icon, interactive: false, keyboard: false }).addTo(markers);
    });
    return () => { markers.remove(); };
  }, [route]);

  return (
    <div className={styles.frame}>
      <div ref={container} className={styles.map} dir="ltr" />
      {failed && <p role="status">{unavailable}</p>}
    </div>
  );
}
