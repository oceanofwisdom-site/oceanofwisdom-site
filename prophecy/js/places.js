/* oceanofwisdom.site · Astrology Engine · birthplaces.
   Two lists, both from open data and both searched in the visitor's browser:
   - data/cities.json: towns and cities (GeoNames, CC BY 4.0, for South Asia; city-timezones, MIT, elsewhere),
     biggest first, with old names searchable (Palghat, Trivandrum, Calicut ...);
   - data/places/in/: every other named village and locality in India (GeoNames), in small files by the first
     letters of the name, fetched only when the visitor has typed enough letters and the towns did not fill the list.
   Nothing the visitor types leaves the device: the files are fetched by name prefix only, the same for everyone. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OOWPlaces = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var BASE = '/prophecy/data/', SHOW = 10;
  var cities = null, loading = null, vIndex = null, vIndexLoading = null, vFiles = {};
  function norm(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function letters(s) { return norm(s).replace(/[^a-z]/g, ''); }
  function getJSON(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }

  function load() {
    if (cities) return Promise.resolve(cities);
    if (!loading) loading = getJSON(BASE + 'cities.json').then(function (d) {
      cities = d.rows.map(function (r) {
        var aka = r[7] ? String(r[7]).split('|') : [];
        return { city: r[0], prov: r[1], country: r[2], lat: r[3], lon: r[4], tz: r[5], aka: aka,
          key: norm(r[0] + ' ' + r[1] + ' ' + aka.join(' ')) };
      });
      return cities;
    }, function (e) { loading = null; throw e; });
    return loading;
  }
  // Towns: the name, any of its old names, or a word of its name or state starting with what was typed.
  function search(q) {
    q = norm(q.trim()); if (q.length < 2 || !cities) return [];
    var first = [], other = [];
    for (var i = 0; i < cities.length && first.length < SHOW; i++) {
      var c = cities[i];
      if (norm(c.city).indexOf(q) === 0 || c.aka.some(function (a) { return norm(a).indexOf(q) === 0; })) first.push(c);
      else if (other.length < SHOW && c.key.indexOf(' ' + q) >= 0) other.push(c);
    }
    return first.concat(other).slice(0, SHOW);
  }
  // Villages: the file for the longest prefix of what was typed that has one.
  function villages(q) {
    var k = letters(q); if (k.length < 3) return Promise.resolve([]);
    // A failed fetch (offline) is forgotten, so the lists load once the connection is back.
    if (!vIndexLoading) vIndexLoading = getJSON(BASE + 'places/in/index.json').then(function (d) { vIndex = d; return d; }, function (e) { vIndexLoading = null; throw e; });
    return vIndexLoading.then(function (I) {
      var file = null;
      for (var n = Math.min(k.length, 6); n >= 2 && !file; n--) if (I.files.indexOf(k.slice(0, n)) >= 0) file = k.slice(0, n);
      if (!file) return [];
      if (!vFiles[file]) vFiles[file] = getJSON(BASE + 'places/in/' + file + '.json').catch(function (e) { delete vFiles[file]; throw e; });
      return vFiles[file].then(function (rows) {
        var out = [];
        for (var i = 0; i < rows.length && out.length < SHOW; i++) {
          var r = rows[i]; if (letters(r[0]).indexOf(k) !== 0) continue;
          out.push({ city: r[0], prov: I.states[r[1]] || '', district: I.districts[r[1] + '.' + r[2]] || '', country: I.country,
            lat: r[3], lon: r[4], tz: I.timezone, village: true });
        }
        return out;
      });
    }).catch(function () { return []; });
  }
  function label(c) {
    return c.city + (c.district && c.district !== c.city ? ', ' + c.district + ' district' : '') + (c.prov && c.prov !== c.city ? ', ' + c.prov : '') + ', ' + c.country;
  }
  return { load: load, search: search, villages: villages, label: label, norm: norm, get list() { return cities; }, SHOW: SHOW };
});
