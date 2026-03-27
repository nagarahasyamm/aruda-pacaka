import { useState, useEffect } from 'react';
import * as Astronomy from 'astronomy-engine';
import {
  RASHI_NAMES,
  RASHI_LORDS,
  ALL_DASHAS,
  SHORT_MAP,
  PACAKADI_MATRIX,
  ROLE_STYLES,
  RASHI_DRISHTI,
  SOUTH_INDIAN_LAYOUT,
  formatDeg,
  getLahiriAyanamsa,
  getRahuLongitude,
  getAscendant,
  getD9Rasi,
  calculateAllArudhas,
  determineAllRoles,
  getHighestPriorityRole,
  calculateDashaTimelines
} from './utils/astrology';

const RASI_SHORT = ["Ari","Tau","Gem","Can","Leo","Vir","Lib","Sco","Sag","Cap","Aqu","Pis"];

function RasiGrid({ prefix, contents, highlightAl, highlightSatru, d9_12H, isD9, centerContent }) {
  return (
    <div className="grid grid-cols-4 grid-rows-4 w-full aspect-square border border-slate-300 bg-white mx-auto text-base font-medium relative">
      {SOUTH_INDIAN_LAYOUT.map((rasiIdx, i) => {
        if (rasiIdx === null) {
          if (i === 5) return centerContent;
          return null;
        }
        const cornerClass = i===0 ? 'rounded-tl' : i===3 ? 'rounded-tr' : i===12 ? 'rounded-bl' : i===15 ? 'rounded-br' : '';
        const isAl = !isD9 && highlightAl === rasiIdx;
        const isSatru = !isD9 && highlightSatru === rasiIdx;
        const isD9_12H = isD9 && d9_12H === rasiIdx;
        return (
          <div
            key={`${prefix}-${rasiIdx}`}
            className={`rasi-box ${cornerClass} ${isAl ? 'al-highlight' : ''} ${isSatru || isD9_12H ? 'satru-highlight' : ''}`}
          >
            <span className="absolute top-1 left-1 text-[10px] text-slate-400">{RASI_SHORT[rasiIdx]}</span>
            {(contents[rasiIdx] || []).map((item, idx) => (
              <div key={idx} className="flex flex-col items-center leading-none mx-1 my-1">
                <span className={`${item.color} text-sm`}>{item.label}</span>
                {item.degree && <span className="text-[9px] text-slate-500">{item.degree}</span>}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function App() {
  const [formData, setFormData] = useState({
    name: 'Native Chart',
    locationSearch: '',
    lat: 17.3833,
    lon: 78.4667,
    tz: 5.5,
    date: '1960-09-01',
    time: '15:25:00',
    baseSign: 'auto',
    dashaSystem: 'auto'
  });

  const [error, setError] = useState('');
  const [results, setResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchStatus, setSearchStatus] = useState('');
  const [activeTab, setActiveTab] = useState('app');
  const [showArudhas, setShowArudhas] = useState(false);
  const [showD9, setShowD9] = useState(false);
  const [dashaFilters, setDashaFilters] = useState({ satru: true, vedhaka: false, pacaka: false, bodhaka: false, karaka: false, acchadana: false, extreme: true });
  const [relPlanet, setRelPlanet] = useState('Sun');
  const [relCheckedRoles, setRelCheckedRoles] = useState({ pacaka: true, bodhaka: true, karaka: true, vedhaka: true, satru: true, acchadana: true });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const searchLocation = async () => {
    const query = formData.locationSearch.trim();
    if (!query) return;
    setIsSearching(true);
    setSearchStatus('⏳');
    setError('');
    try {
      const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`);
      if (!geoRes.ok) throw new Error("Failed to fetch location data");
      const geoData = await geoRes.json();
      if (geoData.length === 0) throw new Error("Location not found. Try a more specific city name.");
      const lat = parseFloat(geoData[0].lat);
      const lon = parseFloat(geoData[0].lon);
      setFormData(prev => ({
        ...prev,
        lat: lat.toFixed(4),
        lon: lon.toFixed(4),
        name: prev.name === "Native Chart" ? (geoData[0].name || query) : prev.name
      }));
      const tzRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&timezone=auto`);
      if (tzRes.ok) {
        const tzData = await tzRes.json();
        if (tzData.utc_offset_seconds !== undefined) {
          setFormData(prev => ({ ...prev, tz: tzData.utc_offset_seconds / 3600 }));
        }
      }
      setSearchStatus('✓');
      setTimeout(() => { setSearchStatus(''); setIsSearching(false); }, 2000);
    } catch (err) {
      setError(err.message);
      setSearchStatus('');
      setIsSearching(false);
    }
  };

  const generate = () => {
    setError('');
    try {
      const { name, date: dateStr, time: timeStr, tz: tzOffset, lat, lon, baseSign, dashaSystem } = formData;
      if (!dateStr || !timeStr || isNaN(parseFloat(tzOffset)) || isNaN(parseFloat(lat)) || isNaN(parseFloat(lon))) {
        throw new Error("Please fill out all the configuration fields correctly.");
      }

      const [year, month, day] = dateStr.split('-').map(Number);
      const [hours, minutes, seconds] = timeStr.split(':').map(Number);
      let dateObj = new Date(Date.UTC(year, month - 1, day, hours, minutes, seconds || 0));
      dateObj = new Date(dateObj.getTime() - (parseFloat(tzOffset) * 3600000));

      const time = new Astronomy.AstroTime(dateObj);
      const ayanamsa = getLahiriAyanamsa(dateObj);

      const getPlanetPos = (planetStr) => {
        const body = Astronomy.Body[planetStr];
        const ecliptic = Astronomy.Ecliptic(Astronomy.GeoVector(body, time, true));
        let siderealLon = (ecliptic.elon - ayanamsa + 360) % 360;
        return { rasi: Math.floor(siderealLon / 30), degree: siderealLon % 30, long: siderealLon };
      };

      const rahuLon = getRahuLongitude(dateObj, ayanamsa);
      const asc = getAscendant(dateObj, parseFloat(lat), parseFloat(lon), ayanamsa, Astronomy);
      const moonPos = getPlanetPos('Moon');

      const planets = {
        Sun: getPlanetPos('Sun'), Moon: moonPos,
        Mars: getPlanetPos('Mars'), Mercury: getPlanetPos('Mercury'),
        Jupiter: getPlanetPos('Jupiter'), Venus: getPlanetPos('Venus'),
        Saturn: getPlanetPos('Saturn'),
        Rahu: { rasi: Math.floor(rahuLon / 30), degree: rahuLon % 30, long: rahuLon },
        Ketu: { rasi: Math.floor(((rahuLon + 180) % 360) / 30), degree: ((rahuLon + 180) % 360) % 30, long: (rahuLon + 180) % 360 },
        Asc: asc
      };

      // 1. All Arudhas
      const allArudhas = calculateAllArudhas(asc.rasi, planets);
      let alData = { rasi: allArudhas['A1'], lord: RASHI_LORDS[allArudhas['A1']] };
      let baseLabel = "Arūḍha Lagna (AL / A1)";
      if (baseSign !== 'auto') {
        const rasiIdx = parseInt(baseSign, 10);
        alData = { rasi: rasiIdx, lord: RASHI_LORDS[rasiIdx] };
        baseLabel = `Selected Base (${RASHI_NAMES[rasiIdx]})`;
      }
      const rasiArudhasMap = Array(12).fill(null).map(() => []);
      Object.entries(allArudhas).forEach(([key, rasiVal]) => {
        const label = key === 'A1' ? 'AL' : key === 'A12' ? 'UL' : key;
        if (!rasiArudhasMap[rasiVal].includes(label)) rasiArudhasMap[rasiVal].push(label);
      });

      // 2. All Roles
      const allRolesMap = determineAllRoles(alData.lord, planets);

      // 3. D9 & 12H Associates
      const navamsaAsc = getD9Rasi(asc.rasi, asc.degree);
      const d9_12H = (navamsaAsc + 11) % 12;
      let d9_12H_Associates = [];
      let d9Planets = {};
      Object.keys(planets).forEach(p => {
        if (p !== 'Asc') {
          const d9Rasi = getD9Rasi(planets[p].rasi, planets[p].degree);
          d9Planets[p] = d9Rasi;
          if (d9Rasi === d9_12H || RASHI_DRISHTI[d9Rasi].includes(d9_12H)) {
            d9_12H_Associates.push(p);
          }
        }
      });
      d9Planets['Asc'] = navamsaAsc;

      // 4. Conditional Dasha Applicability
      const d12Asc = (asc.rasi + Math.floor(asc.degree / 2.5)) % 12;
      const moonPhase = (moonPos.long - planets.Sun.long + 360) % 360;
      const isShukla = moonPhase < 180;
      const localHour = (dateObj.getUTCHours() + parseFloat(tzOffset)) % 24;
      const isDay = localHour >= 6 && localHour < 18;
      const ascEven = asc.rasi % 2 === 1;
      const firstHalf = asc.degree < 15;
      const isSunHora = (!ascEven && firstHalf) || (ascEven && !firstHalf);
      const isMoonHora = !isSunHora;

      let applicableKeys = ['vimshottari', 'vimshottari_kshema', 'vimshottari_utpanna', 'vimshottari_adhana'];
      const ascLord = RASHI_LORDS[asc.rasi];
      const ascLordPos = planets[ascLord].rasi;
      const seventhLord = RASHI_LORDS[(asc.rasi + 6) % 12];
      const seventhLordPos = planets[seventhLord].rasi;
      const tenthLord = RASHI_LORDS[(asc.rasi + 9) % 12];

      if (ascLordPos === (asc.rasi + 6) % 12 || seventhLordPos === asc.rasi) applicableKeys.push('dwisaptati');
      if (planets[tenthLord].rasi === (asc.rasi + 9) % 12) applicableKeys.push('chaturashiti');
      if (navamsaAsc === 1 || navamsaAsc === 6) applicableKeys.push('dwadashottari');
      if (asc.rasi === navamsaAsc) applicableKeys.push('shatabdika');
      if ((!isShukla && isMoonHora) || (isShukla && isSunHora)) applicableKeys.push('shadsottari');
      if (asc.rasi === 3 && d12Asc === 3) applicableKeys.push('panchottari');
      if (planets.Sun.rasi === asc.rasi) applicableKeys.push('shastihayani');
      if ((isDay && !isShukla) || (!isDay && isShukla)) applicableKeys.push('ashtottari');
      if ((isDay && isSunHora) || (!isDay && isMoonHora)) applicableKeys.push('shat_trimsha');

      let dashasToRun = [];
      let tags = [];
      if (dashaSystem === 'auto') {
        const autoKeys = applicableKeys.filter(k => !k.includes('vimshottari_'));
        dashasToRun = autoKeys.map(k => ALL_DASHAS[k]);
        tags = autoKeys.map(k => ALL_DASHAS[k].name);
      } else {
        dashasToRun = [ALL_DASHAS[dashaSystem]];
        let tagText = ALL_DASHAS[dashaSystem].name;
        tagText += applicableKeys.includes(dashaSystem) ? ' (Applicable/Universal)' : ' (Forced)';
        tags = [tagText];
      }

      // 5. Timelines
      const timelines = calculateDashaTimelines(moonPos.long, new Date(year, month - 1, day), dashasToRun, allRolesMap, d9_12H_Associates);

      // 6. D1 Chart contents
      const d1Contents = Array(12).fill(null).map(() => []);
      Object.keys(planets).forEach(p => {
        const r = planets[p].rasi;
        let color = p === 'Asc' ? 'text-indigo-700 font-bold' : 'text-slate-800 font-medium';
        if (allRolesMap[p] && allRolesMap[p].includes('satru')) color = 'text-red-600 font-bold';
        d1Contents[r].push({ label: SHORT_MAP[p], degree: p !== 'Asc' ? formatDeg(planets[p].degree) : null, color });
      });

      // 7. D9 Chart contents
      const d9Contents = Array(12).fill(null).map(() => []);
      Object.keys(d9Planets).forEach(p => {
        const r = d9Planets[p];
        let color = p === 'Asc' ? 'text-indigo-700 font-bold' : 'text-slate-800 font-medium';
        if (allRolesMap[p] && allRolesMap[p].includes('satru')) color = 'text-red-600 font-bold';
        d9Contents[r].push({ label: SHORT_MAP[p], degree: null, color });
      });

      // 8. Satru rasi for chart highlight
      const ruleLordForSatru = alData.lord === 'Rahu' ? 'Saturn' : alData.lord === 'Ketu' ? 'Mars' : alData.lord;
      const satruRasi = (planets[alData.lord].rasi + PACAKADI_MATRIX[ruleLordForSatru].satru.hs - 1) % 12;

      setResults({
        name, ascRasi: asc.rasi, alData, baseLabel,
        allRolesMap, allArudhas, rasiArudhasMap,
        d1Contents, d9Contents,
        navamsaAsc, d9_12H, d9_12H_Associates,
        satruRasi, applicableKeys, tags, timelines, planets
      });

    } catch (err) {
      setError("Processing Error: " + err.message);
      console.error(err);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { generate(); }, []);

  const fmtDate = (d) => d.toISOString().split('T')[0];

  // ---- Tab: Relationship ----
  const renderRelationshipTab = () => {
    if (!results) return null;
    const { planets } = results;
    const rules = PACAKADI_MATRIX[relPlanet];
    const lordPos = planets[relPlanet].rasi;

    const rasiContents = Array(12).fill(null).map(() => []);
    const roleHighlights = {};
    Object.keys(planets).forEach(p => {
      const r = planets[p].rasi;
      rasiContents[r].push({ label: SHORT_MAP[p], color: p === relPlanet ? 'text-indigo-700 font-bold' : 'text-slate-500', degree: null });
    });

    const detailRows = [];
    Object.keys(ROLE_STYLES).filter(role => relCheckedRoles[role]).forEach(role => {
      const hsOffset = rules[role].hs;
      const natPlanet = rules[role].nat;
      const targetRasi = (lordPos + hsOffset - 1) % 12;
      let occupants = Object.keys(planets).filter(p => p !== 'Asc' && planets[p].rasi === targetRasi);
      let activeForRole = occupants.length > 0 ? occupants : (natPlanet !== 'None' ? [natPlanet] : []);
      if (activeForRole.includes('Saturn') && !activeForRole.includes('Rahu')) activeForRole = [...activeForRole, 'Rahu'];
      if (activeForRole.includes('Mars') && !activeForRole.includes('Ketu')) activeForRole = [...activeForRole, 'Ketu'];

      const st = ROLE_STYLES[role];
      roleHighlights[targetRasi] = st;

      activeForRole.forEach(p => {
        if (p !== 'Asc') {
          const pr = planets[p]?.rasi;
          if (pr !== undefined) {
            const idx = rasiContents[pr].findIndex(item => item.label === SHORT_MAP[p]);
            if (idx !== -1) rasiContents[pr][idx] = { ...rasiContents[pr][idx], color: `${st.text} font-bold` };
          }
        }
      });

      const overrideText = occupants.length > 0 ? '(Override due to placement)' : '(Natural)';
      detailRows.push({ role, hsOffset, activeForRole, overrideText, st });
    });

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Select Reference Planet</label>
            <select value={relPlanet} onChange={e => setRelPlanet(e.target.value)} className="w-full border-slate-300 rounded border p-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition">
              {['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'].map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="bg-slate-50 p-4 rounded-md border border-slate-200">
            <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide">Toggle Roles on Chart</label>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {Object.entries(ROLE_STYLES).map(([role, st]) => (
                <label key={role} className="flex items-center space-x-2 cursor-pointer">
                  <input type="checkbox" checked={!!relCheckedRoles[role]} onChange={e => setRelCheckedRoles(prev => ({ ...prev, [role]: e.target.checked }))} className={`w-4 h-4 rounded`} />
                  <span className={`${st.text} font-semibold`}>{st.name}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-4 grid-rows-4 w-full aspect-square border border-slate-300 bg-white mx-auto text-base font-medium relative">
            {SOUTH_INDIAN_LAYOUT.map((rasiIdx, i) => {
              if (rasiIdx === null) {
                if (i === 5) return (
                  <div key="center-rel" className="center-box bg-slate-50">
                    <h4 className="font-bold text-slate-800 text-sm">{relPlanet} Base</h4>
                    <p className="text-xs text-slate-500 mt-1">Pācakādi Matrix</p>
                  </div>
                );
                return null;
              }
              const cornerClass = i===0 ? 'rounded-tl' : i===3 ? 'rounded-tr' : i===12 ? 'rounded-bl' : i===15 ? 'rounded-br' : '';
              const hs = roleHighlights[rasiIdx];
              return (
                <div key={`rel-${rasiIdx}`} className={`rasi-box ${cornerClass} ${hs ? `${hs.bg} ${hs.border}` : ''}`}>
                  <span className="absolute top-1 left-1 text-[10px] text-slate-400">{RASI_SHORT[rasiIdx]}</span>
                  {(rasiContents[rasiIdx] || []).map((item, idx) => (
                    <div key={idx} className="flex flex-col items-center leading-none mx-1 my-1">
                      <span className={`${item.color} text-sm`}>{item.label}</span>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
        <div className="lg:col-span-7 bg-slate-50 p-5 rounded-md border border-slate-200">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide mb-3 border-b border-slate-300 pb-2">Active Overrides for Selected Planet</h3>
          <div className="space-y-3 text-sm text-slate-700">
            {detailRows.length === 0 ? (
              <p className="text-xs text-slate-500 italic">Select roles above to view overrides.</p>
            ) : detailRows.map(({ role, hsOffset, activeForRole, overrideText, st }) => (
              <div key={role} className="flex justify-between items-center pb-2 border-b border-slate-100 last:border-0">
                <div>
                  <span className={`${st.bg} ${st.text} px-2 py-0.5 rounded text-xs font-bold border ${st.border}`}>{st.name}</span>
                  <span className="text-xs text-slate-500 ml-2">{hsOffset}H from {relPlanet}</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-slate-800">{activeForRole.length > 0 ? activeForRole.join(', ') : 'None'}</span>
                  <div className="text-[10px] text-slate-400">{activeForRole.length > 0 ? overrideText : ''}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // ---- Dasha Table ----
  const renderDashaTable = () => {
    if (!results) return null;
    const { timelines } = results;
    const activeFilters = Object.entries(dashaFilters).filter(([,v]) => v).map(([k]) => k);
    const rows = [];
    let dangerRows = [];

    timelines.forEach((md, mdIdx) => {
      const displayMdRole = (md.mdRole && activeFilters.includes(md.mdRole)) ? md.mdRole : null;
      const mdStyle = displayMdRole ? ROLE_STYLES[displayMdRole] : { bg: 'bg-slate-50', text: 'text-slate-800', border: 'border-slate-200' };

      rows.push(
        <tr key={`md-${mdIdx}`} className={`${mdStyle.bg} ${mdStyle.text} font-bold`}>
          <td className="py-2 px-3 border-b border-slate-200 w-1/4">{md.system}</td>
          <td className="py-2 px-3 border-b border-slate-200 text-lg">
            MD: {md.lord}
            {displayMdRole && <span className={`text-[10px] ml-2 px-1.5 py-0.5 rounded border uppercase ${mdStyle.border}`}>{ROLE_STYLES[displayMdRole].name}</span>}
          </td>
          <td className="py-2 px-3 border-b border-slate-200">{fmtDate(md.start)}</td>
          <td className="py-2 px-3 border-b border-slate-200">{fmtDate(md.end)}</td>
        </tr>
      );

      md.subPeriods.forEach((ad, adIdx) => {
        const displayAdRole = (ad.adRole && activeFilters.includes(ad.adRole)) ? ad.adRole : null;
        const adStyle = displayAdRole ? ROLE_STYLES[displayAdRole] : { bg: 'bg-transparent', text: 'text-slate-600', border: 'border-transparent', name: '' };
        const isRowExtreme = ad.extremeBoth && activeFilters.includes('extreme');

        let badge = displayAdRole
          ? <span className={`ml-2 text-[10px] px-1.5 py-0.5 rounded uppercase border ${adStyle.border} ${adStyle.bg} ${adStyle.text}`}>{adStyle.name}</span>
          : null;
        let extremeBadge = isRowExtreme
          ? <span className="ml-2 text-[10px] bg-black text-red-400 px-1.5 py-0.5 rounded uppercase font-bold animate-subtle-blink border border-red-900">VERY VERY DANGER (D9 12H MD+AD)</span>
          : null;

        const trClass = isRowExtreme ? 'bg-slate-900 text-red-400 font-bold' : displayAdRole ? adStyle.bg : '';
        const borderClass = isRowExtreme ? 'border-red-900/50' : 'border-slate-100';

        rows.push(
          <tr key={`ad-${mdIdx}-${adIdx}`} className={trClass}>
            <td className={`py-1.5 px-3 border-b ${borderClass} pl-8 text-xs opacity-60`}>&rdsh;</td>
            <td className={`py-1.5 px-3 border-b ${borderClass} ${displayAdRole ? adStyle.text : 'text-slate-600'}`}>
              AD: {ad.lord} {badge}{extremeBadge}
            </td>
            <td className={`py-1.5 px-3 border-b ${borderClass} text-xs`}>{fmtDate(ad.start)}</td>
            <td className={`py-1.5 px-3 border-b ${borderClass} text-xs`}>{fmtDate(ad.end)}</td>
          </tr>
        );

        if (isRowExtreme || displayAdRole || displayMdRole) {
          let sumClass = 'bg-slate-100 text-slate-800 border-slate-300';
          if (isRowExtreme) {
            sumClass = 'bg-black text-red-400 border-red-900 font-bold';
          } else {
            const highestRole = getHighestPriorityRole([displayMdRole, displayAdRole].filter(Boolean));
            if (highestRole) {
              const st = ROLE_STYLES[highestRole];
              sumClass = `${st.bg} ${st.text} border ${st.border}`;
            }
          }
          dangerRows.push(
            <div key={`sum-${mdIdx}-${adIdx}`} className={`flex justify-between items-center text-xs p-2 border-b last:border-b-0 rounded ${sumClass}`}>
              <span className="flex items-center gap-2">
                <strong>{md.system}</strong>: {md.lord} ({displayMdRole ? ROLE_STYLES[displayMdRole].name : '–'}) — {ad.lord} ({displayAdRole ? ROLE_STYLES[displayAdRole].name : '–'})
                {isRowExtreme && ' ⚠️'}
              </span>
              <span className="font-mono tracking-tighter">{fmtDate(ad.start)} to {fmtDate(ad.end)}</span>
            </div>
          );
        }
      });
    });

    return { rows, dangerRows };
  };

  const tableData = results ? renderDashaTable() : null;

  // ---- Tab switcher ----
  const TabBtn = ({ id, label }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`px-6 py-2 font-semibold border-b-2 transition-colors ${activeTab === id ? 'text-indigo-600 border-indigo-600' : 'text-slate-500 border-transparent hover:text-indigo-600'}`}
    >
      {label}
    </button>
  );

  return (
    <div className="bg-slate-50 text-slate-800 min-h-screen p-4 md:p-8 flex justify-center">
      <div className="w-full max-w-6xl space-y-6">
        <h1 className="text-3xl font-bold text-slate-900 text-center pb-2 tracking-tight">
          Pācakādi Śatru & Dasha Diagnostic
        </h1>

        {/* Tab Navigation */}
        <div className="flex justify-center border-b border-slate-300">
          <TabBtn id="app" label="Diagnostic Tool" />
          <TabBtn id="rel" label="Planet Relationships" />
          <TabBtn id="guide" label="How to Use" />
        </div>

        {/* Error Box */}
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-md border border-red-200 text-sm font-medium">
            {error}
          </div>
        )}

        {/* HOW TO USE GUIDE */}
        {activeTab === 'guide' && (
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 md:p-8 space-y-6 text-sm leading-relaxed max-w-4xl mx-auto">
            <h2 className="text-xl font-bold text-slate-800 border-b pb-2">User Guide & Astrological Methodology</h2>
            <div className="space-y-4">
              <section>
                <h3 className="font-bold text-slate-900 text-base">1. What is this tool?</h3>
                <p className="text-slate-600">This diagnostic tool combines precision astronomical calculations with <strong>Pācakādi Sambandha (Planetary Enmity Rules)</strong> and <strong>Sage Parashara's Conditional Dashas</strong>. It automatically identifies "Active Śatru" (danger planets) that threaten a specific Base Sign (like the Arūḍha Lagna) and extracts the exact chronological dates when these planets take control of your Dasha periods.</p>
              </section>
              <section>
                <h3 className="font-bold text-slate-900 text-base">2. Setting the Base Sign (Arūḍha Focus)</h3>
                <p className="text-slate-600">By default, the engine calculates your <strong>Arūḍha Lagna (AL / A1)</strong> and uses its ruling planet to determine the natural enemy. However, you can change the "Base Sign" dropdown to analyze different areas of life. For example, selecting the sign containing your <strong>A2</strong> will test for financial dangers, or <strong>UL (A12)</strong> for marriage dangers.</p>
              </section>
              <section>
                <h3 className="font-bold text-slate-900 text-base">3. The Override Rule (Planet Relationships Tab)</h3>
                <p className="text-slate-600">Every planet has natural roles (Pācaka, Bodhaka, Kāraka, Vedhaka, Śatru, Acchādana) mapped to specific houses. If any planet physically occupies that target house in the D1 chart, <em>the natural planet is ignored</em>, and the occupying planets become the "Active" agents for that role. You can explore this visually in the <strong>Planet Relationships</strong> tab.</p>
              </section>
              <section>
                <h3 className="font-bold text-slate-900 text-base">4. Arūḍhas on the Chart</h3>
                <p className="text-slate-600">By checking the <strong>"Show All Arūḍhas"</strong> box, the D1 chart will populate with A1 (AL) through A12 (UL). The tool applies Sage Parashara's standard exception rules (if the projection falls in the 1st or 7th from the source house, it projects to the 10th or 4th respectively). The Diagnostic Panel also lists which Arūḍhas share the Base Sign you are investigating.</p>
              </section>
              <section>
                <h3 className="font-bold text-slate-900 text-base">5. Dasha Applicability (The Asterisk *)</h3>
                <p className="text-slate-600">Sage Parashara outlined universal dashas (like Vimshottari) and highly specific <em>Conditional Dashas</em>. The engine automatically analyzes your Lagna, Navamsa Lagna (D9), Dwadasamsa Lagna (D12), Day/Night birth, and Moon Phase. Dashas that mathematically apply to your chart are marked with an <strong>asterisk (*)</strong> in the dropdown.</p>
              </section>
              <section>
                <h3 className="font-bold text-slate-900 text-base">6. Understanding Danger Levels & D9 12H (Fatal Rule)</h3>
                <p className="text-slate-600 mb-2">The timeline highlights dangerous periods based on roles. There is a critical sub-rule utilizing the Navamsa (D9) chart & Rashi Drishtis:</p>
                <ul className="list-disc pl-5 space-y-1 text-slate-600">
                  <li>The timeline uses color-coded badges to mark MD and AD lords acting as Śatru (Red), Vedhaka (Orange), Pācaka (Yellow), Bodhaka (Blue), etc.</li>
                  <li><span className="bg-black text-red-400 px-1 rounded font-bold border border-red-900">VERY VERY DANGER (D9 12H)</span>: If <strong>both the MD and AD lords</strong> are associated with the <strong>12th House of your Navamsa (D9) chart</strong> (either by occupying it, or aspecting it via Rashi Drishti), this triggers a severe, potentially fatal warning for that period.</li>
                </ul>
              </section>
            </div>
          </div>
        )}

        {/* PLANET RELATIONSHIPS TAB */}
        {activeTab === 'rel' && (
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 md:p-8 space-y-6">
            <h2 className="text-xl font-bold text-slate-800 border-b pb-2">Pācakādi Sambandha Interactive Matrix</h2>
            {results ? renderRelationshipTab() : (
              <p className="text-sm text-slate-500 italic">Generate a chart first using the Diagnostic Tool tab.</p>
            )}
          </div>
        )}

        {/* DIAGNOSTIC TOOL TAB */}
        {activeTab === 'app' && (
          <>
            {/* Input Form */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5">
              <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-8 gap-4 items-end">
                <div className="lg:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Name / Tags</label>
                  <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full border-slate-300 rounded border p-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition" />
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Place Search (Auto-fills)</label>
                  <div className="flex gap-1">
                    <input type="text" name="locationSearch" placeholder="City name..." value={formData.locationSearch} onChange={handleInputChange} onKeyDown={(e) => e.key === 'Enter' && searchLocation()} className="w-full border-slate-300 rounded border p-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition" />
                    <button type="button" onClick={searchLocation} disabled={isSearching} className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded px-3 text-sm transition-colors shadow-sm" title="Search Location">
                      {searchStatus || '🔍'}
                    </button>
                  </div>
                </div>
                <div className="flex gap-2 lg:col-span-2">
                  <div className="w-1/2">
                    <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Lat</label>
                    <input type="number" name="lat" step="any" value={formData.lat} onChange={handleInputChange} className="w-full border-slate-300 rounded border p-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition" placeholder="Lat" />
                  </div>
                  <div className="w-1/2">
                    <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Lng</label>
                    <input type="number" name="lon" step="any" value={formData.lon} onChange={handleInputChange} className="w-full border-slate-300 rounded border p-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition" placeholder="Lng" />
                  </div>
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Timezone (Hrs Offset)</label>
                  <input type="number" name="tz" step="0.5" value={formData.tz} onChange={handleInputChange} className="w-full border-slate-300 rounded border p-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition" title="+5.5 for IST" />
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Date (DMY)</label>
                  <input type="date" name="date" value={formData.date} onChange={handleInputChange} className="w-full border-slate-300 rounded border p-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition" />
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Time (Local)</label>
                  <input type="time" name="time" step="1" value={formData.time} onChange={handleInputChange} className="w-full border-slate-300 rounded border p-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition" />
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Base Sign</label>
                  <select name="baseSign" value={formData.baseSign} onChange={handleInputChange} className="w-full border-slate-300 rounded border p-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition">
                    <option value="auto">Arūḍha Lagna (AL)</option>
                    {RASHI_NAMES.map((n, i) => <option key={i} value={i}>{n}</option>)}
                  </select>
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Dasha System</label>
                  <select name="dashaSystem" value={formData.dashaSystem} onChange={handleInputChange} className="w-full border-slate-300 rounded border p-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition">
                    <option value="auto">Auto (Applicable)</option>
                    <option value="vimshottari">Vimshottari</option>
                    <option value="vimshottari_kshema">Vimshottari (Kshema - 4th)</option>
                    <option value="vimshottari_utpanna">Vimshottari (Utpanna - 5th)</option>
                    <option value="vimshottari_adhana">Vimshottari (Adhana - 8th)</option>
                    {results && ['dwisaptati','chaturashiti','dwadashottari','shatabdika','shadsottari','panchottari','shastihayani','ashtottari','shat_trimsha'].map(k => (
                      <option key={k} value={k}>{ALL_DASHAS[k].name}{results.applicableKeys.includes(k) ? ' *' : ''}</option>
                    ))}
                    {!results && ['dwisaptati','chaturashiti','dwadashottari','shatabdika','shadsottari','panchottari','shastihayani','ashtottari','shat_trimsha'].map(k => (
                      <option key={k} value={k}>{ALL_DASHAS[k].name}</option>
                    ))}
                  </select>
                </div>

                {/* Form bottom row */}
                <div className="lg:col-span-8 flex flex-col md:flex-row justify-between items-center mt-2 pt-4 border-t border-slate-100 gap-4">
                  <label className="flex items-center space-x-2 text-sm font-medium text-slate-700 cursor-pointer">
                    <input type="checkbox" checked={showArudhas} onChange={e => setShowArudhas(e.target.checked)} className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500" />
                    <span>Show All Arūḍhas on D1 Chart</span>
                  </label>
                  <button onClick={generate} className="w-full md:w-1/3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded py-2.5 px-4 text-sm shadow transition-colors">
                    Generate Diagnostic Report
                  </button>
                </div>
              </div>
            </div>

            {results && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
                {/* Left Column */}
                <div className="lg:col-span-5 space-y-6">
                  {/* Chart with D1/D9 toggle */}
                  <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5">
                    <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-2">
                      <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                        {showD9 ? 'Navamsa D9 Chart' : 'Rashi D1 Chart'}
                      </h3>
                      <button onClick={() => setShowD9(v => !v)} className="text-[10px] uppercase font-bold bg-indigo-100 hover:bg-indigo-200 text-indigo-700 px-2 py-1 rounded transition-colors shadow-sm">
                        {showD9 ? 'View D1 Chart' : 'View D9 Navamsa'}
                      </button>
                    </div>

                    {!showD9 ? (
                      <RasiGrid
                        prefix="d1"
                        contents={(() => {
                          if (!showArudhas) return results.d1Contents;
                          const c = results.d1Contents.map(arr => [...arr]);
                          results.rasiArudhasMap.forEach((labels, r) => {
                            if (labels.length > 0) c[r] = [...c[r], { label: labels.join(', '), color: 'bg-purple-100 border border-purple-300 text-purple-700 text-[8px] font-bold px-1 rounded', degree: null }];
                          });
                          return c;
                        })()}
                        highlightAl={results.alData.rasi}
                        highlightSatru={results.satruRasi}
                        isD9={false}
                        centerContent={
                          <div key="center-d1" className="center-box">
                            <h4 className="font-bold text-slate-800 text-sm">{results.name}</h4>
                            <p className="text-xs text-slate-500 mt-1">{RASHI_NAMES[results.ascRasi]} Lagna</p>
                          </div>
                        }
                      />
                    ) : (
                      <RasiGrid
                        prefix="d9"
                        contents={results.d9Contents}
                        highlightAl={-1}
                        highlightSatru={-1}
                        d9_12H={results.d9_12H}
                        isD9={true}
                        centerContent={
                          <div key="center-d9" className="center-box bg-indigo-50">
                            <h4 className="font-bold text-indigo-900 text-sm">Navamsa D9</h4>
                            <p className="text-xs text-indigo-600 mt-1">Dharma & Internal</p>
                          </div>
                        }
                      />
                    )}

                    <div className="mt-4 flex flex-wrap gap-4 justify-center text-xs text-slate-600">
                      <span className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded-full bg-blue-100 border border-blue-400"></div>
                        Base Sign (AL/Selected)
                      </span>
                      <span className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded bg-purple-100 border border-purple-400 text-[8px] flex items-center justify-center font-bold text-purple-600">A</div>
                        Arūḍhas
                      </span>
                    </div>
                  </div>

                  {/* Diagnostic Report */}
                  <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5">
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide mb-3 border-b pb-2">Śatru Diagnostic Report</h3>
                    <div className="space-y-3 text-sm">
                      <div className="grid grid-cols-2 gap-y-2 border-b border-slate-100 pb-2">
                        <div className="text-slate-500">{results.baseLabel}</div>
                        <div className="font-medium text-slate-900">{RASHI_NAMES[results.alData.rasi]}</div>
                        <div className="text-slate-500 text-xs leading-tight pt-1">Arūḍhas in this sign</div>
                        <div className="pt-1">
                          {results.rasiArudhasMap[results.alData.rasi].length > 0
                            ? <span className="text-xs font-bold text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200">{results.rasiArudhasMap[results.alData.rasi].join(', ')}</span>
                            : <span className="text-xs text-slate-400">None</span>}
                        </div>
                        <div className="text-slate-500 pt-1">Lord</div>
                        <div className="font-medium text-indigo-700 pt-1">{results.alData.lord}</div>
                      </div>
                      <div className="pt-2 space-y-2">
                        <div>
                          <div className="text-slate-500 mb-1">Active Śatru (Enemy)</div>
                          <div className="font-bold text-red-600 text-base">
                            {Object.keys(results.allRolesMap).filter(p => results.allRolesMap[p].includes('satru')).join(', ') || "None identified"}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-500 mb-1">Active Vedhaka (Piercing)</div>
                          <div className="font-bold text-orange-600 text-sm">
                            {Object.keys(results.allRolesMap).filter(p => results.allRolesMap[p].includes('vedhaka')).join(', ') || "None identified"}
                          </div>
                        </div>
                        {(() => {
                          const satruRasiOccupants = Object.keys(results.planets).filter(p => p !== 'Asc' && results.planets[p].rasi === results.satruRasi);
                          return satruRasiOccupants.includes('Jupiter') && satruRasiOccupants.includes('Saturn') ? (
                            <div className="bg-red-600 text-white text-xs font-bold p-2 rounded uppercase">Warning: Guru & Śani conjoined in Inimical Bhāva (FDR Rule)</div>
                          ) : null;
                        })()}
                        {results.d9_12H_Associates.length > 0 && (
                          <div className="bg-black text-red-400 text-xs font-bold p-2 rounded uppercase flex items-center gap-2 border border-red-900">
                            <span>⚠️</span> D9 12H Associates: {results.d9_12H_Associates.join(', ')}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className="lg:col-span-7 bg-white rounded-lg shadow-sm border border-slate-200 p-5 flex flex-col max-h-[90vh]">
                  <div className="flex justify-between items-center border-b pb-3 mb-3 shrink-0">
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Applicable Dashas</h3>
                    <div className="flex gap-2 text-xs font-semibold flex-wrap justify-end">
                      {results.tags.map((tag, idx) => (
                        <span key={idx} className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded shadow-sm border border-indigo-200">{tag}</span>
                      ))}
                    </div>
                  </div>

                  {/* Timeline Filters */}
                  <div className="bg-slate-50 p-3 rounded-md border border-slate-200 mb-3 shrink-0">
                    <label className="block text-[10px] font-bold text-slate-700 mb-2 uppercase tracking-wide">Filter Roles (Timeline Highlights & Summary Extraction)</label>
                    <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs items-center">
                      {Object.entries(ROLE_STYLES).map(([role, st]) => (
                        <label key={role} className="flex items-center space-x-1 cursor-pointer">
                          <input type="checkbox" checked={!!dashaFilters[role]} onChange={e => setDashaFilters(prev => ({ ...prev, [role]: e.target.checked }))} className="w-3 h-3 rounded" />
                          <span className={`${st.bg} ${st.text} px-1 rounded border ${st.border} font-medium`}>{st.name}</span>
                        </label>
                      ))}
                      <label className="flex items-center space-x-1 cursor-pointer ml-auto border-l border-slate-300 pl-4">
                        <input type="checkbox" checked={!!dashaFilters.extreme} onChange={e => setDashaFilters(prev => ({ ...prev, extreme: e.target.checked }))} className="w-3 h-3 rounded" />
                        <span className="bg-black text-red-400 px-1.5 py-0.5 rounded border border-red-900 font-bold">D9 12H Fatal Rule</span>
                      </label>
                    </div>
                  </div>

                  {/* Filtered Trouble Periods Summary */}
                  <div className="mb-4 shrink-0 border border-slate-200 rounded-md bg-slate-50">
                    <div className="bg-slate-200 text-slate-800 text-xs font-bold uppercase tracking-wide p-2 rounded-t-md border-b border-slate-300">
                      Filtered Trouble Periods (Extracted)
                    </div>
                    <div className="max-h-40 overflow-y-auto p-2 space-y-1">
                      {tableData && tableData.dangerRows.length > 0
                        ? tableData.dangerRows
                        : <div className="text-xs p-2 text-slate-500 italic">No periods matching the active filters were identified in the current scope.</div>
                      }
                    </div>
                  </div>

                  {/* Full Timeline Table */}
                  <div className="overflow-y-auto flex-1 border border-slate-200 rounded-md">
                    <table className="w-full text-left border-collapse dasha-table text-sm">
                      <thead>
                        <tr className="text-slate-600 text-xs uppercase tracking-wider">
                          <th className="py-2 px-3 border-b border-slate-200 w-1/4">System</th>
                          <th className="py-2 px-3 border-b border-slate-200 w-1/3">Period (MD - AD)</th>
                          <th className="py-2 px-3 border-b border-slate-200">Start Date</th>
                          <th className="py-2 px-3 border-b border-slate-200">End Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {tableData && tableData.rows}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default App;
