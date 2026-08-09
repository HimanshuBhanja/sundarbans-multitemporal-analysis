# Methodology

## 1. Study Overview

This project investigates the multi-temporal environmental dynamics of the Sundarbans Delta across India and Bangladesh from 2015 to 2025 using multi-sensor satellite remote sensing, Google Earth Engine (GEE), and GIS.

Three major environmental parameters were analyzed:

1. Vegetation dynamics using the Normalized Difference Vegetation Index (NDVI)
2. Surface water dynamics using the Modified Normalized Difference Water Index (MNDWI)
3. Land Surface Temperature (LST) dynamics

The analysis was performed annually from 2015 to 2025 to identify temporal variations and spatial changes in vegetation, surface water, and thermal conditions.

---

## 2. Study Area

The study area is the Sundarbans Delta, covering the mangrove ecosystem across India and Bangladesh.

A study-area boundary was used as the Region of Interest (ROI) in Google Earth Engine.

The ROI was imported into GEE as a FeatureCollection:

```javascript
var roi = ee.FeatureCollection(
  "projects/crafty-biplane-352813/assets/Sunderban_Shapefile"
);
```

All satellite processing and spatial statistics were performed within this boundary.

---

## 3. Satellite Data

### Landsat 8

Landsat 8 Collection 2 Level 2 Surface Reflectance data were used for the analysis.

Google Earth Engine dataset:

```
LANDSAT/LC08/C02/T1_L2
```

Landsat 8 was selected because it provides:

- 30 m spatial resolution for optical bands
- Surface Reflectance products
- Thermal observations required for LST estimation
- Long-term temporal coverage during the study period

The analysis used annual image composites for each year from 2015 to 2025.

---

## 4. Image Preprocessing

### 4.1 Cloud and Cloud-Shadow Masking

Clouds and cloud shadows were removed using the `QA_PIXEL` quality assurance band.

The following bit masks were used:

- Bit 3: Cloud
- Bit 4: Cloud shadow

```javascript
function maskL8(image) {

  var qa = image.select('QA_PIXEL');

  var mask = qa.bitwiseAnd(1 << 3).eq(0)
    .and(qa.bitwiseAnd(1 << 4).eq(0));

  return image.updateMask(mask);
}
```

This step reduces the influence of clouds and cloud shadows on annual composites and derived indices.

### 4.2 Surface Reflectance Scaling

Landsat Collection 2 Level 2 surface reflectance values were converted using the scale factor and offset provided with the dataset.

```javascript
function applyScaleFactors(image) {

  var opticalBands = image.select('SR_B.*')
    .multiply(0.0000275)
    .add(-0.2);

  return image.addBands(
    opticalBands,
    null,
    true
  );
}
```

---

## 5. Annual Composite Generation

For each year from 2015 to 2025:

1. Landsat 8 imagery was filtered using the study-area boundary.
2. Images were filtered by the corresponding calendar year.
3. Cloud and cloud-shadow masking was applied.
4. Surface reflectance scaling was applied.
5. A median composite was generated.
6. The composite was clipped to the Sundarbans ROI.

The annual composite was then used for NDVI, MNDWI, and LST calculations.

---

## 6. Vegetation Analysis — NDVI

Vegetation dynamics were analyzed using the Normalized Difference Vegetation Index (NDVI).

NDVI was calculated using the Near-Infrared (NIR) and Red bands:

```
NDVI = (NIR - Red) / (NIR + Red)
```

For Landsat 8:

- NIR = SR_B5
- Red = SR_B4

The GEE implementation was:

```javascript
var ndvi = image
  .normalizedDifference(['SR_B5','SR_B4'])
  .rename('NDVI');
```

NDVI values were visualized using a red-yellow-green color scheme.

The visualization range used was:

- Minimum = -0.4
- Maximum = 0.86

Higher positive NDVI values represent denser and healthier vegetation, while lower or negative values generally represent water, bare surfaces, or non-vegetated areas.

