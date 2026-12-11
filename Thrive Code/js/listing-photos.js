/* Photos shared by the marketplace, seller shops and seller dashboard. */
(function () {
  'use strict';

  // These example files are separate from the photos used by the static sample listings.
  var categoryPhotos = {
    'Furniture': ['wooden-chair-example', 'side-table-example'],
    'Home and kitchen': ['kettle-example', 'pans-example'],
    'Clothing': ['coats-example', 'clothing-rack-example'],
    'Books': ['boxed-books-example', 'book-stack-example', 'packing-books-example', 'book-spines-example'],
    'Garden': ['garden-plant-example', 'flower-pots-example'],
    'Bikes and toys': ['street-bike-example', 'wooden-blocks-example'],
    'Marketplace': ['yarn-example']
  };

  var itemPhotos = {
    'oak coffee table': 'coffee-table',
    'solid oak coffee table': 'coffee-table',
    'kids balance bike': 'balance-bike',
    'crime and thriller paperbacks': 'thriller-paperbacks',
    'ceramic plant pots (set of 3)': 'ceramic-pots',
    'vintage wool blanket': 'wool-blanket'
  };

  // Browser-saved listings may still use the previous category label.
  function normalizeCategory(category) {
    return category === 'Wellbeing and hobbies' || category === 'Hobbies and fitness'
      ? 'Marketplace' : category;
  }

  function album(item) {
    var photos = Array.isArray(item.photos) ? item.photos.filter(Boolean) : [];
    return photos.length ? photos : item.photo ? [item.photo] : [];
  }

  function storedListings(key) {
    try {
      var records = JSON.parse(localStorage.getItem(key));
      return Array.isArray(records) ? records.filter(Boolean) : [];
    } catch (e) {
      return [];
    }
  }

  function chooseExamples() {
    var listings = storedListings('tt-market-mine').concat(storedListings('tt-seller-listings'));
    var assigned = new Map();
    var used = new Set();

    function assign(item, choices) {
      if (assigned.has(item.id)) { return; }
      var file = choices.find(function (candidate) { return !used.has(candidate); });
      if (file) {
        assigned.set(item.id, 'images/market/' + file + '.jpg');
        used.add(file);
      }
    }

    // Give public listings priority. Assign specific matches before category examples.
    [listings.filter(function (item) { return !item.status || item.status === 'live'; }),
      listings.filter(function (item) { return item.status && item.status !== 'live'; })
    ].forEach(function (group) {
      group.forEach(function (item) {
        var title = (item.t || '').toLowerCase().trim().replace(/['’]/g, '').replace(/\s+/g, ' ');
        if (Object.hasOwn(itemPhotos, title)) { assign(item, [itemPhotos[title]]); }
      });
      group.forEach(function (item) {
        var category = normalizeCategory(item.c);
        var choices = Object.hasOwn(categoryPhotos, category)
          ? categoryPhotos[category] : ['donation-box', 'sorting-boxes-example'];
        assign(item, choices);
      });
    });
    return assigned;
  }

  function renderer() {
    var examples = chooseExamples();

    return function show(img, item, note, photo, alt) {
      var source = photo || album(item)[0];
      var example = item.photoFile || examples.get(item.id);

      function showNoPhoto() {
        img.onerror = null;
        img.hidden = true;
        img.removeAttribute('src');
        img.alt = '';
        note.hidden = false;
        note.textContent = 'No photo available';
      }

      function showExample() {
        if (!example) { showNoPhoto(); return; }
        note.hidden = false;
        note.textContent = 'Example photo';
        img.alt = '';
        img.hidden = false;
        img.onerror = showNoPhoto;
        img.src = example;
      }

      if (!source) { showExample(); return; }
      note.hidden = true;
      img.hidden = false;
      img.alt = alt || '';
      img.onerror = showExample;
      img.src = source;
    };
  }

  window.TTListingPhotos = { album: album, renderer: renderer, normalizeCategory: normalizeCategory };
})();
