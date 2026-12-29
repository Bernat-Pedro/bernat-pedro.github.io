// code, city, country, latitude, longitude
const raw = `ABZ,Aberdeen,United Kingdom,57.2,-2.2
AGP,Málaga,Spain,36.67,-4.5
AKL,Auckland,New Zealand,-37.01,174.79
ALC,Alicante,Spain,38.28,-0.56
AMS,Amsterdam,Netherlands,52.31,4.76
AQJ,Aqaba,Jordan,29.61,35.02
ARN,Stockholm,Sweden,59.65,17.92
ATH,Athens,Greece,37.94,23.94
ATL,Atlanta,United States,33.64,-84.43
AUH,Abu Dhabi,United Arab Emirates,24.43,54.65
BCN,Barcelona,Spain,41.3,2.08
BER,Berlin,Germany,52.36,13.5
BHX,Birmingham,United Kingdom,52.45,-1.75
BIO,Bilbao,Spain,43.3,-2.91
BKK,Bangkok,Thailand,13.69,100.75
BLQ,Bologna,Italy,44.53,11.29
BOB,Bora Bora,French Polynesia,-16.44,-151.75
BOG,Bogotá,Colombia,4.7,-74.15
BOM,Mumbai,India,19.09,72.87
BOS,Boston,United States,42.36,-71.01
BRU,Brussels,Belgium,50.9,4.48
BUD,Budapest,Hungary,47.44,19.26
CAI,Cairo,Egypt,30.12,31.41
CDG,Paris Charles de Gaulle,France,49.01,2.55
CPH,Copenhagen,Denmark,55.62,12.65
CPT,Cape Town,South Africa,-33.97,18.6
CUZ,Cusco,Peru,-13.54,-71.94
DAD,Da Nang,Vietnam,16.04,108.2
DBV,Dubrovnik,Croatia,42.56,18.27
DEL,Delhi,India,28.56,77.1
DFW,Dallas Fort Worth,United States,32.9,-97.04
DOH,Doha,Qatar,25.27,51.61
DPS,Denpasar Bali,Indonesia,-8.75,115.17
DUB,Dublin,Ireland,53.42,-6.27
DUS,Düsseldorf,Germany,51.29,6.77
DXB,Dubai,United Arab Emirates,25.25,55.36
EDI,Edinburgh,United Kingdom,55.95,-3.37
EZE,Buenos Aires,Argentina,-34.82,-58.54
FCO,Rome Fiumicino,Italy,41.8,12.25
FRA,Frankfurt,Germany,50.03,8.57
GRO,Girona,Spain,41.9,2.76
GRU,São Paulo,Brazil,-23.43,-46.47
GVA,Geneva,Switzerland,46.24,6.11
HAM,Hamburg,Germany,53.63,9.99
HEL,Helsinki,Finland,60.32,24.96
HKG,Hong Kong,Hong Kong,22.31,113.92
HND,Tokyo Haneda,Japan,35.55,139.78
IBZ,Ibiza,Spain,38.87,1.37
ICN,Seoul Incheon,South Korea,37.46,126.44
INN,Innsbruck,Austria,47.26,11.34
INV,Inverness,United Kingdom,57.54,-4.05
IST,Istanbul,Türkiye,41.28,28.75
JFK,New York JFK,United States,40.64,-73.78
JNB,Johannesburg,South Africa,-26.14,28.25
JRO,Kilimanjaro,Tanzania,-3.43,37.07
JTR,Santorini,Greece,36.4,25.48
KEF,Reykjavik,Iceland,63.99,-22.61
KIX,Osaka Kansai,Japan,34.43,135.24
KUL,Kuala Lumpur,Malaysia,2.75,101.71
LAX,Los Angeles,United States,33.94,-118.41
LGW,London Gatwick,United Kingdom,51.15,-0.19
LHR,London Heathrow,United Kingdom,51.47,-0.45
LIM,Lima,Peru,-12.02,-77.11
LIS,Lisbon,Portugal,38.77,-9.13
LJU,Ljubljana,Slovenia,46.22,14.46
LPA,Gran Canaria,Spain,27.93,-15.39
LYS,Lyon,France,45.73,5.08
MAD,Madrid,Spain,40.47,-3.56
MAH,Menorca,Spain,39.86,4.22
MAN,Manchester,United Kingdom,53.35,-2.27
MEL,Melbourne,Australia,-37.67,144.84
MEX,Mexico City,Mexico,19.44,-99.07
MIA,Miami,United States,25.79,-80.29
MRS,Marseille,France,43.44,5.21
MUC,Munich,Germany,48.35,11.79
MXP,Milan Malpensa,Italy,45.63,8.72
NAP,Naples,Italy,40.88,14.29
NBO,Nairobi,Kenya,-1.32,36.93
NCE,Nice,France,43.66,7.22
OPO,Porto,Portugal,41.24,-8.68
ORD,Chicago O'Hare,United States,41.98,-87.9
ORY,Paris Orly,France,48.72,2.38
OSL,Oslo,Norway,60.19,11.1
OVD,Asturias,Spain,43.56,-6.03
PDL,Ponta Delgada,Portugal,37.74,-25.7
PEK,Beijing,China,40.08,116.58
PMI,Palma de Mallorca,Spain,39.55,2.74
PNT,Puerto Natales,Chile,-51.67,-72.53
PPT,Papeete Tahiti,French Polynesia,-17.55,-149.61
PRG,Prague,Czechia,50.1,14.26
PVG,Shanghai Pudong,China,31.14,121.81
RAK,Marrakech,Morocco,31.61,-8.04
SCL,Santiago,Chile,-33.39,-70.79
SCQ,Santiago de Compostela,Spain,42.9,-8.42
SEA,Seattle,United States,47.45,-122.31
SFO,San Francisco,United States,37.62,-122.38
SIN,Singapore,Singapore,1.36,103.99
SVJ,Svolvær,Norway,68.24,14.67
SVQ,Seville,Spain,37.42,-5.89
SYD,Sydney,Australia,-33.95,151.18
TFN,Tenerife North,Spain,28.48,-16.34
TIV,Tivat,Montenegro,42.4,18.72
TLS,Toulouse,France,43.63,1.37
TPE,Taipei,Taiwan,25.08,121.23
VCE,Venice,Italy,45.51,12.35
VIE,Vienna,Austria,48.11,16.57
VLC,Valencia,Spain,39.49,-0.48
WAW,Warsaw,Poland,52.17,20.97
YUL,Montréal,Canada,45.47,-73.74
YVR,Vancouver,Canada,49.19,-123.18
YYC,Calgary,Canada,51.11,-114.02
YYZ,Toronto,Canada,43.68,-79.63
ZAG,Zagreb,Croatia,45.74,16.07
ZAZ,Zaragoza,Spain,41.67,-1.04
ZQN,Queenstown,New Zealand,-45.02,168.74
ZRH,Zürich,Switzerland,47.46,8.55`;
export type Airport = { code: string; city: string; country: string; lat: number; lng: number };
export const airports: Airport[] = raw.split("\n").map((l) => {
  const [code, city, country, lat, lng] = l.split(",");
  return { code, city, country, lat: +lat, lng: +lng };
});
export const airportByCode = Object.fromEntries(airports.map((a) => [a.code, a])) as Record<string, Airport>;