### 6.1 Annual NDVI Time Series

Mean NDVI was calculated over the complete study area for every year from 2015 to 2025.

The resulting annual values were used to evaluate long-term vegetation variability and identify years with relatively higher or lower vegetation conditions.

### 6.2 NDVI Change Detection

NDVI change was calculated as:

```
NDVI_Change = NDVI_2025 - NDVI_2015
```

Positive values represent an increase in NDVI, while negative values represent a decrease.

For vegetation gain/loss analysis, thresholds were applied:

```javascript
var gain = ndviChange.gt(0.05);
var loss = ndviChange.lt(-0.05);
```

Areas between -0.05 and +0.05 were treated as relatively small changes.

Vegetation gain and loss areas were calculated using pixel area.

---

## 7. Surface Water Analysis — MNDWI

Surface water dynamics were analyzed using the Modified Normalized Difference Water Index (MNDWI).

MNDWI was calculated as:

```
MNDWI = (Green - SWIR1) / (Green + SWIR1)
```

For Landsat 8:

- Green = SR_B3
- SWIR1 = SR_B6

The GEE implementation was:

```javascript
var mndwi = image
  .normalizedDifference(['SR_B3','SR_B6'])
  .rename('MNDWI');
```

MNDWI was visualized using:

```
Brown → Yellow → Blue
```

with a visualization range of:

- Minimum = -0.5
- Maximum = 0.5

### 7.1 Surface Water Extraction

A threshold of zero was used to identify water pixels:

```javascript
var waterMask = mndwi.gt(0);
```

Pixels with MNDWI greater than zero were classified as surface water.

Water area was calculated using:

```javascript
waterMask
  .multiply(ee.Image.pixelArea())
```

and converted from square metres to square kilometres.

### 7.2 Annual Surface Water Time Series

Surface water area was calculated annually from 2015 to 2025.

The annual water-area values were used to identify temporal fluctuations and major changes in surface-water extent.

### 7.3 Water Change Detection

Water change was evaluated by comparing the 2015 and 2025 water masks.

Water gain was defined as:

```javascript
var waterGain =
  water2025.and(water2015.not());
```

Water loss was defined as:

```javascript
var waterLoss =
  water2015.and(water2025.not());
```

The corresponding areas were calculated using pixel area.

---

## 8. Land Surface Temperature Analysis

Land Surface Temperature (LST) was estimated using Landsat 8 thermal information and NDVI-derived emissivity.

The processing consisted of:

1. Brightness Temperature calculation
2. NDVI-based emissivity estimation
3. LST calculation

### 8.1 Brightness Temperature

The Landsat 8 thermal band `ST_B10` was used.

The conversion applied was:

```javascript
var bt = image.select('ST_B10')
  .multiply(0.00341802)
  .add(149.0)
  .subtract(273.15)
  .rename('BT');
```

The resulting temperature was expressed in degrees Celsius.

### 8.2 NDVI-Based Emissivity

Vegetation proportion was estimated from NDVI.

```javascript
var pv = ndvi.subtract(0.2)
  .divide(0.5 - 0.2)
  .pow(2);

pv = pv.clamp(0,1);
```

Surface emissivity was then estimated as:

```javascript
var emissivity = pv
  .multiply(0.004)
  .add(0.986)
  .rename('Emissivity');
```

### 8.3 LST Calculation

LST was calculated using brightness temperature and surface emissivity:

```javascript
var lst = bt.expression(
  '(BT / (1 + (0.00115 * BT / 1.4388) * log(EP)))', {
    'BT': bt,
    'EP': emissivity
  }
).rename('LST');
```

The resulting LST values were expressed in degrees Celsius.

The visualization range used for the LST maps was approximately:

```
24°C – 36°C
```

---

## 9. LST Time Series

Mean LST was calculated over the Sundarbans ROI for every year from 2015 to 2025.

