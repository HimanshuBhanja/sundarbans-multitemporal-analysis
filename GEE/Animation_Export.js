var roi = ee.FeatureCollection("projects/rich-tine-468309-b6/assets/Sunderban_Shapefile");

var years = ee.List.sequence(2015,2025);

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

// ======================================================
// A. NDVI ANIMATION COLLECTION — 2015 to 2025
// ======================================================

var ndviCollection = ee.ImageCollection(
  years.map(function(year){

    year = ee.Number(year);

    var ndvi = getAnnualNDVI(year);

    return ndvi.visualize({
      min: -0.4,
      max: 0.86,
      palette: [
        'red',
        'yellow',
        'green'
      ]
    })
    .set('year', year)
    .set(
      'system:time_start',
      ee.Date.fromYMD(year,1,1).millis()
    );

  })
);

print('NDVI Animation Collection', ndviCollection);

// ======================================================
// B. NDVI ANIMATION PREVIEW
// ======================================================

var gifParams = {
  region: roi.geometry(),
  dimensions: 700,
  framesPerSecond: 1,
  crs: 'EPSG:4326'
};

print(
  ui.Thumbnail(
    ndviCollection,
    gifParams
  )
);

print(
  'NDVI GIF URL',
  ndviCollection.getVideoThumbURL({
    region: roi.geometry(),
    dimensions: 1000,
    framesPerSecond: 1,
    crs: 'EPSG:4326',
    format: 'gif'
  })
);

// ======================================================
// C. NDVI ANNUAL GEOTIFF EXPORT — 2015 to 2025
// ======================================================

for (var year = 2015; year <= 2025; year++) {

  Export.image.toDrive({
    image: getAnnualNDVI(year),
    description: 'NDVI_' + year,
    folder: 'Sundarbans_NDVI',
    region: roi.geometry(),
    scale: 30,
    maxPixels: 1e13
  });

}

// ======================================================
// D. MNDWI ANIMATION COLLECTION — 2015 to 2025
// ======================================================

var mndwiCollection = ee.ImageCollection(
  years.map(function(year) {

    year = ee.Number(year);

    var mndwi = getAnnualMNDWI(year);

    return mndwi.visualize({
      min: -0.5,
      max: 0.5,
      palette: [
        'brown',
        'yellow',
        'blue'
      ]
    })
    .set('year', year)
    .set(
      'system:time_start',
      ee.Date.fromYMD(year, 1, 1).millis()
    );

  })
);

print('MNDWI Animation Collection', mndwiCollection);

// ======================================================
// E. MNDWI ANIMATION PREVIEW
// ======================================================

var mndwiGifParams = {
  region: roi.geometry(),
  dimensions: 700,
  framesPerSecond: 1,
  crs: 'EPSG:4326'
};

print(
  ui.Thumbnail(
    mndwiCollection,
    mndwiGifParams
  )
);

// ======================================================
// F. MNDWI ANNUAL GEOTIFF EXPORT — 2015 to 2025
// ======================================================

for (var year = 2015; year <= 2025; year++) {

  Export.image.toDrive({
    image: getAnnualMNDWI(year),
    description: 'MNDWI_' + year,
    folder: 'Sundarbans_MNDWI',
    region: roi.geometry(),
    scale: 30,
    maxPixels: 1e13
  });

}

// ======================================================
// LST ANIMATION COLLECTION — 2015 to 2025 (same structure, calc unchanged)
// ======================================================

var lstCollection = ee.ImageCollection(
  years.map(function(year) {

    year = ee.Number(year);

    var lst = getAnnualLST(year);

    return lst.visualize({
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
    })
    .set('year', year)
    .set(
      'system:time_start',
      ee.Date.fromYMD(year, 1, 1).millis()
    );

  })
);

print('LST Animation Collection', lstCollection);

// ======================================================
// LST ANIMATION PREVIEW
// ======================================================

var lstGifParams = {
  region: roi.geometry(),
  dimensions: 700,
  framesPerSecond: 1,
  crs: 'EPSG:4326'
};

print(
  ui.Thumbnail(
    lstCollection,
    lstGifParams
  )
);

// ======================================================
// G. LST ANNUAL GEOTIFF EXPORT — 2015 to 2025
// ======================================================

for (var year = 2015; year <= 2025; year++) {

  Export.image.toDrive({
    image: getAnnualLST(year),
    description: 'LST_' + year,
    folder: 'Sundarbans_LST',
    region: roi.geometry(),
    scale: 30,
    maxPixels: 1e13,
    fileFormat: 'GeoTIFF'
  });

}