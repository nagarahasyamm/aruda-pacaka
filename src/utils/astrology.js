// Core Astrological Data
export const RASHI_NAMES = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
export const RASHI_LORDS = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
export const SOUTH_INDIAN_LAYOUT = [11, 0, 1, 2, 10, null, null, 3, 9, null, null, 4, 8, 7, 6, 5];

// Rashi Drishti (Aspects)
export const RASHI_DRISHTI = {
    0: [4, 7, 10], 1: [3, 6, 9], 2: [5, 8, 11],
    3: [1, 7, 10], 4: [0, 6, 9], 5: [2, 8, 11],
    6: [1, 4, 10], 7: [0, 3, 9], 8: [2, 5, 11],
    9: [1, 4, 7], 10: [0, 3, 6], 11: [2, 5, 8]
};

// Full Pācakādi Matrix (all 6 roles per planet)
export const PACAKADI_MATRIX = {
    'Sun':     { pacaka: { hs: 6,  nat: 'Saturn' }, bodhaka: { hs: 11, nat: 'Mars'    }, karaka: { hs: 10, nat: 'Jupiter' }, vedhaka: { hs: 12, nat: 'Venus'   }, satru: { hs: 6,  nat: 'Saturn' }, acchadana: { hs: 2, nat: 'None' } },
    'Moon':    { pacaka: { hs: 7,  nat: 'Venus'  }, bodhaka: { hs: 9,  nat: 'Mars'    }, karaka: { hs: 11, nat: 'Jupiter' }, vedhaka: { hs: 3,  nat: 'Sun'     }, satru: { hs: 12, nat: 'None'   }, acchadana: { hs: 2, nat: 'None' } },
    'Mars':    { pacaka: { hs: 6,  nat: 'Sun'    }, bodhaka: { hs: 12, nat: 'Moon'    }, karaka: { hs: 11, nat: 'Jupiter' }, vedhaka: { hs: 3,  nat: 'Mercury' }, satru: { hs: 12, nat: 'Mercury'}, acchadana: { hs: 2, nat: 'None' } },
    'Mercury': { pacaka: { hs: 7,  nat: 'Venus'  }, bodhaka: { hs: 1,  nat: 'Jupiter' }, karaka: { hs: 9,  nat: 'Moon'    }, vedhaka: { hs: 3,  nat: 'Mars'    }, satru: { hs: 3,  nat: 'Mars'   }, acchadana: { hs: 2, nat: 'None' } },
    'Jupiter': { pacaka: { hs: 6,  nat: 'Saturn' }, bodhaka: { hs: 12, nat: 'Mars'    }, karaka: { hs: 4,  nat: 'Sun'     }, vedhaka: { hs: 8,  nat: 'Venus'   }, satru: { hs: 6,  nat: 'Saturn' }, acchadana: { hs: 2, nat: 'None' } },
    'Venus':   { pacaka: { hs: 4,  nat: 'Moon'   }, bodhaka: { hs: 10, nat: 'Mercury' }, karaka: { hs: 11, nat: 'Sun'     }, vedhaka: { hs: 8,  nat: 'Saturn'  }, satru: { hs: 4,  nat: 'Sun'    }, acchadana: { hs: 2, nat: 'None' } },
    'Saturn':  { pacaka: { hs: 6,  nat: 'Venus'  }, bodhaka: { hs: 11, nat: 'Mercury' }, karaka: { hs: 3,  nat: 'Jupiter' }, vedhaka: { hs: 6,  nat: 'Mars'    }, satru: { hs: 6,  nat: 'Jupiter'}, acchadana: { hs: 2, nat: 'None' } }
};

export const ROLE_STYLES = {
    satru:     { bg: 'bg-red-100',    border: 'border-red-400',    text: 'text-red-800',    name: 'Śatru',     priority: 6 },
    vedhaka:   { bg: 'bg-orange-100', border: 'border-orange-400', text: 'text-orange-800', name: 'Vedhaka',   priority: 5 },
    pacaka:    { bg: 'bg-yellow-100', border: 'border-yellow-400', text: 'text-yellow-800', name: 'Pācaka',    priority: 4 },
    acchadana: { bg: 'bg-teal-100',   border: 'border-teal-400',   text: 'text-teal-800',   name: 'Acchādana', priority: 3 },
    bodhaka:   { bg: 'bg-blue-100',   border: 'border-blue-400',   text: 'text-blue-800',   name: 'Bodhaka',   priority: 2 },
    karaka:    { bg: 'bg-green-100',  border: 'border-green-400',  text: 'text-green-800',  name: 'Kāraka',    priority: 1 }
};

