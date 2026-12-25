import { useState } from "react";
import { art, Icon, colors } from "@sozo/ui";
import { trips, reviews, exceptions } from "@sozo/api";
import { Image } from "react-native";
import "./dashboard.css";
const links = [
  "Overview",
  "People",
  "Listings",
  "Trips",
  "Payments",
  "Settings",
];
const icons = ["home", "user", "list", "route", "card", "gear"] as const;
export default function Dashboard() {
  const [tab, select] = useState("Overview");
  const [query, search] = useState("");
  const [detail, open] = useState("");
  const [order, sort] = useState("Next action");
  const rows = trips.filter((t) =>
    Object.values(t)
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  if (order === "Status") rows.sort((a, b) => a.status.localeCompare(b.status));
  const queues = [
    {
      label: "Overdue reviews",
      items: reviews.map((r, i) => "Q" + (24 + i) + " · " + r),
    },
    { label: "Unresolved trips", items: exceptions },
  ];
  return (
    <div
      className="desk"
      style={
        {
          "--accent": colors.accent,
          "--page": colors.page,
          "--ink": colors.ink,
          "--mist": colors.soft,
          "--line": colors.line,
          "--muted": colors.muted,
        } as React.CSSProperties
      }
    >
      <aside>
        <b className="brand">Sozo</b>
        <nav>
          {links.map((name, i) => (
            <button
              key={name}
              aria-current={tab === name ? "page" : undefined}
              onClick={() => {
                select(name);
                search("");
              }}
            >
              <Icon
                size={19}
                name={icons[i]}
                color={tab === name ? colors.surface : colors.ink}
              />
              {name}
            </button>
          ))}
        </nav>
      </aside>
      <main>
        <header>
          <h1>{tab === "Overview" ? "Operations" : tab}</h1>
          <label>
            <Icon name="search" size={18} />
            <input
              type="search"
              value={query}
              placeholder="Search trips, routes or status"
              aria-label="Search trips"
              onChange={(e) => {
                search(e.target.value);
                select("Overview");
              }}
            />
          </label>
          <button
            aria-label="Notifications"
            onClick={() => open("3 overdue reviews · 2 unresolved trips")}
          >
            <Icon name="bell" />
          </button>
          <button
            className="staff"
            onClick={() => open("Staff · Demo account")}
          >
            <Icon name="user" size={17} /> Staff <Icon name="down" size={15} />
          </button>
        </header>
        <div className="grid">
          <div>
            {tab === "Overview" || tab === "Trips" ? (
              <>
                <section>
                  <div className="bar">
                    <h2>
                      Queue <small>{rows.length}</small>
                    </h2>
                    <select
                      aria-label="Order queue"
                      value={order}
                      onChange={(e) => sort(e.target.value)}
                    >
                      <option>Next action</option>
                      <option>Status</option>
                    </select>
                  </div>
                  <div className="table">
                    <table>
                      <thead>
                        <tr>
                          {["Trip", "Route", "Status", "Next action", ""].map(
                            (t) => (
                              <th key={t}>{t}</th>
                            ),
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((t) => (
                          <tr key={t.id}>
                            <td>
                              <strong>{t.id}</strong>
                            </td>
                            <td>
                              {t.pickup} → {t.drop}
                            </td>
                            <td>
                              <span data-status={t.status}>{t.status}</span>
                            </td>
                            <td>{t.next}</td>
                            <td>
                              <button
                                className="track"
                                aria-label={"Track " + t.id}
                                onClick={() =>
                                  open(t.id + " · " + t.pickup + " → " + t.drop)
                                }
                              >
                                Track
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {!rows.length && (
                      <p>
                        No matching trips.{" "}
                        <button onClick={() => search("")}>Clear search</button>
                      </p>
                    )}
                  </div>
                </section>
                <section>
                  <h2>
                    Live map <small>Demo</small>
                  </h2>
                  <div className="map">
                    <Image
                      source={art.map}
                      resizeMode="cover"
                      style={{ width: "100%", height: "100%" }}
                    />
                  </div>
                </section>
              </>
            ) : (
              <section>
                <h2>{tab}</h2>
                <p>This section is planned for a later development step.</p>
                <button className="track" onClick={() => select("Overview")}>
                  Back to overview
                </button>
              </section>
            )}
          </div>
          <div>
            {queues.map((q) => (
              <section key={q.label}>
                <h2>
                  {q.label} <small>{q.items.length}</small>
                </h2>
                {q.items.map((item) => (
                  <button
                    key={item}
                    className="issue"
                    onClick={() => open(item)}
                  >
                    <Icon
                      name={q === queues[0] ? "time" : "help"}
                      color="#925C12"
                      size={18}
                    />
                    {item}
                    <Icon name="right" size={16} />
                  </button>
                ))}
              </section>
            ))}
          </div>
        </div>
      </main>
      {detail && (
        <dialog
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onClose={() => open("")}
        >
          <h2>{detail}</h2>
          <p>Sample data · No live dispatch</p>
          {detail.startsWith("J") && (
            <Image
              source={art.map}
              style={{ height: 250, width: "100%", marginBottom: 16 }}
            />
          )}
          <button className="track" onClick={() => open("")}>
            Close
          </button>
        </dialog>
      )}
    </div>
  );
}
