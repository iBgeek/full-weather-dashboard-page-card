# Full Weather Dashboard Page Card

An all-in-one dark-glass Home Assistant full-page weather dashboard designed for **Panel** views. It brings together a live hero header, Thermal & Comfort, Wind Rose, Precipitation, Atmosphere/Sky/Solar, a 24-Hour Temperature & Rain chart, an Extended Outlook table, and a Yearly Records bar — sized to fit cleanly on a 1080p display with no scrollbars.

## Screenshots

All screenshots use demo data.

### Full-page Panel view (1920×1080)

![Full Weather Dashboard Page Card 1080p layout](docs/images/view-full.png)

### Metric units with optional hero chips and Home button

The dashboard can display metric units, optional hero chips, and a Home navigation button. See the metric YAML example under Configuration.

### Weather entity only

![Weather dashboard configured with only a weather entity](docs/images/view-weather-only.png)

### Selected panels

Use the section toggles listed under Configuration to show or hide individual panels.

### Narrow and mobile layout

<img src="docs/images/view-mobile.png" alt="Weather dashboard on a narrow mobile screen" width="430">

### Visual editor

![Full Weather Dashboard Page Card visual editor](docs/images/view-editor.png)

The visual editor also has settings for the forecast and yearly records.

### Card picker preview

<img src="docs/images/view-picker.png" alt="Full Weather Dashboard Page Card picker preview" width="700">

## Features

- **Hero bar:** Current icon, temperature, condition, optional location name, and station status chips (last update, battery, signal), with optional wind, rain, UV, and feels-like details and an optional Home navigation button
- **Top 4 station panels:** Thermal & Comfort (with comfort badge, air temp & humidity gauges, dew point / heat index / wind chill bars), Wind (live + average rose, Beaufort pill, speed bars), Precipitation (rate, Today/Yesterday, Month & YTD comparisons), and Atmosphere, Sky & Solar (pressure gauge, UV, solar, illuminance, visibility, cloud base, freeze level, moon phase)
- **Middle row:** 24-Hour Temperature & Rain chart alongside an 8-day Extended Outlook with highlighted Today row and overview pill
- **Bottom row:** Yearly Records summary bar
- **1080p Panel fit & clean Edit preview:** Fits on a single 1920×1080 screen in Panel view and automatically switches to natural height inside Edit Card previews and narrower screens
- **Visual editor with Auto-Detect Entities** and built-in demo preview when unconfigured

## Installation

### Marketplace (recommended)

**Full Weather Dashboard Page Card** is available in the Home Assistant Marketplace:

1. Open **Settings > Marketplace** (HACS).
2. Search for **Full Weather Dashboard Page Card**.
3. Open it and click **Download**.
4. Reload your browser.
5. Create a dashboard view with **View type: Panel (1 card)** and add **Full Weather Dashboard Page Card**.

### Manual: add as a custom repository (fallback)

1. Open the Marketplace (**Settings > Marketplace**) or **HACS**.
2. Open the top-right menu and choose **Custom repositories**.
3. Add `https://github.com/iBgeek/full-weather-dashboard-page-card` and set the category to **Dashboard**.
4. Install **Full Weather Dashboard Page Card**.
5. Create a dashboard view with **View type: Panel (1 card)** and add **Full Weather Dashboard Page Card**.

### Manual

1. Copy `full-weather-dashboard-page-card.js` to `/config/www/full-weather-dashboard-page-card/full-weather-dashboard-page-card.js`.
2. Add a dashboard resource (**Settings > Dashboards > ⋮ > Resources**):

```yaml
url: /local/full-weather-dashboard-page-card/full-weather-dashboard-page-card.js
type: module
```

3. Refresh your browser, create a **Panel (1 card)** view, and add **Full Weather Dashboard Page Card**.

## Configuration

| Option | Default | Description |
| --- | --- | --- |
| `location_name` | none | Optional station or location name shown in the hero header. |
| `unit_system` | `auto` | `auto`, `imperial`, or `metric`. |
| `show_hero_summary_chips` | `false` | Also shows wind, rain, UV (or humidity), and feels-like temperature in the hero header. The wind, rain, and UV chips also require `show_hero_chips`. |
| `outlook_days` | `8` | Number of days in the Extended Outlook (`3` to `8`). |
| `show_home_button` | `false` | Shows a navigation button in the hero header. |
| `home_button_label` | `Home` | Label for the optional Home button. |
| `home_navigation_path` | none | Dashboard path the Home button opens (e.g. `/lovelace/0`). |

Section toggles (all default to `true`): `show_hero`, `show_hero_chips`, `show_thermal`, `show_wind`, `show_precipitation`, `show_atmosphere`, `show_hourly`, `show_outlook`, `show_records`.

All weather and station sensor entities are configurable via the visual editor or **Auto-Detect Entities**.

### YAML example

```yaml
type: custom:full-weather-dashboard-page-card
location_name: Springfield
weather_entity: weather.demo_station
temperature_entity: sensor.demo_station_temperature
humidity_entity: sensor.demo_station_humidity
wind_speed_entity: sensor.demo_station_wind_speed
wind_direction_entity: sensor.demo_station_wind_direction
rain_rate_entity: sensor.demo_station_rain_rate
rain_today_entity: sensor.demo_station_rain_today
pressure_entity: sensor.demo_station_pressure
uv_entity: sensor.demo_station_uv
```

### More YAML examples

Weather entity only:

```yaml
type: custom:full-weather-dashboard-page-card
weather_entity: weather.demo_station
```

Metric units, a five-day outlook, optional hero details, and a Home button:

```yaml
type: custom:full-weather-dashboard-page-card
location_name: Springfield
weather_entity: weather.demo_station
unit_system: metric
outlook_days: 5
show_hero_summary_chips: true
show_home_button: true
home_navigation_path: /lovelace/home
```

## License

MIT. See [LICENSE](LICENSE).