export const SHORT_MAP = {
    Sun: "Su", Moon: "Mo", Mars: "Ma", Mercury: "Me",
    Jupiter: "Ju", Venus: "Ve", Saturn: "Sa",
    Rahu: "Ra", Ketu: "Ke", Asc: "Asc"
};

// All Dasha Configurations
export const VIMSHOTTARI = {
    name: "Vimshottari",
    lords: ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'],
    years: [7, 20, 6, 10, 7, 18, 16, 19, 17],
    total: 120,
    startLogic: (nakIdx) => nakIdx % 9
};
export const VIMSHOTTARI_KSHEMA  = { ...VIMSHOTTARI, name: "Vimshottari (Kshema)",  startLogic: (nakIdx) => (nakIdx + 3) % 9 };
export const VIMSHOTTARI_UTPANNA = { ...VIMSHOTTARI, name: "Vimshottari (Utpanna)", startLogic: (nakIdx) => (nakIdx + 4) % 9 };
export const VIMSHOTTARI_ADHANA  = { ...VIMSHOTTARI, name: "Vimshottari (Adhana)",  startLogic: (nakIdx) => (nakIdx + 7) % 9 };

export const DWISAPTATI_SAMA = {
    name: "Dwisaptati Sama",
    lords: ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu'],
    years: [9, 9, 9, 9, 9, 9, 9, 9],
    total: 72,
    startLogic: (nakIdx) => ((nakIdx - 18 + 27) % 27) % 8
};
export const CHATURASHITI_SAMA = {
    name: "Chaturashiti Sama",
    lords: ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'],
    years: [12, 12, 12, 12, 12, 12, 12],
    total: 84,
    startLogic: (nakIdx) => ((nakIdx - 14 + 27) % 27) % 7
};
export const DWADASHOTTARI = {
    name: "Dwadashottari",
    lords: ['Sun', 'Jupiter', 'Ketu', 'Mercury', 'Rahu', 'Mars', 'Saturn', 'Moon'],
    years: [7, 9, 11, 13, 15, 17, 19, 21],
    total: 112,
    startLogic: (nakIdx) => ((26 - nakIdx + 27) % 27) % 8
};
export const SHATABDIKA = {
    name: "Shatabdika",
    lords: ['Sun', 'Moon', 'Venus', 'Mercury', 'Jupiter', 'Mars', 'Saturn'],
    years: [5, 5, 10, 10, 20, 20, 30],
    total: 100,
    startLogic: (nakIdx) => ((nakIdx - 26 + 27) % 27) % 7
};
export const SHADSOTTARI = {
    name: "Shadsottari",
    lords: ['Sun', 'Mars', 'Jupiter', 'Saturn', 'Ketu', 'Moon', 'Mercury', 'Venus'],
    years: [11, 12, 13, 14, 15, 16, 17, 18],
    total: 116,
    startLogic: (nakIdx) => ((nakIdx - 7 + 27) % 27) % 8
};
export const PANCHOTTARI = {
    name: "Panchottari",
    lords: ['Sun', 'Mercury', 'Saturn', 'Mars', 'Venus', 'Moon', 'Jupiter'],
    years: [12, 13, 14, 15, 16, 17, 18],
    total: 105,
    startLogic: (nakIdx) => ((nakIdx - 16 + 27) % 27) % 7
};
export const SHASTIHAYANI = {
    name: "Shastihayani",
    lords: ['Jupiter', 'Sun', 'Mars', 'Moon', 'Mercury', 'Venus', 'Saturn', 'Rahu'],
    years: [10, 10, 10, 6, 6, 6, 6, 6],
    total: 60,
    startLogic: (nakIdx) => {
        if(nakIdx <= 2) return 0; if(nakIdx <= 6) return 1;
        if(nakIdx <= 9) return 2; if(nakIdx <= 13) return 3;
        if(nakIdx <= 16) return 4; if(nakIdx <= 20) return 5;
        if(nakIdx <= 22) return 6; return 7;
    }
};
export const ASHTOTTARI = {
    name: "Ashtottari",
    lords: ['Sun', 'Moon', 'Mars', 'Mercury', 'Saturn', 'Jupiter', 'Rahu', 'Venus'],
    years: [6, 15, 8, 17, 10, 19, 12, 21],
    total: 108,
    startLogic: (nakIdx) => {
        if(nakIdx >= 5 && nakIdx <= 8) return 0; if(nakIdx >= 9 && nakIdx <= 11) return 1;
        if(nakIdx >= 12 && nakIdx <= 15) return 2; if(nakIdx >= 16 && nakIdx <= 18) return 3;
        if(nakIdx >= 19 && nakIdx <= 21) return 4; if(nakIdx >= 22 && nakIdx <= 24) return 5;
        if(nakIdx === 25 || nakIdx === 26 || nakIdx === 0 || nakIdx === 1) return 6; return 7;
    }
};
export const SHAT_TRIMSHA = {
    name: "Shat-Trimsha Sama",
    lords: ['Moon', 'Sun', 'Jupiter', 'Mars', 'Mercury', 'Saturn', 'Venus', 'Rahu'],
    years: [1, 2, 3, 4, 5, 6, 7, 8],
    total: 36,
    startLogic: (nakIdx) => ((nakIdx - 21 + 27) % 27) % 8
};

