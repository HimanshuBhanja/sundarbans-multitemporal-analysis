var roi = ee.FeatureCollection("projects/rich-tine-468309-b6/assets/Sunderban_Shapefile");

Map.centerObject(roi, 8);
Map.addLayer(roi, {}, 'Sundarbans Boundary');

function maskL8(image) {

  var qa = image.select('QA_PIXEL');

  var mask = qa.bitwiseAnd(1 << 3).eq(0)
    .and(qa.bitwiseAnd(1 << 4).eq(0));

  return image.updateMask(mask);
}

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

var landsat2015 = ee.ImageCollection(
  'LANDSAT/LC08/C02/T1_L2'
)
  .filterBounds(roi)
  .filterDate('2015-01-01', '2015-12-31')
  .map(maskL8)
  .map(applyScaleFactors)
  .median()
  .clip(roi);

Map.addLayer(
  landsat2015,
  {
    bands: ['SR_B4','SR_B3','SR_B2'],
    min: 7000,
    max: 15000
  },
  'Cloud Free 2015'
);

var ndvi2015 = landsat2015.normalizedDifference(
  ['SR_B5', 'SR_B4']
).rename('NDVI');

Map.addLayer(
  ndvi2015,
  {
    min: -0.4,
    max: 0.86,
    palette: [
      'red',
      'yellow',
      'green'
    ]
  },
  'NDVI 2015'
);

print(
  'NDVI Statistics',
  ndvi2015.reduceRegion({
    reducer: ee.Reducer.minMax(),
    geometry: roi,
    scale: 30,
    maxPixels: 1e13
  })
);

var ndviStats2015 = ndvi2015.reduceRegion({
  reducer: ee.Reducer.mean(),
  geometry: roi,
  scale:30,
  maxPixels:1e13
});

print('Mean NDVI 2015', ndviStats2015);

function getAnnualNDVI(year) {

  var start = ee.Date.fromYMD(year,1,1);
  var end = start.advance(1,'year');

  var image = ee.ImageCollection(
    'LANDSAT/LC08/C02/T1_L2'
  )
    .filterBounds(roi)
    .filterDate(start,end)
    .map(maskL8)
    .map(applyScaleFactors)
    .median()
    .clip(roi);

  var ndvi = image
    .normalizedDifference(['SR_B5','SR_B4'])
    .rename('NDVI');

  return ndvi;
}

var ndvi2020 = getAnnualNDVI(2020);

var ndvi2025 = getAnnualNDVI(2025);

Map.addLayer(
  ndvi2020,
  {
    min:-0.4,
    max:0.86,
    palette:['red','yellow','green']
  },
  'NDVI 2020'
);

Map.addLayer(
  ndvi2025,
  {
    min:-0.4,
    max:0.86,
    palette:['red','yellow','green']
  },
  'NDVI 2025'
);

var years = ee.List.sequence(2015,2025);

var ndviTable = ee.FeatureCollection(

  years.map(function(year){

    year = ee.Number(year);

    var ndvi = getAnnualNDVI(year);

    var meanNDVI = ndvi.reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: roi,
      scale:30,
      maxPixels:1e13
    });

    return ee.Feature(null,{
      'Year':year,
      'Mean_NDVI':meanNDVI.get('NDVI')
    });

  })

);

print('NDVI Time Series',ndviTable);

var chart = ui.Chart.feature.byFeature(
  ndviTable,
  'Year',
  'Mean_NDVI'
)
.setChartType('LineChart')
.setOptions({
  title:'Mean NDVI Trend (2015-2025)',
  hAxis:{title:'Year'},
  vAxis:{title:'Mean NDVI'},
  lineWidth:3,
  pointSize:6
});

print(chart);

var ndviChange = ndvi2025
  .subtract(ndvi2015)
  .rename('NDVI_Change');

Map.addLayer(
  ndviChange,
  {
    min:-0.3,
    max:0.3,
    palette:['red','yellow','green']
  },
  'NDVI Change (2025-2015)'
);

var gain = ndviChange.gt(0.05);

var loss = ndviChange.lt(-0.05);

var gainArea = gain
  .multiply(ee.Image.pixelArea())
  .reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: roi,
    scale:30,
    maxPixels:1e13
  });

print('Vegetation Gain Area (m²)', gainArea);

var lossArea = loss
  .multiply(ee.Image.pixelArea())
  .reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: roi,
    scale:30,
    maxPixels:1e13
  });

print('Vegetation Loss Area (m²)', lossArea);

