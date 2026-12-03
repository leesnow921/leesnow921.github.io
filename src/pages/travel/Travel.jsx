import { useEffect, useMemo, useState } from "react";
import {
  GeoJSON,
  MapContainer,
  TileLayer,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./Travel.css";

const WORLD_GEOJSON =
  "https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson";

const GEOBOUNDARIES_API =
  "https://www.geoboundaries.org/api/current/gbOpen";

const initialCountries = {
  CHN: {
    name: "China", korean: "China", flag: "🇨🇳",
    regions: ["beijing", "jilin", "shandong", "shanghai", "henan"],
    regionLabels: ["Beijing", "Jilin (Yanbian)", "Shandong", "Shanghai", "Henan"],
    cities: ["Beijing", "Yanbian", "Qingdao", "Shanghai", "Yantai", "Luoyang"],
  },
  JPN: {
    name: "Japan", korean: "Japan", flag: "🇯🇵",
    regions: ["osaka", "tokyo", "fukuoka", "hokkaido", "aichi"],
    regionLabels: ["Osaka", "Tokyo", "Fukuoka", "Hokkaido", "Aichi"],
    cities: ["Osaka", "Tokyo", "Fukuoka", "Sapporo", "Nagoya"],
  },
  TWN: {
    name: "Taiwan", korean: "Taiwan", flag: "🇹🇼",
    regions: ["taipeicity", "taipei"],
    regionLabels: ["Taipei City"],
    cities: ["Taipei"],
  },
  IND: {
    name: "India", korean: "India", flag: "🇮🇳",
    regions: ["telangana"],
    regionLabels: ["Telangana"],
    cities: ["Hyderabad"],
  },
  SGP: {
    name: "Singapore", korean: "Singapore", flag: "🇸🇬",
    regions: ["singapore"],
    regionLabels: ["Singapore"],
    cities: ["Singapore"],
  },
  MYS: {
    name: "Malaysia", korean: "Malaysia", flag: "🇲🇾",
    regions: ["sabah"],
    regionLabels: ["Sabah"],
    cities: ["Kota Kinabalu"],
  },
  PHL: {
    name: "Philippines", korean: "Philippines", flag: "🇵🇭",
    regions: ["cebu", "central visayas"],
    regionLabels: ["Cebu"],
    cities: ["Cebu"],
  },
  THA: {
    name: "Thailand", korean: "Thailand", flag: "🇹🇭",
    regions: ["bangkok", "chonburi"],
    regionLabels: ["Bangkok", "Chonburi"],
    cities: ["Bangkok", "Pattaya"],
  },
  HKG: {
    name: "Hong Kong", korean: "Hong Kong", flag: "🇭🇰",
    regions: ["hongkong", "hong kong"],
    regionLabels: ["Hong Kong"],
    cities: ["Hong Kong"],
  },
  MAC: {
    name: "Macau", korean: "Macau", flag: "🇲🇴",
    regions: ["macau", "macao"],
    regionLabels: ["Macau"],
    cities: ["Macau"],
  },
};

function normalize(value = "") {
  return String(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function getCountryCode(feature) {
  const p = feature?.properties || {};
  return (
    p.ISO_A3 ||
    p["ISO3166-1-Alpha-3"] ||
    p.ADM0_A3 ||
    p.ISO3 ||
    p.iso_a3 ||
    ""
  );
}

function getAdminName(feature) {
  const p = feature?.properties || {};
  return (
    p.shapeName ||
    p.shapeName_en ||
    p.shapeNameAlt ||
    p.NAME_1 ||
    p.name ||
    p.NAME ||
    p.admin1Name ||
    p.shapeName_local ||
    ""
  );
}

function findRegionMatch(feature, aliases) {
  const name = normalize(getAdminName(feature));
  if (!name) return false;
  return aliases.some((alias) => {
    const candidate = normalize(alias);
    return name === candidate || name.startsWith(candidate) || candidate.startsWith(name);
  });
}

async function fetchBoundary(iso3, level) {
  const response = await fetch(`${GEOBOUNDARIES_API}/${iso3}/${level}/`);
  if (!response.ok) throw new Error(`Boundary metadata request failed: ${iso3} ${level}`);
  const metadata = await response.json();
  const urls = [
    metadata.simplifiedGeometryGeoJSON,
    metadata.gjDownloadURL,
  ].filter(Boolean);

  let lastError;
  for (const url of urls) {
    try {
      const geometryResponse = await fetch(url);
      if (!geometryResponse.ok) throw new Error("GeoJSON download failed");
      const geojson = await geometryResponse.json();
      if (geojson?.type === "FeatureCollection" && geojson.features?.length) {
        return geojson;
      }
      throw new Error("Invalid GeoJSON format.");
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("Administrative boundary data not found.");
}

function FitToGeoJSON({ data, padding = [28, 28] }) {
  const map = useMap();

  useEffect(() => {
    if (!data) return;
    const layer = L.geoJSON(data);
    const bounds = layer.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, {
        padding,
        maxZoom: 7,
        animate: false,
      });
    }
  }, [data, map, padding]);

  return null;
}

function MapSizeFix() {
  const map = useMap();
  useEffect(() => {
    const timer = window.setTimeout(() => map.invalidateSize(), 80);
    return () => window.clearTimeout(timer);
  }, [map]);
  return null;
}

function Travel() {
  const [visitedCountries, setVisitedCountries] = useState(() => {
    try {
      const saved = localStorage.getItem("rui-travel-countries");
      if (!saved) return initialCountries;

      // Keep user-added countries, while refreshing the built-in travel list.
      const savedCountries = JSON.parse(saved);
      const customCountries = Object.fromEntries(
        Object.entries(savedCountries).filter(([code]) => !initialCountries[code])
      );
      return { ...customCountries, ...initialCountries };
    } catch {
      return initialCountries;
    }
  });
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [showAddCountry, setShowAddCountry] = useState(false);
  const [newCountry, setNewCountry] = useState({
    code: "",
    name: "",
    flag: "🌍",
    city: "",
    region: "",
  });
  const [addCountryError, setAddCountryError] = useState("");
  const [worldData, setWorldData] = useState(null);
  const [adminData, setAdminData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const countryList = Object.entries(visitedCountries);
  const visitedCodes = new Set(Object.keys(visitedCountries));
  const selectedInfo = selectedCountry ? visitedCountries[selectedCountry] : null;

  useEffect(() => {
    try {
      localStorage.setItem("rui-travel-countries", JSON.stringify(visitedCountries));
    } catch {
      // Keep the current session usable if browser storage is unavailable.
    }
  }, [visitedCountries]);

  useEffect(() => {
    let active = true;
    fetch(WORLD_GEOJSON)
      .then((response) => {
        if (!response.ok) throw new Error("Could not load the world map.");
        return response.json();
      })
      .then((data) => {
        if (active) setWorldData(data);
      })
      .catch(() => {
        if (active) setError("Could not load world map data. Please check your internet connection.");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadCountry() {
      if (!selectedCountry) {
        setAdminData(null);
        setLoading(false);
        setError("");
        return;
      }

      setLoading(true);
      setAdminData(null);
      setError("");

      try {
        let data;
        try {
          data = await fetchBoundary(selectedCountry, "ADM1");
        } catch (adm1Error) {
          // Some small territories are represented only at ADM0.
          if (selectedCountry === "HKG" || selectedCountry === "MAC" || selectedCountry === "SGP") {
            data = await fetchBoundary(selectedCountry, "ADM0");
          } else {
            throw adm1Error;
          }
        }
        if (active) setAdminData(data);
      } catch (e) {
        if (active) {
          setError(
            "Could not load administrative boundaries for this area. Please check data coverage or your connection."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCountry();
    return () => {
      active = false;
    };
  }, [selectedCountry]);

  const totalCities = countryList.reduce(
    (sum, [, country]) => sum + country.cities.length,
    0
  );

  const aliases = useMemo(
    () => selectedInfo?.regions || [],
    [selectedInfo]
  );

  const worldStyle = (feature) => {
    const visited = visitedCodes.has(getCountryCode(feature));
    return {
      fillColor: visited ? "#a99af7" : "#e9ebf2",
      fillOpacity: 1,
      color: "#ffffff",
      weight: 0.8,
      opacity: 1,
    };
  };

  const adminStyle = (feature) => {
    const visited = findRegionMatch(feature, aliases);
    return {
      fillColor: visited ? "#8b7cf0" : "#e9ebf2",
      fillOpacity: 1,
      color: visited ? "#ffffff" : "#ffffff",
      weight: visited ? 1.4 : 0.9,
      opacity: 1,
    };
  };

  const onEachWorldFeature = (feature, layer) => {
    const code = getCountryCode(feature);
    if (visitedCodes.has(code)) {
      layer.on({
        click: () => {
          setSelectedCountry(code);
          setError("");
        },
        mouseover: (event) => event.target.setStyle({ fillColor: "#7769df" }),
        mouseout: (event) => event.target.setStyle(worldStyle(feature)),
      });
    }
  };

  const onEachAdminFeature = (feature, layer) => {
    const name = getAdminName(feature);
    const visited = findRegionMatch(feature, aliases);
    if (name) layer.bindTooltip(name, { sticky: true, direction: "auto" });
    layer.on({
      mouseover: (event) => {
        event.target.setStyle({
          fillColor: visited ? "#7162df" : "#d8d9e4",
          weight: 1.8,
        });
      },
      mouseout: (event) => {
        event.target.setStyle(adminStyle(feature));
      },
    });
  };

  const handleAddCountry = (event) => {
    event.preventDefault();
    const code = newCountry.code.trim().toUpperCase();
    const name = newCountry.name.trim();
    const city = newCountry.city.trim();
    const region = newCountry.region.trim();

    if (!/^[A-Z]{3}$/.test(code)) {
      setAddCountryError("Enter a valid 3-letter ISO country code (for example, FRA).");
      return;
    }
    if (!name || !city || !region) {
      setAddCountryError("Please enter the country, visited city, and administrative region.");
      return;
    }
    if (visitedCountries[code]) {
      setAddCountryError("This country is already in your travel archive.");
      return;
    }

    setVisitedCountries((current) => ({
      ...current,
      [code]: {
        name,
        korean: name,
        flag: newCountry.flag.trim() || "🌍",
        regions: [region],
        regionLabels: [region],
        cities: [city],
      },
    }));
    setNewCountry({ code: "", name: "", flag: "🌍", city: "", region: "" });
    setAddCountryError("");
    setShowAddCountry(false);
  };

  const backToWorld = () => {
    setSelectedCountry(null);
    setAdminData(null);
    setError("");
  };

  return (
    <div className="travel-page">
      <section className="travel-hero">
        <div className="travel-container">
          <span className="travel-hero__label">MY LITTLE UNIVERSE / TRAVEL</span>
          <h1 className="travel-hero__title">My Travel Journey</h1>
          <p className="travel-hero__description">
            Exploring the world,
            <br />
            collecting little moments along the way.
          </p>
          <div className="travel-hero__meta">
            <span><i /> MY JOURNEY MAP</span>
            <span>A COLLECTION OF MEMORIES</span>
          </div>
        </div>
      </section>

      <section className="travel-map-section">
        <div className="travel-container">
          <div className="travel-section-heading">
            <span>01 / INTERACTIVE MAP</span>
            <h2>{selectedInfo ? `Regions visited in ${selectedInfo.korean}` : "Places I've Explored"}</h2>
            <p>
              {selectedInfo
                ? "Administrative boundaries are shown, with visited regions highlighted in purple."
                : "Select a highlighted country to explore its administrative regions."}
            </p>
          </div>

          <div className="travel-map-card">
            <div className="travel-map-card__top">
              <span>
                {selectedInfo
                  ? `${selectedInfo.flag} ${selectedInfo.name.toUpperCase()} / ADMINISTRATIVE MAP`
                  : "🌍 MY TRAVEL FOOTPRINT / WORLD VIEW"}
              </span>
              <div className="travel-map-legend">
                <span className="legend-swatch visited" /> Visited
                <span className="legend-swatch other" /> Other region
              </div>
            </div>

            {selectedInfo && (
              <div className="travel-map-toolbar">
                <button type="button" className="travel-back-button" onClick={backToWorld}>
                  ← Back to world map
                </button>
                <span>{selectedInfo.flag} {selectedInfo.korean}</span>
              </div>
            )}

            <div className="travel-leaflet-wrap">
              <MapContainer
                key={selectedCountry || "world"}
                center={[25, 10]}
                zoom={2}
                minZoom={1.5}
                maxZoom={9}
                scrollWheelZoom
                zoomControl
                attributionControl={false}
                worldCopyJump
                className="travel-leaflet-map"
              >
                <MapSizeFix />
                {selectedInfo ? (
                  <>
                    {adminData && (
                      <>
                        <GeoJSON
                          key={`${selectedCountry}-admin`}
                          data={adminData}
                          style={adminStyle}
                          onEachFeature={onEachAdminFeature}
                        />
                        <FitToGeoJSON data={adminData} />
                      </>
                    )}
                  </>
                ) : (
                  <>
                    {worldData && (
                      <>
                        <GeoJSON
                          key="world-countries"
                          data={worldData}
                          style={worldStyle}
                          onEachFeature={onEachWorldFeature}
                        />
                        <FitToGeoJSON data={worldData} padding={[20, 20]} />
                      </>
                    )}
                  </>
                )}
              </MapContainer>

              {loading && <div className="travel-map-status">Loading administrative map…</div>}
              {!selectedInfo && !worldData && !error && (
                <div className="travel-map-status">Loading world map…</div>
              )}
              {error && <div className="travel-map-status is-error">{error}</div>}
            </div>

            {selectedInfo ? (
              <div className="travel-visited-regions">
                <span className="travel-city-list__label">VISITED REGIONS</span>
                <div className="travel-region-chips">
                  {selectedInfo.regionLabels.map((region) => (
                    <span className="travel-region-chip" key={region}>
                      <i /> {region}
                    </span>
                  ))}
                </div>
                <p>Highlighted areas mark places you have visited. Drag or zoom the map to explore.</p>
              </div>
            ) : (
              <div className="travel-map-hint">
                <span>✨</span>
                Select a visited country to zoom in to its administrative map.
              </div>
            )}
          </div>

          <div className="travel-stats">
            <div className="travel-stat-card">
              <span>🌍</span><strong>{countryList.length}</strong><small>Countries &amp; Regions</small>
            </div>
            <div className="travel-stat-card">
              <span>📍</span><strong>{totalCities}</strong><small>Visited Cities</small>
            </div>
            <div className="travel-stat-card">
              <span>💜</span><strong>∞</strong><small>Memories</small>
            </div>
          </div>
        </div>
      </section>

      <section className="travel-destinations">
        <div className="travel-container">
          <div className="travel-section-heading">
            <span>02 / DESTINATIONS</span>
            <h2>My Travel Archive</h2>
            <p>Select a country to explore the regions you have visited.</p>
          </div>

          <div className="travel-archive-actions">
            <button
              type="button"
              className="travel-add-country-button"
              onClick={() => {
                setShowAddCountry((current) => !current);
                setAddCountryError("");
              }}
            >
              <span aria-hidden="true">＋</span> Add Country
            </button>
          </div>

          {showAddCountry && (
            <form className="travel-add-country-form" onSubmit={handleAddCountry}>
              <div className="travel-add-country-form__heading">
                <strong>Add a new destination</strong>
                <span>Enter the country and the place you visited.</span>
              </div>
              <div className="travel-add-country-form__grid">
                <label>
                  Country name
                  <input
                    value={newCountry.name}
                    onChange={(event) => setNewCountry({ ...newCountry, name: event.target.value })}
                    placeholder="e.g. France"
                    required
                  />
                </label>
                <label>
                  ISO country code
                  <input
                    value={newCountry.code}
                    onChange={(event) => setNewCountry({ ...newCountry, code: event.target.value.toUpperCase() })}
                    placeholder="e.g. FRA"
                    maxLength={3}
                    required
                  />
                </label>
                <label>
                  Flag emoji
                  <input
                    value={newCountry.flag}
                    onChange={(event) => setNewCountry({ ...newCountry, flag: event.target.value })}
                    placeholder="e.g. 🇫🇷"
                  />
                </label>
                <label>
                  Visited city
                  <input
                    value={newCountry.city}
                    onChange={(event) => setNewCountry({ ...newCountry, city: event.target.value })}
                    placeholder="e.g. Paris"
                    required
                  />
                </label>
                <label className="travel-add-country-form__wide">
                  Visited administrative region
                  <input
                    value={newCountry.region}
                    onChange={(event) => setNewCountry({ ...newCountry, region: event.target.value })}
                    placeholder="e.g. Île-de-France"
                    required
                  />
                  <small>Use the region or state name so the map can highlight the right area.</small>
                </label>
              </div>
              {addCountryError && <p className="travel-add-country-form__error">{addCountryError}</p>}
              <div className="travel-add-country-form__footer">
                <button type="button" className="travel-add-country-cancel" onClick={() => setShowAddCountry(false)}>Cancel</button>
                <button type="submit" className="travel-add-country-save">Save Country</button>
              </div>
            </form>
          )}

          <div className="travel-destinations-grid">
            {countryList.map(([code, country]) => (
              <button
                type="button"
                className={`travel-destination-card ${selectedCountry === code ? "is-selected" : ""}`}
                key={code}
                onClick={() => {
                  setSelectedCountry(code);
                  document.querySelector(".travel-map-section")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                }}
              >
                <span className="travel-destination-card__top">
                  <span className="travel-destination-card__flag">{country.flag}</span>
                  <span className="travel-destination-card__number">
                    {country.cities.length} {country.cities.length === 1 ? "CITY" : "CITIES"}
                  </span>
                </span>
                <span className="travel-destination-card__content">
                  <span>{country.name}</span>
                  <strong>{country.korean}</strong>
                  <span className="travel-destination-card__places">{country.cities.join(" · ")}</span>
                </span>
                <span className="travel-destination-card__footer">
                  <span>Explore country</span><span>→</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <footer className="travel-map-credit">
        Administrative boundaries: geoBoundaries (gbOpen), CC BY 4.0.
      </footer>
    </div>
  );
}

export default Travel;
