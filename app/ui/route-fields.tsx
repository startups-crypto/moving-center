"use client";

import dynamic from "next/dynamic";
import { useLayoutEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import styles from "./route-map.module.css";

const RouteMap = dynamic(() => import("./route-map"), { ssr: false });

export type Point = { lat: number; lng: number };
export type Endpoint = "from" | "to";
export type Route = Record<Endpoint, string | Point>;
const endpoints: Endpoint[] = ["from", "to"];

const messages = {
  ru: {
    title: "Выбрать на карте",
    hint: "Выберите поле и нажмите на карту, чтобы поставить или переместить метку.",
    apply: "Подтвердить",
    cancel: "Отмена",
    unavailable: "Карта недоступна. Введите адрес вручную.",
  },
  en: {
    title: "Choose on map",
    hint: "Select a field and tap the map to place or move its pin.",
    apply: "Confirm",
    cancel: "Cancel",
    unavailable: "Map unavailable. Enter the address manually.",
  },
  he: {
    title: "בחירה במפה",
    hint: "בחרו שדה ולחצו על המפה כדי להציב או להזיז את הסימון.",
    apply: "אישור",
    cancel: "ביטול",
    unavailable: "המפה אינה זמינה. הזינו כתובת ידנית.",
  },
};

export function locationText(location: string | Point) {
  return typeof location === "string"
    ? location
    : `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`;
}

export type RouteFieldsProps = {
  locale: keyof typeof messages;
  form: string[];
  route: Route;
  setRoute: (route: Route) => void;
};

export function RouteFields({ locale, form, route, setRoute }: RouteFieldsProps) {
  const [active, setActive] = useState<Endpoint | null>(null);
  const [draft, setDraft] = useState(route);
  const dialog = useRef<HTMLDialogElement>(null);
  const copy = messages[locale];
  const labels = { from: form[1], to: form[2] };

  const isOpen = active !== null;
  useLayoutEffect(() => {
    if (isOpen) dialog.current?.showModal();
  }, [isOpen]);

  return (
    <>
      {endpoints.map((key, index) => (
        <div className="field" key={key}>
          <span>{labels[key]}</span>
          <div className="input-shell">
            <button
              type="button"
              className={styles.open}
              aria-label={`${labels[key]} — ${copy.title}`}
              aria-haspopup="dialog"
              title={copy.title}
              onClick={() => {
                setDraft(route);
                setActive(key);
              }}
            >
              <Icon name="location" />
            </button>
            <input
              aria-label={labels[key]}
              dir={typeof route[key] === "string" ? "auto" : "ltr"}
              value={locationText(route[key])}
              onChange={event => setRoute({ ...route, [key]: event.target.value })}
              placeholder={form[index + 3]}
            />
          </div>
        </div>
      ))}
      {active && (
        <dialog ref={dialog} className={styles.dialog} aria-label={copy.title} onClose={() => setActive(null)}>
          <h2>{copy.title}</h2>
          <p>{copy.hint}</p>
          <div className={styles.endpoints}>
            {endpoints.map((key, index) => (
              <button type="button" key={key} aria-pressed={key === active} onClick={() => setActive(key)}>
                <b>{index === 0 ? "A" : "B"}</b>
                <span>{labels[key]}<small dir="auto">{locationText(draft[key])}</small></span>
              </button>
            ))}
          </div>
          <RouteMap
            route={draft}
            active={active}
            onPick={point => setDraft({ ...draft, [active]: point })}
            unavailable={copy.unavailable}
          />
          <div className={styles.actions}>
            <button type="button" className="secondary" onClick={() => dialog.current?.close()}>{copy.cancel}</button>
            <button
              type="button"
              className="primary"
              disabled={draft === route}
              onClick={() => {
                setRoute(draft);
                dialog.current?.close();
              }}
            >
              {copy.apply}
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