export const ALL_DASHAS = {
    'vimshottari': VIMSHOTTARI,
    'vimshottari_kshema': VIMSHOTTARI_KSHEMA,
    'vimshottari_utpanna': VIMSHOTTARI_UTPANNA,
    'vimshottari_adhana': VIMSHOTTARI_ADHANA,
    'dwisaptati': DWISAPTATI_SAMA,
    'chaturashiti': CHATURASHITI_SAMA,
    'dwadashottari': DWADASHOTTARI,
    'shatabdika': SHATABDIKA,
    'shadsottari': SHADSOTTARI,
    'panchottari': PANCHOTTARI,
    'shastihayani': SHASTIHAYANI,
    'ashtottari': ASHTOTTARI,
    'shat_trimsha': SHAT_TRIMSHA
};

export function formatDeg(deg) {
    const d = Math.floor(deg);
    const m = Math.floor((deg - d) * 60);
    return `${d}°${m.toString().padStart(2, '0')}'`;
}

export function getLahiriAyanamsa(date) {
    const j2000 = new Date(Date.UTC(2000, 0, 1, 12, 0, 0));
    const daysSince2000 = (date.getTime() - j2000.getTime()) / 86400000;
    const centuries = daysSince2000 / 36525;
    return 23.853056 + (centuries * (5029.0966 / 3600));
}

export function getRahuLongitude(date, ayanamsa) {
    const j2000 = new Date(Date.UTC(2000, 0, 1, 12, 0, 0));
    const d = (date.getTime() - j2000.getTime()) / 86400000.0;
    const T = d / 36525.0;
    let omegaTrop = 125.04452 - 1934.136261 * T;
    let omegaSidereal = (omegaTrop - ayanamsa) % 360;
    if (omegaSidereal < 0) omegaSidereal += 360;
    return omegaSidereal;
}

export function getAscendant(date, lat, lon, ayanamsa, Astronomy) {
    if (Math.abs(lat) === 90) lat = lat > 0 ? 89.99 : -89.99;
    const time = new Astronomy.AstroTime(date);
    let gmst = Astronomy.SiderealTime(time);
    let lst = (gmst * 15 + lon) % 360;
    if (lst < 0) lst += 360;
    const d = time.ut - 2451545.0;
    const T = d / 36525.0;
    let eps = 23.439291 - 0.013004 * T;
    let rad = Math.PI / 180;
    let y = Math.cos(lst * rad);
    let x = -(Math.sin(lst * rad) * Math.cos(eps * rad) + Math.tan(lat * rad) * Math.sin(eps * rad));
    let ascTropDeg = Math.atan2(y, x) / rad;
    if (ascTropDeg < 0) ascTropDeg += 360;
    let ascSidereal = (ascTropDeg - ayanamsa) % 360;
    if (ascSidereal < 0) ascSidereal += 360;
    return { rasi: Math.floor(ascSidereal / 30), degree: ascSidereal % 30 };
}

export function getD9Rasi(rasi, degree) {
    const element = rasi % 4;
    const d9Start = [0, 9, 6, 3][element];
    return (d9Start + Math.floor(degree / 3.33333333)) % 12;
}