function getAnnualMNDWI(year) {

  var start = ee.Date.fromYMD(year,1,1);
  var end = start.advance(1,'year');

  var image = ee.ImageCollection(
    'LANDSAT/LC08/C02/T1_L2'
  )
    .filterBounds(roi)
    .filterDate(start,end)
    .map(maskL8)
    .map(applyScaleFactors)
    .median()
    .clip(roi);

  var mndwi = image
    .normalizedDifference(['SR_B3','SR_B6'])
    .rename('MNDWI');

  return mndwi;
}

var mndwi2015 = getAnnualMNDWI(2015);

Map.addLayer(
  mndwi2015,
  {
    min:-0.5,
    max:0.5,
    palette:['brown','yellow','blue']
  },
  'MNDWI 2015'
);

var water2015 = mndwi2015.gt(0);

var waterArea2015 = water2015
  .multiply(ee.Image.pixelArea())
  .reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: roi,
    scale:30,
    maxPixels:1e13
  });

print('Water Area 2015 (m²)', waterArea2015);

var waterTable = ee.FeatureCollection(

  years.map(function(year){

    year = ee.Number(year);

    var mndwi = getAnnualMNDWI(year);

    var waterMask = mndwi.gt(0);

    var area = waterMask
      .multiply(ee.Image.pixelArea())
      .reduceRegion({
        reducer: ee.Reducer.sum(),
        geometry: roi,
        scale:30,
        maxPixels:1e13
      });

    return ee.Feature(null,{
      'Year':year,
      'Water_Area_km2':
      ee.Number(area.get('MNDWI'))
        .divide(1000000)
    });

  })

);

print('Surface Water Time Series',waterTable);

var waterChart = ui.Chart.feature.byFeature(
  waterTable,
  'Year',
  'Water_Area_km2'
)
.setChartType('LineChart')
.setOptions({
  title: 'Surface Water Area Trend (2015-2025)',
  hAxis: {
    title: 'Year'
  },
  vAxis: {
    title: 'Water Area (km²)'
  },
  lineWidth: 3,
  pointSize: 6
});

print(waterChart);

var mndwi2015 = getAnnualMNDWI(2015);
var mndwi2025 = getAnnualMNDWI(2025);

var waterChange = mndwi2025
  .subtract(mndwi2015)
  .rename('Water_Change');

Map.addLayer(
  waterChange,
  {
    min: -0.5,
    max: 0.5,
    palette: ['red','yellow','blue']
  },
  'Water Change 2025-2015'
);

var water2015 = mndwi2015.gt(0);
var water2025 = mndwi2025.gt(0);

// Water Gain
var waterGain = water2025.and(water2015.not());

// Water Loss
var waterLoss = water2015.and(water2025.not());

var gainArea = waterGain
  .multiply(ee.Image.pixelArea())
  .reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: roi,
    scale: 30,
    maxPixels: 1e13
  });
  
var lossArea = waterLoss
  .multiply(ee.Image.pixelArea())
  .reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: roi,
    scale: 30,
    maxPixels: 1e13
  });
  
print(
  'Water Gain Area (km²)',
  ee.Number(gainArea.get('MNDWI'))
    .divide(1000000)
);

print(
  'Water Loss Area (km²)',
  ee.Number(lossArea.get('MNDWI'))
    .divide(1000000)
);

function getAnnualBT(year) {

  var start = ee.Date.fromYMD(year,1,1);
  var end = start.advance(1,'year');

  var image = ee.ImageCollection(
    'LANDSAT/LC08/C02/T1_L2'
  )
    .filterBounds(roi)
    .filterDate(start,end)
    .map(maskL8)
    .median()
    .clip(roi);

  // Thermal Band 10
  var bt = image.select('ST_B10')
    .multiply(0.00341802)
    .add(149.0)
    .subtract(273.15)
    .rename('BT');

  return bt;
}

var bt2015 = getAnnualBT(2015);

Map.addLayer(
  bt2015,
  {
    min: 20,
    max: 35,
    palette: [
      'blue',
      'cyan',
      'green',
      'yellow',
      'red'
    ]
  },
  'BT 2015'
);

function getEmissivity(year) {

  var ndvi = getAnnualNDVI(year);

  var pv = ndvi.subtract(0.2)
    .divide(0.5 - 0.2)
    .pow(2)
    .rename('Pv');

  pv = pv.clamp(0,1);

  var emissivity = pv
    .multiply(0.004)
    .add(0.986)
    .rename('Emissivity');

  return emissivity;
}

var emissivity2015 = getEmissivity(2015);

Map.addLayer(
  emissivity2015,
  {
    min: 0.986,
    max: 0.990,
    palette: [
      'blue',
      'green',
      'yellow',
      'red'
    ]
  },
  'Emissivity 2015'
);

