# Multi-Temporal Analysis of Vegetation Dynamics, Land Use Change, and Surface Water Patterns in the Sundarbans Delta (2015–2025)

## Overview

This project presents a multi-temporal Earth Observation analysis of the Sundarbans Delta, covering the India–Bangladesh region, from 2015 to 2025.

The study uses multi-sensor satellite remote sensing and GIS techniques to investigate long-term changes in:

- Vegetation dynamics using the Normalized Difference Vegetation Index (NDVI)
- Surface water dynamics using the Modified Normalized Difference Water Index (MNDWI)
- Land Surface Temperature (LST)
- Spatial changes between 2015 and 2025
- Annual temporal trends from 2015 to 2025

The analysis was implemented primarily using Google Earth Engine (GEE), with GIS and Python-based processing used for visualization, analysis, and animation generation.

---

## Study Area

The study focuses on the Sundarbans Delta, one of the world's largest mangrove ecosystems, extending across India and Bangladesh.

The region is characterized by:

- Extensive mangrove forests
- Tidal rivers and creeks
- Coastal and estuarine environments
- Mudflats and wetlands
- High sensitivity to climatic and hydrological changes

The Sundarbans was selected because of its ecological importance and its dynamic response to vegetation, water, and thermal changes.

---

## Objectives

The major objectives of this project are:

1. To analyze vegetation dynamics in the Sundarbans Delta from 2015 to 2025 using NDVI.
2. To analyze annual surface water variability using MNDWI.
3. To investigate spatial and temporal variations in Land Surface Temperature.
4. To identify vegetation gain and loss between 2015 and 2025.
5. To identify surface water gain and loss between 2015 and 2025.
6. To identify areas of surface cooling and warming between 2015 and 2025.
7. To visualize environmental changes through multi-temporal maps and animations.
8. To demonstrate the application of Google Earth Engine and GIS for long-term environmental monitoring.

---

## Data and Satellite Imagery

### Landsat 8

Landsat 8 Collection 2 Level 2 data were used for the analysis.

Dataset:

`LANDSAT/LC08/C02/T1_L2`

The Landsat imagery was used to derive:

- NDVI
- MNDWI
- Brightness Temperature
- Land Surface Temperature

The analysis was performed using annual median composites after cloud masking.

---

## Methodology

The overall workflow is:

```text
Sundarbans Study Area
        ↓
Landsat 8 Collection 2 Level 2
        ↓
Cloud Masking
        ↓
Surface Reflectance Scaling
        ↓
Annual Median Composite
        ↓
 ┌────────────┬──────────────┬─────────────┐
 ↓            ↓              ↓
 NDVI        MNDWI           LST
 ↓            ↓              ↓
Vegetation   Surface         Thermal
Dynamics     Water Dynamics  Dynamics
 ↓            ↓              ↓
Time Series  Time Series     Time Series
 ↓            ↓              ↓
Change Map   Change Map      Change Map
 ↓            ↓              ↓
Gain/Loss    Water Gain/Loss Cooling/
Analysis     Analysis        Warming
        ↓
Multi-Temporal Interpretation
        ↓
2015–2025 Animations
