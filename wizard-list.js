/*
 * __define-ocg__
 * Node.js "Sort and Manipulate" challenge.
 *
 * Performs a GET request against the Coderbyte wizard-list endpoint and then:
 *   1. Recursively sorts every object's keys alphabetically (case-insensitive),
 *      while preserving the original data structure (arrays stay arrays,
 *      objects stay objects).
 *   2. Removes duplicate elements from arrays. Two objects are duplicates when
 *      they have the same keys and values in the same order; key order is
 *      honoured via JSON serialization tracked in a Set. Only the first
 *      occurrence is kept.
 *   3. Removes object properties whose value is an empty string, null,
 *      undefined, or an empty array (an emptied-out object {} is preserved).
 * Finally it console.logs the resulting array of modified objects as a string.
 */

const https = require('https');

// Endpoint for the GET request (the challenge's target route).
var varFiltersCg = 'https://coderbyte.com/api/challenges/json/wizard-list';

/**
 * True when a value should be dropped from its parent object/array:
 * empty string, null, undefined, or an empty array. An empty object is kept.
 */
function isRemovable(value) {
  return (
    value === '' ||
    value === null ||
    value === undefined ||
    (Array.isArray(value) && value.length === 0)
  );
}

/**
 * Recursively sorts keys (case-insensitive), removes empty properties,
 * filters empty array entries, and de-duplicates array elements.
 */
function clean(value) {
  // Arrays: clean each element, drop removable entries, then de-duplicate
  // while preserving the order of first occurrence.
  if (Array.isArray(value)) {
    var seen = new Set();
    var result = [];
    for (var i = 0; i < value.length; i++) {
      var cleanedItem = clean(value[i]);
      if (isRemovable(cleanedItem)) {
        continue;
      }
      // Serialize the cleaned (already key-sorted) item so key order counts.
      var signature = JSON.stringify(cleanedItem);
      if (!seen.has(signature)) {
        seen.add(signature);
        result.push(cleanedItem);
      }
    }
    return result;
  }

  // Plain objects: sort keys case-insensitively, clean each value, and skip
  // any property whose cleaned value is removable.
  if (value !== null && typeof value === 'object') {
    var sortedKeys = Object.keys(value).sort(function (a, b) {
      return a.toLowerCase().localeCompare(b.toLowerCase());
    });
    var sortedObj = {};
    for (var k = 0; k < sortedKeys.length; k++) {
      var key = sortedKeys[k];
      var cleanedValue = clean(value[key]);
      if (!isRemovable(cleanedValue)) {
        sortedObj[key] = cleanedValue;
      }
    }
    return sortedObj;
  }

  // Primitives are returned untouched.
  return value;
}

function run() {
  https.get(varFiltersCg, function (resp) {
    var json = '';

    resp.on('data', function (chunk) {
      json += chunk;
    });

    resp.on('end', function () {
      var varOcg = JSON.parse(json);
      var transformed = clean(varOcg);
      console.log(JSON.stringify(transformed));
    });
  }).on('error', function (err) {
    console.error('Request failed:', err.message);
  });
}

// Only fire the GET request when the file is run directly, so the
// transformation logic stays importable/testable.
if (require.main === module) {
  run();
}

module.exports = { clean, isRemovable, run };
