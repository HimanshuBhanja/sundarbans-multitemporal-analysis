# Multi-Temporal Analysis of Vegetation Dynamics, Land Use Change, and Surface Water Patterns in the Sundarbans Delta (India & Bangladesh) from 2015 to 2025 using Landsat and Sentinel-2 Satellite Imagery and Multi-Sensor Remote Sensing and GIS

## Project Overview
This repository is a research-oriented framework for an Earth Observation and GIS study focused on multi-temporal environmental change in the Sundarbans Delta. It is designed for reproducible workflow organization, documentation, and result archival.

## Study Area
Sundarbans Delta, India and Bangladesh.

## Study Period
2015–2025.

## Objectives
- Quantify vegetation dynamics over time.
- Assess surface-water pattern changes.
- Analyze land-surface-temperature (LST) variability and thermal shifts.
- Integrate multi-sensor remote sensing outputs into GIS-ready products.

## Research Questions
- How has vegetation condition changed between 2015 and 2025?
- Where are persistent or emerging surface-water gain/loss zones?
- What cooling/warming patterns are visible over the study period?
- How do vegetation, water, and temperature signals co-vary spatially and temporally?

## Datasets and Satellite Missions
- **Landsat Collection** (for long-term multispectral and thermal observations).
- **Sentinel-2** (for higher spatial-detail multispectral analysis).
- Optional supporting GIS layers (administrative boundaries, coastlines, masks) to be documented when finalized.

> Placeholder: Add exact product IDs, bands, temporal filters, cloud thresholds, and versioning used in final processing.

## Methodology / Workflow

```mermaid
flowchart LR
    A[Satellite Data] --> B[Preprocessing]
    B --> C[Annual Composites]
    C --> D[NDVI / MNDWI / LST]
    D --> E[Temporal Analysis]
    E --> F[Change Detection]
    F --> G[GIS Visualization]
    G --> H[Animation]
    H --> I[Environmental Interpretation]
```

### NDVI Methodology (Vegetation Dynamics)
- Compute NDVI from red and near-infrared bands:
  - `NDVI = (NIR - Red) / (NIR + Red)`
- Build annual or seasonal composites.
- Compare inter-annual NDVI surfaces for trend and change mapping.

### MNDWI Methodology (Surface-Water Dynamics)
- Compute MNDWI using green and shortwave infrared bands:
  - `MNDWI = (Green - SWIR) / (Green + SWIR)`
- Apply thresholding/classification workflow for water delineation.
- Generate annual water extent and gain/loss transitions.

### LST Methodology (Land-Surface-Temperature Analysis)
- Derive LST from thermal bands (sensor-specific workflow and conversion steps).
- Produce annual/seasonal LST composites.
- Analyze temperature anomalies and thermal gradients.

### Temporal Trend Analysis
- Build per-year indicator stacks (NDVI, MNDWI, LST).
- Perform temporal profiling and trend estimation at pixel/zone scale.

### Change Detection
- Compare baseline and target periods using consistent preprocessing and masks.
- Produce change classes and transition summaries.

### Vegetation Gain/Loss Analysis
- Delineate net positive and negative NDVI change classes.
- Summarize area transitions by management/administrative units (placeholder).

### Water Gain/Loss Analysis
- Identify persistent, lost, and newly observed water areas from MNDWI-derived classes.
- Summarize areal transitions over time (placeholder).

### Cooling/Warming Analysis
- Map negative/positive LST shifts across analysis intervals.
- Flag hotspots/coolspots for interpretation with land-use context.

## GIS Mapping Workflow (QGIS / ArcGIS Pro)
1. Import exported rasters/vector summaries.
2. Reproject and standardize symbology.
3. Prepare publication-quality thematic layouts.
4. Export maps for reports/presentations.

## Google Earth Engine Workflow
1. Define AOI and date filters.
2. Load and preprocess Landsat/Sentinel-2 imagery.
3. Compute NDVI, MNDWI, and LST layers.
4. Generate annual composites and trend products.
5. Export outputs for GIS cartography and result archiving.

## Results (Placeholders)
Final outputs will be added after analysis completion:
- **Maps:** `Results/NDVI`, `Results/MNDWI`, `Results/LST`, `Results/Change_Detection`
- **Animations/GIFs:** `Animations/NDVI`, `Animations/MNDWI`, `Animations/LST`
- **Tables/CSVs:** `Tables/`

> Placeholder: Add final map captions, statistical tables, figure references, and interpretation notes.

## Data Management Note (Large Files)
Large raw and intermediate geospatial rasters (e.g., GeoTIFF) should **not** be committed to GitHub.

Instead, document:
- Data source URLs and access dates.
- Processing workflow steps and parameter choices.
- File naming conventions (example):
  - `{sensor}_{index}_{year}_{region}_{version}.tif`
  - `S2_NDVI_2019_Sundarbans_v01.tif`

## Limitations
- This repository currently provides a structured framework and placeholders.
- Analysis outputs, quantitative metrics, and interpreted findings will be added after validated processing.

## Future Scope
- Integrate additional sensors or climate variables.
- Add uncertainty/sensitivity analysis.
- Extend period and improve change-model robustness.

## Technologies / Tools Used
- Google Earth Engine
- QGIS
- ArcGIS Pro
- Remote sensing and GIS analytical workflows

## Citation
If you use this repository structure or later analysis outputs, cite as:

> Placeholder citation to be added by project author.
