import { useState } from "react";
import { hasFloorDetails, inventory, liftSizes, parkingOptions, propertyTypes, type Property, type Quantities } from "./estimate";
import type { Endpoint } from "./route-fields";
import { Icon } from "./icons";
import { MovePhotos, type Photos } from "./move-photos";
import type { PlannerCopy } from "./planner-copy";
import styles from "./planner.module.css";

type PhotoProps = {
  copy: PlannerCopy;
  photos: Photos;
  setPhotos: (photos: Photos) => void;
};

export function PropertyCard({ copy, title, endpoint, property, update, photos, setPhotos }: PhotoProps & {
  title: string;
  endpoint: Endpoint;
  property: Property;
  update: (changes: Partial<Property>) => void;
}) {
  const { type, floor, elevator, size, parking } = property;
  const showFloor = hasFloorDetails(endpoint, property);
  const fields = [
    ["access", parking === "near" || parking === "far" ? copy.parkingPhoto : copy.accessPhoto],
    ["entrance", copy.entryPhoto],
    ...(showFloor && elevator ? [["lift", copy.liftPhoto]] : []),
    ["rooms", copy.roomsPhoto],
  ];
  const count = fields.reduce((sum, [key]) => sum + (photos[endpoint + key]?.length ?? 0), 0);
  return (
    <article className={styles.property} aria-label={title}>
      <h3><Icon name="home" />{title}</h3>
      <label>{copy.type}
        <select value={type} onChange={event => update({ type: event.target.value as Property["type"] })}>
          {propertyTypes.map(key => <option key={key} value={key}>{copy.types[key]}</option>)}
        </select>
      </label>
      {showFloor && (
        <>
          <label>{copy.floor}
            <input
              type="number" min="0" max="200" step="1" value={floor}
              onChange={event => update({ floor: Math.max(0, Math.min(200, Math.trunc(Number(event.target.value)))) })}
            />
          </label>
          <div className="toggle" role="group" aria-label={copy.elevator}>
            <span>{copy.elevator}</span>
            {[true, false].map(value => (
              <button
                type="button" key={String(value)}
                className={elevator === value ? "selected" : ""}
                aria-pressed={elevator === value}
                onClick={() => update({ elevator: value })}
              >{value ? copy.yes : copy.no}</button>
            ))}
          </div>
          {elevator && (
            <label>{copy.size}
              <select value={size} onChange={event => update({ size: event.target.value as Property["size"] })}>
                {liftSizes.map(key => <option key={key} value={key}>{copy.sizes[key]}</option>)}
              </select>
            </label>
          )}
        </>
      )}
      <label>{copy.parking}
        <select value={parking} onChange={event => update({ parking: event.target.value as Property["parking"] })}>
          {parkingOptions.map(key => <option key={key} value={key}>{copy.parkingLabels[key]}</option>)}
        </select>
      </label>
      <details className={styles.attachments}>
        <summary>{copy.photoCount} · {copy.optional} ({count})</summary>
        {fields.map(([key, label]) => (
          <MovePhotos key={key} label={label} copy={copy} files={photos[endpoint + key] ?? []}
            onChange={files => setPhotos({ ...photos, [endpoint + key]: files })} />
        ))}
      </details>
    </article>
  );
}

function Counter({ label, value, change }: { label: string; value: number; change: (value: number) => void }) {
  return (
    <div className={styles.counter}>
      <span>{label}</span>
      <div className="counter" dir="ltr">
        <button aria-label={`− ${label}`} disabled={!value} onClick={() => change(value - 1)}>−</button>
        <b>{value}</b>
        <button aria-label={`+ ${label}`} onClick={() => change(value + 1)}>+</button>
      </div>
    </div>
  );
}

export function Items({ copy, boxes, setBoxes, quantities, setQuantities, photos, setPhotos }: PhotoProps & {
  boxes: number;
  setBoxes: (value: number) => void;
  quantities: Quantities;
  setQuantities: (values: Quantities) => void;
}) {
  const [active, setActive] = useState<keyof typeof inventory>("furniture");
  const groups = Object.keys(inventory) as (keyof typeof inventory)[];
  return (
    <>
      <div className={styles.boxes}>
        <Icon name="box" />
        <Counter label={copy.boxes} value={boxes} change={setBoxes} />
      </div>
      <div className={styles.categories}>
        {groups.map(group => (
          <button key={group} aria-pressed={active === group} className={active === group ? "selected" : ""}
            onClick={() => setActive(group)}>
            {copy.groups[group]}
            <b>{Object.keys(inventory[group]).reduce((sum, key) => sum + (quantities[key] ?? 0), 0)}</b>
          </button>
        ))}
      </div>
      <div className={styles.inventory}>
        {Object.keys(inventory[active]).map(key => (
          <Counter key={key} label={copy.itemNames[key as keyof PlannerCopy["itemNames"]]}
            value={quantities[key] ?? 0} change={value => setQuantities({ ...quantities, [key]: value })} />
        ))}
      </div>
      <MovePhotos copy={copy} label={`${copy.itemsPhoto} · ${copy.optional}`} files={photos.items ?? []}
        onChange={items => setPhotos({ ...photos, items })} />
    </>
  );
}