export function calculateAllArudhas(ascRasi, planets) {
    let arudhas = {};
    for (let i = 0; i < 12; i++) {
        let houseRasi = (ascRasi + i) % 12;
        let lord = RASHI_LORDS[houseRasi];
        let lordRasi = planets[lord].rasi;
        let dist = (lordRasi - houseRasi + 12) % 12;
        let arudhaRasi = (lordRasi + dist) % 12;
        if (arudhaRasi === houseRasi) {
            arudhaRasi = (houseRasi + 9) % 12;
        } else if (arudhaRasi === (houseRasi + 6) % 12) {
            arudhaRasi = (houseRasi + 3) % 12;
        }
        arudhas[`A${i + 1}`] = arudhaRasi;
    }
    return arudhas;
}

export function determineAllRoles(baseLord, planets) {
    let ruleLord = baseLord;
    if (baseLord === 'Rahu') ruleLord = 'Saturn';
    if (baseLord === 'Ketu') ruleLord = 'Mars';

    const rules = PACAKADI_MATRIX[ruleLord];
    const lordPos = planets[baseLord].rasi;

    let planetRoles = {};
    Object.keys(planets).forEach(p => { if (p !== 'Asc') planetRoles[p] = []; });

    Object.keys(ROLE_STYLES).forEach(role => {
        const hsOffset = rules[role].hs;
        const natPlanet = rules[role].nat;
        const targetRasi = (lordPos + hsOffset - 1) % 12;
        let occupants = Object.keys(planets).filter(p => p !== 'Asc' && planets[p].rasi === targetRasi);

        let activeForRole = occupants.length > 0 ? occupants : (natPlanet !== 'None' ? [natPlanet] : []);

        let extended = [...activeForRole];
        if (activeForRole.includes('Saturn') && !extended.includes('Rahu')) extended.push('Rahu');
        if (activeForRole.includes('Mars') && !extended.includes('Ketu')) extended.push('Ketu');

        extended.forEach(p => {
            if (planetRoles[p] && !planetRoles[p].includes(role)) planetRoles[p].push(role);
        });
    });

    return planetRoles;
}

export function getHighestPriorityRole(rolesArray) {
    if (!rolesArray || rolesArray.length === 0) return null;
    return [...rolesArray].sort((a, b) => ROLE_STYLES[b].priority - ROLE_STYLES[a].priority)[0];
}

export function calculateDashaTimelines(moonLong, birthDate, dashaSystemsToRun, allRolesMap, d9_12H_Associates) {
    const nakshatraExtent = 13 + 1 / 3;
    const nakIdx = Math.floor(moonLong / nakshatraExtent);
    const passed = moonLong % nakshatraExtent;
    const fractionRemaining = (nakshatraExtent - passed) / nakshatraExtent;

    let timelines = [];

    dashaSystemsToRun.forEach(sys => {
        let startIdx = sys.startLogic(nakIdx);
        let currentStart = new Date(birthDate.getTime());
        let firstMDBalanceYears = sys.years[startIdx] * fractionRemaining;

        for (let i = 0; i < sys.lords.length; i++) {
            let mdIdx = (startIdx + i) % sys.lords.length;
            let mdLord = sys.lords[mdIdx];
            let mdYears = (i === 0) ? firstMDBalanceYears : sys.years[mdIdx];
            let mdEnd = new Date(currentStart.getTime() + (mdYears * 365.25 * 86400000));
            let adStart = new Date(currentStart.getTime());
            let subPeriods = [];

            let mdRole = getHighestPriorityRole(allRolesMap[mdLord]);
            let isMdExtreme = d9_12H_Associates.includes(mdLord);

            for (let j = 0; j < sys.lords.length; j++) {
                let adIdx = (mdIdx + j) % sys.lords.length;
                let adLord = sys.lords[adIdx];
                let adYears = (sys.years[mdIdx] * sys.years[adIdx]) / sys.total;
                let actualAdYears = (i === 0) ? adYears * fractionRemaining : adYears;
                let adEnd = new Date(adStart.getTime() + (actualAdYears * 365.25 * 86400000));

                let adRole = getHighestPriorityRole(allRolesMap[adLord]);
                let isAdExtreme = d9_12H_Associates.includes(adLord);

                subPeriods.push({
                    lord: adLord,
                    start: adStart,
                    end: adEnd,
                    mdRole,
                    adRole,
                    extremeBoth: isMdExtreme && isAdExtreme
                });
                adStart = adEnd;
            }

            if (currentStart.getFullYear() - birthDate.getFullYear() < 100) {
                timelines.push({
                    system: sys.name,
                    lord: mdLord,
                    start: currentStart,
                    end: mdEnd,
                    mdRole,
                    extremeMd: isMdExtreme,
                    subPeriods
                });
            }
            currentStart = mdEnd;
        }
    });

    return timelines;
}
