"""Rebuilds src/data/*.json and public/data/*.json.  python3 scripts/build-data.py <folder>
The folder holds the raw open datasets named in README.md. Nothing is estimated: a value a source lacks stays null."""
import re, csv, json, sys, hashlib, math, collections, pathlib, urllib.parse, yaml
raw = pathlib.Path(sys.argv[1]); app = pathlib.Path(__file__).resolve().parent.parent
S, D, P = app/"scripts", app/"src/data", app/"public/data"
def dump(path, o): path.write_text(json.dumps(o, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
rows = lambda f: [l.rstrip("\n").split("|") for l in open(S/f, encoding="utf8") if l.strip() and l[0] != "#"]
num = lambda v: (float(v) if "." in v else int(v)) if v not in ("", None) else None

# --- photographs (Wikimedia Commons path = md5 of the file name) ---
photos = {}
for f, wh, lic, by in rows("photos.psv"):
    h = hashlib.md5(f.encode()).hexdigest(); w, hh = map(int, wh.split("x"))
    photos[f] = {"p": f"{h[0]}/{h[:2]}/{urllib.parse.quote(f, safe='')}", "w": w, "h": hh, "lic": lic, "by": by}

# --- aircraft: Wikipedia figures first, OpenAP fills gaps, every key remembers where it came from ---
out = []
for r in rows("aircraft.psv"):
    id, name, maker, cat, gen, icao, oap, wiki, ff, ln, sp, ht, mtow, rng, rnote, st, sm, em, en, n, img, desc = r
    v = {"length": num(ln), "span": num(sp), "height": num(ht), "mtow": num(mtow), "range": num(rng), "seats": num(st), "maxSeats": num(sm)}
    src = {k: "wikipedia" for k, x in v.items() if x is not None}
    v.update(cruiseMach=None, maxMach=None, ceiling=None)
    e = {"maker": em or None, "model": en or None, "count": num(n)}
    if en or n: src["engine"] = "wikipedia"
    if oap != "-":
        o = yaml.safe_load(open(raw/f"oap/openap/data/aircraft/{oap}.yml"))
        fill = {"length": o["fuselage"]["length"], "span": o["wing"]["span"], "mtow": o["mtow"], "maxSeats": o["pax"]["max"], "cruiseMach": o["cruise"]["mach"], "maxMach": o["mmo"], "ceiling": o["ceiling"]}
        for k, x in fill.items():
            if v.get(k) is None and x is not None: v[k] = x; src[k] = "openap"
        if not en:
            m = o["engine"]["default"]
            mk = next((b for a, b in [("CFM", "CFM International"), ("LEAP", "CFM International"), ("V25", "IAE"), ("Trent", "Rolls-Royce"), ("RB211", "Rolls-Royce"), ("BR7", "Rolls-Royce"), ("AE3", "Rolls-Royce"), ("GP7", "Engine Alliance"), ("PW", "Pratt & Whitney"), ("JT15", "Pratt & Whitney Canada"), ("CF", "General Electric"), ("GE", "General Electric")] if m.startswith(a)), None)
            e = {"maker": mk, "model": m, "count": o["engine"]["number"]}; src["engine"] = "openap"
    if id == "a220-300": src = {k: "airbus" for k in src}  # Airbus A220 Facts and Figures, November 2021
    etype = "Turboshaft" if cat == "Helicopter" else "Turboprop" if id in ("atr72-600","dash8-q400","king-air-350i","c-130j","a400m") else "Piston" if cat == "General" else "Jet"
    if ff: src["firstFlight"] = "wikipedia"
    out.append({"id": id, "name": name, "maker": maker, "category": cat, "era": gen, "icao": [] if icao == "-" else icao.split(","), "wiki": wiki, "firstFlight": ff or None, **v, "rangeNote": rnote or None, "engine": e, "engineType": etype, "photo": photos.get(img), "desc": desc, "src": src})
    if img != "-" and img not in photos: print("missing photo", id)
dump(D/"aircraft.json", out)
dump(D/"photos.json", {"hero": photos['Lufthansa_A380_D-AIMD_"Tokio"_cruising_08-Oct-2011.jpg'], "clouds": photos["Cloud_cover_over_France.jpg"]})

# --- airports and runways: OurAirports ---
R = lambda f: csv.DictReader(open(raw/f, encoding="utf8"))
countries = {c["code"]: (c["name"], c["continent"]) for c in R("countries.csv")}
regions = {c["code"]: c["name"] for c in R("regions.csv")}
tz = {r[4]: r[11] for r in csv.reader(open(raw/"oairports.dat", encoding="utf8")) if r[4] != "\\N" and r[11] != "\\N"}
ap = [a for a in R("airports.csv") if a["iata_code"] and len(a["iata_code"]) == 3 and a["type"] in ("large_airport", "medium_airport", "small_airport") and (a["scheduled_service"] == "yes" or a["type"] == "large_airport") and abs(float(a["latitude_deg"])) < 89]
by_id = {a["id"]: a["iata_code"] for a in ap}
rw = collections.defaultdict(list)
f1 = lambda s, d=5: round(float(s), d) if s else None
for r in R("runways.csv"):
    k = by_id.get(r["airport_ref"])
    if not k or r["closed"] == "1" or r["le_ident"].startswith("H"): continue
    rw[k].append([r["le_ident"] or None, r["he_ident"] or None, f1(r["length_ft"], 0), f1(r["width_ft"], 0), r["surface"] or None, f1(r["le_heading_degT"], 1), f1(r["le_elevation_ft"], 0), f1(r["he_elevation_ft"], 0), f1(r["le_latitude_deg"]), f1(r["le_longitude_deg"]), f1(r["he_latitude_deg"]), f1(r["he_longitude_deg"]), int(r["lighted"] or 0)])
A = []
for a in ap:
    k = a["iata_code"]; rs = rw.get(k, [])
    A.append([k, a["icao_code"] or None, a["name"], re.sub(r"\s*\(.*\)$", "", a["municipality"]) or None, a["iso_country"], regions.get(a["iso_region"]), f1(a["latitude_deg"], 4), f1(a["longitude_deg"], 4), f1(a["elevation_ft"], 0), {"l": 3, "m": 2, "s": 1}[a["type"][0]], len(rs), max([x[2] for x in rs if x[2]], default=None), tz.get(k), a["wikipedia_link"].split("/wiki/")[-1] if "/wiki/" in a["wikipedia_link"] else None])
known = {a[0] for a in A}
assert len(known) == len(A), "duplicate IATA codes"

# --- routes: OpenFlights, a June 2014 snapshot ---
al = {}
for r in csv.reader(open(raw/"airlines.dat", encoding="utf8")):
    al[r[0]] = (r[1], r[3], r[4])
mine = {r[0]: r[2] for r in rows("airlines.psv")}
# OpenFlights files these carriers' routes under a former code or a namesake with the same IATA code; hubs were checked to match.
ALIAS = {"SN": "BEL", "GF": "GFA", "DY": "NOZ", "9C": "CQH", "GS": "GCR", "G3": "GLO", "VY": "VLG"}
names, adj, by_air = {}, collections.defaultdict(lambda: collections.defaultdict(list)), collections.defaultdict(lambda: [set(), collections.Counter()])
for r in csv.reader(open(raw/"routes.dat", encoding="utf8")):
    if r[1] not in al or r[6] == "Y" or r[2] not in known or r[4] not in known or r[7] != "0": continue
    n, iata, icao = al[r[1]]; key = icao if icao not in ("", "\\N", "N/A") else "x" + r[1]
    key = ALIAS.get(r[0], key); n = mine.get(key, n)
    names[key] = n; adj[r[2]][r[4]].append(key)
    by_air[key][0].add((r[2], r[4]))
    for t in r[8].split(): by_air[key][1][t] += 1
for a in A: a.append(len(adj.get(a[0], {})))
A.sort(key=lambda a: (-a[14], a[2]))
dump(P/"airports.json", A); dump(P/"runways.json", rw)
keys = sorted(names); ix = {k: i for i, k in enumerate(keys)}
dump(P/"routes.json", {"airlines": [[k, names[k]] for k in keys], "from": {o: {d: sorted(ix[k] for k in set(v)) for d, v in ds.items()} for o, ds in adj.items()}})

planes = {r[1]: r[0] for r in csv.reader(open(raw/"planes.dat", encoding="utf8"))}
planes.update({"73H": "Boeing 737-800", "73W": "Boeing 737-700", "76W": "Boeing 767-300", "ERJ": "Embraer ERJ", "75W": "Boeing 757-200", "7M8": "Boeing 737 MAX 8", "32S": "Airbus A320 family", "777": "Boeing 777", "737": "Boeing 737", "767": "Boeing 767", "747": "Boeing 747", "330": "Airbus A330", "340": "Airbus A340", "DH4": "Dash 8 Q400", "AT7": "ATR 72", "CRJ": "Bombardier CRJ", "EMJ": "Embraer E-Jet", "738": "Boeing 737-800"})
L = []
for icao, iata, n, cc, yr, hq, hubs, alli, q in rows("airlines.psv"):
    pairs, eq = by_air.get(icao, (set(), {}))
    outd = collections.Counter(o for o, _ in pairs)
    L.append({"icao": icao, "iata": iata, "name": n, "country": cc, "founded": num(yr), "hq": hq or None, "hubs": [h for h in hubs.split() if h in known], "alliance": alli or None, "wd": q,
      "routes2014": len({tuple(sorted(p)) for p in pairs}), "dest2014": len({x for p in pairs for x in p}), "top2014": [k for k, _ in outd.most_common(5)], "types2014": (lambda m: [[t, c] for t, c in m.most_common(8)])(sum((collections.Counter({planes.get(t, t): c}) for t, c in eq.items()), collections.Counter()))})
dump(D/"airlines.json", sorted(L, key=lambda x: x["name"].lower()))
dump(D/"countries.json", {c: list(countries[c]) for c in sorted({a[4] for a in A} | {x["country"] for x in L})})

# --- facts for the home page, all computed from the tables above ---
get = {a[0]: a for a in A}; main = [a for a in A if a[14] > 0]
rwlen = max(((x[2], k) for k, v in rw.items() for x in v if x[2]), default=None)
pick = lambda a: {"iata": a[0], "name": a[2], "city": a[3], "country": countries[a[4]][0]}
hi, lo, no, so = max(A, key=lambda a: a[8] if a[8] is not None else -9e9), min(A, key=lambda a: a[8] if a[8] is not None else 9e9), max(A, key=lambda a: a[6]), min(A, key=lambda a: a[6])
facts = {"counts": {"airports": len(A), "runways": sum(map(len, rw.values())), "countries": len({a[4] for a in A}), "aircraft": len(out), "airlines": len(L)},
  "highest": {**pick(hi), "ft": hi[8]}, "lowest": {**pick(lo), "ft": lo[8]}, "north": {**pick(no), "lat": no[6]}, "south": {**pick(so), "lat": so[6]}, "runway": {**pick(get[rwlen[1]]), "ft": rwlen[0]},
  "most": {**pick(A[0]), "n": A[0][14]}, "runwayCount": (lambda a: {**pick(a), "n": a[10]})(max(A, key=lambda a: a[10])),
  "continents": collections.Counter(countries[a[4]][1] for a in A), "layouts": {k: {**pick(get[k]), "rw": rw[k]} for k in ("AMS", "DFW", "BCN", "HND", "LHR", "DEN")}}
dump(D/"facts.json", facts)

# --- demonstration tracks: real airports, simulated aircraft ---
def km(a, b):
    f = math.radians; x = math.sin(f(b[6]-a[6])/2)**2 + math.cos(f(a[6]))*math.cos(f(b[6]))*math.sin(f(b[7]-a[7])/2)**2
    return 12742*math.asin(math.sqrt(x))
big = [a for a in A if a[9] == 3][:150]; seen, demo = set(), []
cand = [(o, d, km(o, d)) for i, o in enumerate(big) for d in big[i+1:] if d[0] in adj[o[0]]]
cand.sort(key=lambda t: hashlib.md5((t[0][0]+t[1][0]).encode()).hexdigest())
use = collections.Counter()
for o, d, k in cand:
    if k < 400 or use[o[0]] > 5 or use[d[0]] > 5: continue
    if len(demo) % 2: o, d = d, o
    pool = ["a350-900","787-9","777-300er","a380-800"] if k > 9000 else ["a330-300","787-9","a350-900","767-300er"] if k > 5000 else ["a321","a320neo","737-800","737-max-8"] if k > 1200 else ["a320","e190","737-800","a319"]
    demo.append([o[0], d[0], o[6], o[7], d[6], d[7], pool[len(demo) % 4], round(k)]); use[o[0]] += 1; use[d[0]] += 1
    if len(demo) == 220: break
dump(D/"demo.json", demo)
print(json.dumps(facts, ensure_ascii=False)[:1500]); print("demo", len(demo), "airlines without 2014 routes:", [x["icao"] for x in L if not x["routes2014"]])