The annual values were used to identify:

- High-temperature years
- Low-temperature years
- Interannual variability
- Overall temporal tendency

---

## 10. LST Change Detection

LST change was calculated using:

```
LST_Change = LST_2025 - LST_2015
```

The change map used:

- Blue → Cooling
- White → Little/no change
- Red → Warming

Cooling area was calculated from pixels where:

```javascript
lstChange.lt(0)
```

Warming area was calculated from pixels where:

```javascript
lstChange.gt(0)
```

---

## 11. Temporal Analysis

Annual values for NDVI, surface-water area, and LST were compiled for 2015–2025.

The resulting time series were visualized using line charts in Google Earth Engine.

The final annual dataset is provided in `Tables/Sundarbans_NDVI_Water_LST_2015_2025.csv`.

---

## 12. Change Detection Summary

The major spatial change statistics obtained from the analysis were:

**Vegetation**
- Vegetation Gain: approximately 1854.55 km²
- Vegetation Loss: approximately 357.20 km²

**Surface Water**
- Water Gain: approximately 106.98 km²
- Water Loss: approximately 69.91 km²
- Net water change: approximately +37.07 km²

**Land Surface Temperature**
- Cooling Area: approximately 4311.89 km²
- Warming Area: approximately 1812.38 km²

---

## 13. Temporal Animations

To visualize environmental changes through time, annual GeoTIFF outputs were generated for 2015–2025.

Three separate animations were created:

- **NDVI Animation** — Vegetation dynamics from 2015 to 2025
- **MNDWI Animation** — Surface-water dynamics from 2015 to 2025
- **LST Animation** — Land surface temperature dynamics from 2015 to 2025

Each animation contains one frame for each year and displays the year on the map.

---

## 14. GIS and Visualization

Google Earth Engine was used for:

- Satellite data access
- Image preprocessing
- Annual compositing
- Spectral-index calculation
- LST calculation
- Change detection
- Temporal statistics
- Animation generation

GIS software can subsequently be used for:

- Map layout
- Cartographic presentation
- Scale bars
- North arrows
- Legends
- Final publication-quality maps

---

## 15. Software and Technologies

The project uses:

- Google Earth Engine
- Landsat 8
- Python
- Google Colab
- Rasterio
- NumPy
- Matplotlib
- Pillow
- GIS software (QGIS/ArcGIS Pro)

---

## 16. Reproducibility

The Google Earth Engine scripts used for the analysis are provided in the `GEE/` directory.

The annual numerical results are provided as a CSV file in the `Tables/` directory.

The generated animations and selected final results are provided in the `Results/` directory.

The large annual GeoTIFF datasets are not included in the repository because of their large file size.

---

## Project Workflow

```
Sundarbans ROI
      ↓
Landsat 8 Collection 2 Level 2
      ↓
Cloud / Cloud-Shadow Masking
      ↓
Surface Reflectance Scaling
      ↓
Annual Median Composite
      ↓
 ┌─────────────┬──────────────┬──────────────┐
 │             │              │
 NDVI         MNDWI           LST
 │             │              │
Vegetation    Surface        Thermal
Dynamics      Water          Dynamics
 │             │              │
Time Series   Time Series    Time Series
 │             │              │
Change        Change         Change
Detection     Detection      Detection
 │             │              │
Gain/Loss     Water          Cooling/
Area          Gain/Loss      Warming
      ↓             ↓              ↓
      └─────────────┴──────────────┘
                    ↓
          Integrated Interpretation
                    ↓
       NDVI + MNDWI + LST Animations
```

### Note on Interpretation

The annual values represent study-area-wide mean/area statistics derived from annual Landsat composites. They describe temporal patterns across the ROI and should not be interpreted as direct causal relationships between vegetation, water, and temperature without considering other environmental factors such as rainfall, tides, salinity, cloud conditions, cyclones, and seasonal variability.
