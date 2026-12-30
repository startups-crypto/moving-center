import { useState, type ReactNode } from "react";
import { distanceKm, estimate, hasFloorDetails, type Property, type Quantities } from "./estimate";
import { Icon, type IconName } from "./icons";
import type { Copy } from "./landing";
import { Items, PropertyCard } from "./move-details";
import type { Photos } from "./move-photos";
import { plannerCopy } from "./planner-copy";
import { locationText, RouteFields, type RouteFieldsProps } from "./route-fields";
import styles from "./planner.module.css";

type Props = {
  d: Copy;
  routeFields: RouteFieldsProps;
  step: number;
  setStep: (step: number) => void;
  close: () => void;
};

const endpoints = ["from", "to"] as const;
const serviceIcons: IconName[] = ["box", "box", "box", "spark", "spark", "shield", "truck"];
const initialProperty: Property = {
  type: "apartment", floor: 2, elevator: true, size: "standard", parking: "unknown",
};

export function Planner({ d, routeFields, step, setStep, close }: Props) {
  const { route, locale } = routeFields;
  const copy = plannerCopy[locale];
  const [date, setDate] = useState("");
  const [rooms, setRooms] = useState(2);
  const [properties, setProperties] = useState({
    from: initialProperty,
    to: { ...initialProperty, floor: 4 },
  });
  const [boxes, setBoxes] = useState(12);
  const [quantities, setQuantities] = useState<Quantities>({});
  const [otherItems, setOtherItems] = useState("");
  const [photos, setPhotos] = useState<Photos>({});
  const [services, setServices] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [contact, setContact] = useState({ name: "", phone: "", email: "" });
  const [comment, setComment] = useState("");
  const km = distanceKm(route);
  const prices = estimate(properties, rooms, boxes, quantities, services.length, km);
  const distance = km === null ? copy.missingDistance :
    `${copy.distance} · ${km.toLocaleString(locale, { maximumFractionDigits: 1 })} ${copy.unit}`;
  const addresses = endpoints.map((key, i) => locationText(route[key]) || d.form[i + 3]);
  const itemCount = Object.values(quantities).reduce((sum, count) => sum + count, 0);
  const photoCount = Object.entries(photos).reduce((sum, [key, files]) =>
    key === "tolift" && !hasFloorDetails("to", properties.to) ? sum : sum + files.length, 0);
  const price = (index: number) => `₪${prices[index].toLocaleString(locale)}`;
  const routeSummary = (
    <span className={styles.route}>
      <bdi>{addresses[0]}</bdi> {locale === "he" ? "←" : "→"} <bdi>{addresses[1]}</bdi>
    </span>
  );

  function goTo(next: number) {
    if (next < 4) setSelected(null);
    setStep(next);
    document.getElementById("planner")?.scrollIntoView({ block: "start" });
  }

  const actions = (
    <div className="actions">
      {step > 0 && <button className="secondary" onClick={() => goTo(step - 1)}>{copy.back}</button>}
      <button className="primary" onClick={() => goTo(step + 1)}>
        {step === 3 ? copy.show : copy.next}<Icon name="arrow" />
      </button>
    </div>
  );

  return (
    <section className="planner-section" id="planner">
      <div className="container planner">
        <header>
          <div><p className="eyebrow">NESTA PLANNER</p><h2>{copy.title}</h2></div>
          <button onClick={close}>{copy.close} ×</button>
        </header>
        {step < 4 && (
          <div className="progress">
            {copy.steps.map((title, index) => (
              <button key={title} className={index === step ? "active" : index < step ? "done" : ""}
                aria-current={index === step ? "step" : undefined}
                disabled={index > step} onClick={() => goTo(index)}>
                <span>{index < step ? <Icon name="check" /> : index + 1}</span>{title}
              </button>
            ))}
          </div>
        )}
        {step === 0 && (
          <Panel title={copy.route}>
            <div className="route-fields">
              <RouteFields {...routeFields} />
              <label className="field">
                <span>{copy.date}</span>
                <span className="input-shell">
                  <Icon name="calendar" />
                  <input type="date" value={date} onChange={event => setDate(event.target.value)} />
                </span>
              </label>
            </div>
            <p className={styles.note}>{distance}</p>
            {actions}
          </Panel>
        )}
        {step === 1 && (
          <Panel title={copy.property}>
            <div className="picker">
              <label>{copy.rooms}</label>
              {[1, 2, 3, 4, 5].map(value => (
                <button key={value} className={rooms === value ? "selected" : ""} aria-pressed={rooms === value}
                  dir="ltr" onClick={() => setRooms(value)}>{value}{value === 5 && "+"}</button>
              ))}
            </div>
            <div className="property-grid">
              {endpoints.map((endpoint, index) => (
                <PropertyCard key={endpoint} title={d.form[index + 1]} endpoint={endpoint} copy={copy}
                  property={properties[endpoint]} photos={photos} setPhotos={setPhotos}
                  update={changes => {
                    setProperties({ ...properties, [endpoint]: { ...properties[endpoint], ...changes } });
                    if (changes.elevator === false) setPhotos({ ...photos, [endpoint + "lift"]: [] });
                  }} />
              ))}
            </div>
            {actions}
          </Panel>
        )}
        {step === 2 && (
          <Panel title={copy.items}>
            <Items copy={copy} boxes={boxes} setBoxes={setBoxes} quantities={quantities}
              setQuantities={setQuantities} photos={photos} setPhotos={setPhotos} />
            <label className={styles.textField}>
              {copy.otherItems} · {copy.optional}
              <textarea rows={2} dir={otherItems ? "auto" : undefined} placeholder={copy.otherItemsHint}
                value={otherItems} onChange={event => setOtherItems(event.target.value)} />
            </label>
            {actions}
          </Panel>
        )}
        {step === 3 && (
          <Panel title={copy.services}>
            <div className="service-grid">
              {copy.serviceNames.map((service, index) => (
                <button key={service} className={services.includes(index) ? "selected" : ""}
                  aria-pressed={services.includes(index)}
                  onClick={() => setServices(services.includes(index)
                    ? services.filter(value => value !== index) : [...services, index])}>
                  <Icon name={serviceIcons[index]} /><span>{service}</span>
                  <i aria-hidden="true">{services.includes(index) ? "✓" : "+"}</i>
                </button>
              ))}
            </div>
            {actions}
          </Panel>
        )}
        {step === 4 && (
          <Panel title={copy.results}>
            <div className="summary">
              {routeSummary} · {copy.boxes} {boxes} · {copy.itemCount} {itemCount}
              <p className={styles.note}>{distance}</p>
            </div>
            <div className="result-grid">
              {prices.map((_, index) => (
                <article className={selected === index ? "selected" : ""} key={index}>
                  <span>{d.labels[2 - index]}</span><strong>{price(index)}</strong>
                  <p>{d.offers[index][1]} · {d.offers[index][2]}</p>
                  <button aria-pressed={selected === index} onClick={() => setSelected(index)}>
                    {selected === index ? "✓" : d.choose}
                  </button>
                </article>
              ))}
            </div>
            <p className={styles.note}>{copy.demoPrice} · {d.disclaimer}</p>
            <div className="actions">
              <button className="secondary" onClick={() => goTo(0)}>{copy.edit}</button>
              <button className="primary" disabled={selected === null} onClick={() => goTo(5)}>
                {copy.next}<Icon name="arrow" />
              </button>
            </div>
          </Panel>
        )}
        {step === 5 && selected !== null && (
          <Panel title={copy.review}>
            <form onSubmit={event => { event.preventDefault(); goTo(6); }}>
              <div className={styles.review}>
                <div>
                  <h3>{copy.summary}</h3>
                  {routeSummary}
                  <p>{distance}</p>
                  {date && <p>{copy.date} · {date}</p>}
                  {endpoints.map((endpoint, i) => {
                    const { type, floor, elevator, size, parking } = properties[endpoint];
                    return (
                      <p key={endpoint}>
                        <b>{d.form[i + 1]}</b> · {copy.types[type]}
                        {hasFloorDetails(endpoint, properties[endpoint]) && (
                          <> · {copy.floor} {floor} · {copy.liftLabel} — {elevator ? copy.sizes[size] : copy.no}</>
                        )}
                        {" · "}{copy.parkingLabel} — {copy.parkingLabels[parking]}
                      </p>
                    );
                  })}
                  <p>{copy.roomCount} · <bdi>{rooms === 5 ? "5+" : rooms}</bdi> · {copy.boxes} · {boxes}</p>
                  {itemCount > 0 && <p>{Object.entries(quantities).filter(([, count]) => count > 0)
                    .map(([key, count]) => `${copy.itemNames[key as keyof typeof copy.itemNames]} × ${count}`).join(" · ")}</p>}
                  {otherItems.trim() && (
                    <p className={styles.otherItems}><b>{copy.otherItems}</b><br /><bdi>{otherItems.trim()}</bdi></p>
                  )}
                  {services.length > 0 && <p>{services.map(i => copy.serviceNames[i]).join(" · ")}</p>}
                  <p>{copy.photoCount} · {photoCount}</p>
                </div>
                <div className={styles.offer}>
                  <h3>{d.labels[2 - selected]}</h3>
                  <strong>{price(selected)}</strong>
                  <p>{d.offers[selected][1]} · {d.offers[selected][2]}</p>
                  <p>{d.disclaimer}</p>
                </div>
                <div className={styles.contacts}>
                  <label>{copy.name}
                    <input required pattern=".*\S.*" autoComplete="name" value={contact.name}
                      onChange={event => setContact({ ...contact, name: event.target.value })} />
                  </label>
                  <label>{copy.phone}
                    <input type="tel" required autoComplete="tel" dir="ltr" pattern="\+?(?:[ \-\(\).]*[0-9]){7,15}[ \-\(\).]*"
                      value={contact.phone} onChange={event => setContact({ ...contact, phone: event.target.value })} />
                  </label>
                  <label>{copy.email} · {copy.optional}
                    <input type="email" autoComplete="email" dir="ltr" value={contact.email}
                      onChange={event => setContact({ ...contact, email: event.target.value })} />
                  </label>
                </div>
              </div>
              <label className={styles.textField}>
                {copy.comment} · {copy.optional}
                <textarea rows={3} dir={comment ? "auto" : undefined} placeholder={copy.commentHint}
                  value={comment} onChange={event => setComment(event.target.value)} />
              </label>
              <p className={styles.note}>{copy.demo}</p>
              <div className="actions">
                <button type="button" className="secondary" onClick={() => goTo(4)}>{copy.back}</button>
                <button className="primary" type="submit">{copy.confirm}<Icon name="arrow" /></button>
              </div>
            </form>
          </Panel>
        )}
        {step === 6 && selected !== null && (
          <div className="confirmation">
            <span><Icon name="check" /></span><h2>{copy.ready}</h2><p>{copy.demo}</p>
            <div><strong>{price(selected)}</strong>{routeSummary}</div>
            <button className="primary" onClick={() => {
              close();
              document.querySelector("#about")?.scrollIntoView({ behavior: "smooth" });
            }}>{copy.home}<Icon name="arrow" /></button>
          </div>
        )}
      </div>
    </section>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <div className={`panel ${styles.panel}`}><h2>{title}</h2>{children}</div>;
}