function getAnnualLST(year) {

  var bt = getAnnualBT(year);

  var emissivity = getEmissivity(year);

  var lst = bt.expression(
    '(BT / (1 + (0.00115 * BT / 1.4388) * log(EP)))', {
      'BT': bt,
      'EP': emissivity
    }
  ).rename('LST');

  return lst;
}

var lst2015 = getAnnualLST(2015);

Map.addLayer(
  lst2015,
  {
    min: 24,
    max: 36,
    palette: [
      'blue',
      'cyan',
      'green',
      'yellow',
      'orange',
      'red'
    ]
  },
  'LST 2015'
);

var lst2015 = getAnnualLST(2015);

var meanLST = lst2015.reduceRegion({
  reducer: ee.Reducer.mean(),
  geometry: roi,
  scale: 30,
  maxPixels: 1e13
});

print('Mean LST 2015 (°C)', meanLST);

var lstTable = ee.FeatureCollection(
  years.map(function(year){

    year = ee.Number(year);

    var lst = getAnnualLST(year);

    var meanLST = lst.reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: roi,
      scale: 30,
      maxPixels: 1e13
    });

    return ee.Feature(null,{
      'Year': year,
      'Mean_LST':
      meanLST.get('LST')
    });

  })
);

print('LST Time Series', lstTable);

var lstChart = ui.Chart.feature.byFeature(
  lstTable,
  'Year',
  'Mean_LST'
)
.setChartType('LineChart')
.setOptions({
  title: 'Mean LST Trend (2015-2025)',
  hAxis: {title: 'Year'},
  vAxis: {title: 'LST (°C)'},
  lineWidth: 3,
  pointSize: 6
});

print(lstChart);

var lst2015 = getAnnualLST(2015);
var lst2025 = getAnnualLST(2025);

var lstChange = lst2025
  .subtract(lst2015)
  .rename('LST_Change');

Map.addLayer(
  lstChange,
  {
    min: -3,
    max: 3,
    palette: [
      'blue',
      'white',
      'red'
    ]
  },
  'LST Change 2025-2015'
);

var coolingArea = lstChange.lt(0)
  .multiply(ee.Image.pixelArea())
  .reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: roi,
    scale: 30,
    maxPixels: 1e13
  });

var warmingArea = lstChange.gt(0)
  .multiply(ee.Image.pixelArea())
  .reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: roi,
    scale: 30,
    maxPixels: 1e13
  });
  
print(
  'Cooling Area (km²)',
  ee.Number(coolingArea.get('LST_Change'))
    .divide(1e6)
);

print(
  'Warming Area (km²)',
  ee.Number(warmingArea.get('LST_Change'))
    .divide(1e6)
);

var finalTable = ee.FeatureCollection([

  ee.Feature(null, {
    Year: 2015,
    NDVI: 0.5934,
    Water: 617.22,
    LST: 28.37
  }),

  ee.Feature(null, {
    Year: 2016,
    NDVI: 0.5766,
    Water: 641.48,
    LST: 27.19
  }),

  ee.Feature(null, {
    Year: 2017,
    NDVI: 0.5992,
    Water: 597.62,
    LST: 26.85
  }),

  ee.Feature(null, {
    Year: 2018,
    NDVI: 0.5921,
    Water: 608.67,
    LST: 28.23
  }),

  ee.Feature(null, {
    Year: 2019,
    NDVI: 0.5957,
    Water: 576.80,
    LST: 29.24
  }),

  ee.Feature(null, {
    Year: 2020,
    NDVI: 0.5972,
    Water: 581.76,
    LST: 26.18
  }),

  ee.Feature(null, {
    Year: 2021,
    NDVI: 0.5959,
    Water: 647.85,
    LST: 27.34
  }),

  ee.Feature(null, {
    Year: 2022,
    NDVI: 0.6346,
    Water: 608.24,
    LST: 28.12
  }),

  ee.Feature(null, {
    Year: 2023,
    NDVI: 0.5784,
    Water: 743.06,
    LST: 28.18
  }),

  ee.Feature(null, {
    Year: 2024,
    NDVI: 0.6044,
    Water: 610.02,
    LST: 28.31
  }),

  ee.Feature(null, {
    Year: 2025,
    NDVI: 0.6148,
    Water: 654.29,
    LST: 27.67
  })

]);

Export.table.toDrive({
  collection: finalTable,
  description: 'Sundarbans_NDVI_Water_LST_2015_2025',
  fileFormat: 'CSV'
});