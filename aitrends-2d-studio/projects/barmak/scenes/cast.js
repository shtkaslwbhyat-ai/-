// cast.js — one signature colour per recurring character, identical in every shot.
export const YOU = { top: 'hoodie', color: '#d64a33', head: 'none' };                                        // يوسف (you), red-orange hoodie
export const SALMA = { top: 'tshirt', color: '#f29ac0', head: 'ponytail', headColor: '#f29ac0', kid: true };  // little sister, pink
export const MOM = { top: 'dress', color: '#8a5ad6', head: 'bun' };                                           // mother, purple dress
export const DAD = { top: 'tshirt', color: '#3fb950', head: 'none' };                                         // father, green tee
export const LAYLA = { top: 'dress', color: '#f2c21a', head: 'bun', headColor: '#e9e4da', face: 'glasses' };  // grandmother, yellow dress, white bun
export const ADAM = { top: 'tshirt', color: '#3a6ea5', head: 'capBack', headColor: '#3a6ea5' };               // friend, blue tee + cap
export const MAYA = { top: 'labcoat', face: 'glasses', head: 'ponytail' };                                    // neurologist (fictional)
export const TEACHER = { top: 'suit', color: '#2a2a34', head: 'none', face: 'glasses' };
export const PLAIN = { top: 'none', head: 'none' };
export const CAST = { YOU, SALMA, MOM, DAD, LAYLA, ADAM, MAYA, TEACHER, PLAIN };
export const YOUKID = { ...YOU, kid: true };
export const POLICE = { top: 'suit', color: '#1e2a52', head: 'cap', headColor: '#1e2a52' };
export const BAKER = { top: 'tshirt', color: '#e8e0d0', head: 'none' };
export const WAITER = { top: 'suit', color: '#1a1a1a', head: 'none' };
export const GRANDPA = { top: 'suit', color: '#4a3a2a', head: 'fedora', headColor: '#3a2a1a' };
Object.assign(CAST, { YOUKID, POLICE, BAKER, WAITER, GRANDPA });
// episode 2 cast
export const KARIM = { top: 'hoodie', color: '#1fa38a', head: 'none' };                                    // كريم (you), teal hoodie
export const MARYAM = { top: 'dress', color: '#e8735a', head: 'hood', headColor: '#e8735a' };              // مريم, coral dress + headscarf
export const YOUNES = { top: 'tshirt', color: '#f2c21a', head: 'cap', headColor: '#f2c21a', kid: true };   // يونس, yellow cap
export const SAMER = { top: 'tshirt', color: '#8a5ad6', head: 'spiky' };                                    // سامر, purple tee
export const DOC = { top: 'labcoat', face: 'glasses', head: 'none' };
Object.assign(CAST, { KARIM, MARYAM, YOUNES, SAMER, DOC });
// episode 3 cast
export const SALIM = { top: 'hoodie', color: '#2f7fd6', head: 'none', face: 'glasses' };                  // سليم (you), blue hoodie + glasses
export const NOUR = { top: 'dress', color: '#f29ac0', head: 'ponytail', headColor: '#f29ac0', kid: true }; // نور, pink
export const HADI = { top: 'tshirt', color: '#3fb950', head: 'capBack', headColor: '#3fb950' };           // هادي, green
export const ANCHOR = { top: 'suit', color: '#30304a', head: 'none' };
Object.assign(CAST, { SALIM, NOUR, HADI, ANCHOR });
// episode 4 cast
export const YAZAN = { top: 'hoodie', color: '#e8a020', head: 'spiky' };                                   // يزن (you), amber hoodie
export const HUDA = { top: 'dress', color: '#2fa08a', head: 'hood', headColor: '#2fa08a' };               // هدى (mother), teal dress + headscarf
export const TAREQ = { top: 'tshirt', color: '#e04a3a', head: 'capBack', headColor: '#e04a3a' };          // طارق, red
export const COACH = { top: 'suit', color: '#1e3a6a', head: 'cap', headColor: '#1e3a6a' };
export const YAZANKID = { ...YAZAN, kid: true };
Object.assign(CAST, { YAZAN, HUDA, TAREQ, COACH, YAZANKID });
export const YAZANJ = { top: 'jersey', color: '#e8a020', color2: '#1a1a1a', number: '10', head: 'spiky' };  // يزن in team kit
export const TAREQJ = { top: 'jersey', color: '#e8a020', color2: '#1a1a1a', number: '7', head: 'capBack', headColor: '#e04a3a' };
export const RIVAL = { top: 'jersey', color: '#2f5fd6', color2: '#ffffff', number: '4', head: 'none' };
Object.assign(CAST, { YAZANJ, TAREQJ, RIVAL });
CAST.COACH = { top: 'tracksuit', color: '#1e3a6a', color2: '#ffffff', head: 'cap', headColor: '#1e3a6a' };
// episode 5 cast
export const OMAR = { top: 'hoodie', color: '#c8326e', head: 'curly' };                                   // عمر (you), magenta hoodie
export const OMARKID = { ...OMAR, kid: true };
export const SAWSAN = { top: 'dress', color: '#8a9a3a', head: 'hood', headColor: '#8a9a3a' };             // سوسن (mother), olive
export const YOUSEF = { top: 'suit', color: '#4a3a2a', head: 'fedora', headColor: '#3a2a1a', face: 'glasses' }; // جد يوسف
export const MEDIC = { top: 'suit', color: '#c83a3a', head: 'cap', headColor: '#c83a3a' };
Object.assign(CAST, { OMAR, OMARKID, SAWSAN, YOUSEF, MEDIC });
// episode 6 cast
export const ZAID = { top: 'hoodie', color: '#c8692a', head: 'spiky' };                                     // زيد (you), copper hoodie
export const LINA = { top: 'dress', color: '#f2c21a', head: 'ponytail', headColor: '#f2c21a', kid: true };  // لينا, yellow
export const NURSE = { top: 'dress', color: '#7ac8e0', head: 'bun', headColor: '#e8f4f8' };
export const SALEH = { top: 'tshirt', color: '#e8e0d0', head: 'cap', headColor: '#e8e0d0' };               // العم صالح (baker)
Object.assign(CAST, { ZAID, LINA, NURSE, SALEH });
// episode 7 cast
export const FARIS = { top: 'hoodie', color: '#8a2a3a', head: 'spiky' };                                   // فارس (you), maroon hoodie
export const FARISKID = { ...FARIS, kid: true };
export const RAMI = { top: 'tshirt', color: '#5ab0e8', head: 'capBack', headColor: '#5ab0e8' };            // رامي, sky blue
export const RAMIKID = { ...RAMI, kid: true };
export const FIRE = { top: 'suit', color: '#c8a020', head: 'cap', headColor: '#c83a3a' };                   // firefighter
Object.assign(CAST, { FARIS, FARISKID, RAMI, RAMIKID, FIRE });
// episode 8 cast (documentary: stylised stand-ins for real people)
export const SCIENTIST = { top: 'labcoat', face: 'glasses', head: 'bun', headColor: '#2a2026' };
export const DRWOMAN = { top: 'dress', color: '#5a7ad6', head: 'bun', headColor: '#3a2a2a' };
export const PAINTER = { top: 'dress', color: '#e05a8a', head: 'curly', headColor: '#3a2a2a' };
export const ZARQA = { top: 'dress', color: '#2f5fd6', head: 'hood', headColor: '#2f5fd6' };
export const MOKEN = { top: 'tshirt', color: '#2fa08a', head: 'none', kid: true };
export const OLDMAN = { top: 'suit', color: '#5a5a66', head: 'none' };
Object.assign(CAST, { SCIENTIST, DRWOMAN, PAINTER, ZARQA, MOKEN, OLDMAN });
// episode 9 cast (stand-ins for real people)
export const JOY = { top: 'dress', color: '#3a9a8a', head: 'bun', headColor: '#d8d0c0', face: 'glasses' };
export const LES = { top: 'suit', color: '#3a4a6a', head: 'none' };
export const LAB = { top: 'labcoat', face: 'glasses', head: 'none' };
Object.assign(CAST, { JOY, LES, LAB });
export const DIVER = { top: 'tshirt', color: '#1c2430', head: 'none' };                 // Maričić (reenactment), black wetsuit
export const SOBAT = { top: 'tshirt', color: '#2a3a52', head: 'none', face: 'glasses' }; // Šobat (reenactment)
export const NATALIA = { top: 'tshirt', color: '#1c2430', head: 'ponytail', headColor: '#e9d8a0' }; // Molchanova (reenactment)
export const BLAINE = { top: 'suit', color: '#24242c', head: 'none' };                 // Blaine (reenactment)
export const BAJAU = { top: 'tshirt', color: '#2fa08a', head: 'none' };
export const AMA = { top: 'dress', color: '#f0f0f0', head: 'bun', headColor: '#f0f0f0' };
Object.assign(CAST, { DIVER, SOBAT, NATALIA, BLAINE, BAJAU, AMA });
export const SAM = { top: 'tshirt', color: '#3a6ea5', head: 'none', face: 'glasses', kid: true };   // Sam Berns (reenactment)
export const LESLIE = { top: 'labcoat', head: 'bun', face: 'glasses' };                           // his mother, doctor
export const SCOTT = { top: 'labcoat', head: 'none' };                                            // his father, doctor
export const CALMENT = { top: 'dress', color: '#8a5ad6', head: 'bun', headColor: '#f0f0f0', face: 'glasses' };
export const BUTTON = { top: 'suit', color: '#5a4a3a', head: 'none' };
Object.assign(CAST, { SAM, LESLIE, SCOTT, CALMENT, BUTTON });
export const BOLT = { top: 'tshirt', color: '#f2d21a', head: 'none' };       // Bolt (reenactment), yellow Jamaica vest
export const BLAKE = { top: 'tshirt', color: '#2fa050', head: 'none' };      // Blake (reenactment)
export const GAY = { top: 'tshirt', color: '#2a4aa0', head: 'none' };
export const POWELL = { top: 'tshirt', color: '#e8e030', head: 'capBack', headColor: '#2a7a3a' };
export const HEALY = { top: 'labcoat', head: 'none' };
export const PATEK = { top: 'labcoat', head: 'ponytail' };
export const WELLS = { top: 'suit', color: '#3a3a44', head: 'none' };
export const EAGLEMAN = { top: 'tshirt', color: '#5a4a8a', head: 'none', face: 'glasses' };
Object.assign(CAST, { BOLT, BLAKE, GAY, POWELL, HEALY, PATEK, WELLS, EAGLEMAN });
export const SALINAS = { top: 'labcoat', head: 'none', face: 'glasses' };    // Joel Salinas (reenactment)
export const SINGER = { top: 'suit', color: '#5a3a6a', head: 'bun' };         // Tania Singer (reenactment)
export const KRAMER = { top: 'tshirt', color: '#3a5a9a', head: 'none' };
export const RIZZO = { top: 'labcoat', head: 'none' };
export const HICKOK = { top: 'suit', color: '#2a3a4a', head: 'none', face: 'glasses' };
export const PKD = { top: 'suit', color: '#4a3a2a', head: 'none', face: 'glasses' };
Object.assign(CAST, { SALINAS, SINGER, KRAMER, RIZZO, HICKOK, PKD });
export const COLLINS = { top: 'suit', color: '#1e2a52', head: 'cap', headColor: '#1e2a52' };  // PC Gary Collins (reenactment), police uniform
export const NEVILLE = { top: 'suit', color: '#3a3a44', head: 'none' };
export const RUSSELL = { top: 'labcoat', head: 'none', face: 'glasses' };
export const SACKS = { top: 'suit', color: '#5a4a3a', head: 'none', face: 'glasses' };
export const KANWISHER = { top: 'labcoat', head: 'bun' };
export const GAUTHIER = { top: 'labcoat', head: 'ponytail', face: 'glasses' };
export const KID2 = { top: 'tshirt', color: '#3fb950', head: 'none', kid: true };
Object.assign(CAST, { COLLINS, NEVILLE, RUSSELL, SACKS, KANWISHER, GAUTHIER, KID2 });
export const HARBISSON = { top: 'tshirt', color: '#2a2a30', head: 'none' };     // Neil Harbisson (reenactment)
export const NABOKOV = { top: 'suit', color: '#4a4a3a', head: 'none' };
export const NABOMOM = { top: 'dress', color: '#6a4a8a', head: 'bun' };
export const SIMNER = { top: 'labcoat', head: 'ponytail' };
export const RAMA = { top: 'suit', color: '#2a3a5a', head: 'none', face: 'glasses' };
export const MAURER = { top: 'labcoat', head: 'bun', face: 'glasses' };
Object.assign(CAST, { HARBISSON, NABOKOV, NABOMOM, SIMNER, RAMA, MAURER });
export const SM = { top: 'dress', color: '#3a7ab0', head: 'ponytail', headColor: '#2a1a10' };   // patient S.M. (reenactment, anonymous)
export const FEINSTEIN = { top: 'labcoat', head: 'none', face: 'glasses' };
export const HONNOLD = { top: 'tshirt', color: '#d0402a', head: 'none' };
export const JOSEPH = { top: 'labcoat', head: 'bun' };
export const BELYAEV = { top: 'suit', color: '#3a3a3a', head: 'none', face: 'glasses' };
export const GRIMMBOY = { top: 'tshirt', color: '#5a7a3a', head: 'none' };
Object.assign(CAST, { SM, FEINSTEIN, HONNOLD, JOSEPH, BELYAEV, GRIMMBOY });
export const URBAN = { top: 'tshirt', color: '#3a6ea5', head: 'none' };       // Tim Urban (reenactment)
export const CARSTENSEN = { top: 'suit', color: '#6a3a5a', head: 'bun', face: 'glasses' };
export const MITCH = { top: 'suit', color: '#2a3a4a', head: 'none' };
export const MORRIE = { top: 'suit', color: '#8a6a4a', head: 'none', face: 'glasses' };
export const WARE = { top: 'labcoat', head: 'ponytail' };
export const WALDINGER = { top: 'suit', color: '#3a3a44', head: 'none', face: 'glasses' };
Object.assign(CAST, { URBAN, CARSTENSEN, MITCH, MORRIE, WARE, WALDINGER });
// episode 18 cast (stranger brother)
export const SAMI = { top: 'hoodie', color: '#2f7fd6', head: 'none' };                       // سامي, twin raised with you, blue hoodie
export const BRO = { top: 'tshirt', color: '#8a7a5a', head: 'none' };                         // the new brother by blood, worn khaki tee
export const JORGE = { top: 'suit', color: '#30405a', head: 'none' };
export const WILLIAM = { top: 'labcoat', color: '#e8e0d0', head: 'none' };                    // butcher's white coat
export const CARLOS = { top: 'tshirt', color: '#c8642a', head: 'none' };
export const WILBER = { top: 'tshirt', color: '#5a8a3a', head: 'cap', headColor: '#5a8a3a' };
export const COWORKER = { top: 'dress', color: '#3fb9a0', head: 'ponytail', headColor: '#3fb9a0' };
export const SEGAL = { top: 'suit', color: '#6a3a5a', head: 'bun', face: 'glasses' };
export const TRUCKER = { top: 'tshirt', color: '#3a5a8a', head: 'cap', headColor: '#3a5a8a' };
export const RICHMAN = { top: 'suit', color: '#1a1a1a', head: 'none' };
export const CAPGRAS = { top: 'suit', color: '#2a2a34', head: 'none', face: 'glasses' };
export const CAPWOMAN = { top: 'dress', color: '#8a3a3a', head: 'bun' };
export const HIRSTEIN = { top: 'tshirt', color: '#5a5a7a', head: 'none', face: 'glasses' };
export const DSPAT = { top: 'tshirt', color: '#7a6a5a', head: 'none' };
Object.assign(CAST, { SAMI, BRO, JORGE, WILLIAM, CARLOS, WILBER, COWORKER, SEGAL, TRUCKER, RICHMAN, CAPGRAS, CAPWOMAN, HIRSTEIN, DSPAT });
// episode 19 cast (last child)
export const STUDENT = { top: 'suit', color: '#1e2a52', head: 'ponytail', headColor: '#1e2a52' };   // Japanese schoolgirl uniform (unnamed)
export const KRKID = { top: 'tshirt', color: '#f2c21a', head: 'ponytail', headColor: '#f2c21a', kid: true }; // Korean first-grader (unnamed)
export const GRANNY = { top: 'dress', color: '#a06a8a', head: 'bun', headColor: '#e9e4da' };
export const AYANO = { top: 'dress', color: '#5a7a9a', head: 'bun', headColor: '#e9e4da' };
export const PDJAMES = { top: 'suit', color: '#4a2a3a', head: 'bun', headColor: '#e9e4da', face: 'glasses' };
export const REPORTER = { top: 'suit', color: '#2a3a4a', head: 'none' };
export const MINISTER = { top: 'suit', color: '#1a1a1a', head: 'none' };
export const OLDNEIGH = { top: 'suit', color: '#6a5a3a', head: 'fedora', headColor: '#4a3a2a' };
Object.assign(CAST, { STUDENT, KRKID, GRANNY, AYANO, PDJAMES, REPORTER, MINISTER, OLDNEIGH });
// episode 20 cast (breathe underwater)
export const KYLSTRA = { top: 'labcoat', head: 'none', face: 'glasses' };
export const CLARK = { top: 'labcoat', head: 'none' };
export const GOLLAN = { top: 'suit', color: '#3a4a3a', head: 'none', face: 'glasses' };
export const SHAFFER = { top: 'labcoat', head: 'none', headColor: '#3a3a3a' };
export const CAMERON = { top: 'tshirt', color: '#2a2a2a', head: 'cap', headColor: '#2a2a2a' };
Object.assign(CAST, { KYLSTRA, CLARK, GOLLAN, SHAFFER, CAMERON });
// episode 21 cast (faster than lightning)
export const SULLIVAN = { top: 'suit', color: '#5a6a3a', head: 'fedora', headColor: '#6a5a3a' };   // park ranger
export const YEAGER = { top: 'suit', color: '#6a5a3a', head: 'none' };                              // pilot jacket
export const STAPP = { top: 'suit', color: '#3a4a6a', head: 'none', face: 'glasses' };
Object.assign(CAST, { SULLIVAN, YEAGER, STAPP });
// episode 22 cast (mom younger)
export const MOMKID = { ...MOM, kid: true };
export const YAMANAKA = { top: 'labcoat', head: 'none', face: 'glasses' };
export const TAKAHASHI = { top: 'labcoat', head: 'none' };
export const GURDON = { top: 'suit', color: '#4a4a3a', head: 'none', face: 'glasses' };
export const HORVATH = { top: 'tshirt', color: '#3a4a6a', head: 'none', face: 'glasses' };
export const REISBERG = { top: 'suit', color: '#2a3a4a', head: 'none', face: 'glasses' };
export const ALZHEIMER = { top: 'suit', color: '#1a1a1a', head: 'none', face: 'glasses' };
export const AUGUSTE = { top: 'dress', color: '#6a5a6a', head: 'bun', headColor: '#4a3a3a' };
export const BELMONTE = { top: 'labcoat', head: 'none' };
export const SINCLAIR = { top: 'suit', color: '#2a2a3a', head: 'none' };
Object.assign(CAST, { MOMKID, YAMANAKA, TAKAHASHI, GURDON, HORVATH, REISBERG, ALZHEIMER, AUGUSTE, BELMONTE, SINCLAIR });
// episode 23 cast (secrets)
export const SLEPIAN = { top: 'suit', color: '#2a3a5a', head: 'none' };
export const WARREN = { top: 'tshirt', color: '#5a3a2a', head: 'none', face: 'glasses' };
export const PENNEBAKER = { top: 'suit', color: '#3a3a2a', head: 'none', face: 'glasses' };
export const LENGSFELD = { top: 'dress', color: '#3a5a7a', head: 'bun', headColor: '#6a4a2a' };
export const KNUD = { top: 'suit', color: '#4a4a4a', head: 'none', face: 'glasses' };
export const GAUCK = { top: 'suit', color: '#1a1a2a', head: 'none' };
export const STASI = { top: 'suit', color: '#3a3a30', head: 'fedora', headColor: '#2a2a22' };
Object.assign(CAST, { SLEPIAN, WARREN, PENNEBAKER, LENGSFELD, KNUD, GAUCK, STASI });
// ep24 — grandson body
export const STEVENSON = { top: 'suit', color: '#4a4a5a', head: 'none' };
export const LOFTUS = { top: 'dress', color: '#7a3a4a', head: 'bun', headColor: '#d8c8a8' };
export const SHAW = { top: 'dress', color: '#2a5a6a', head: 'bun', headColor: '#e8d8a8' };
export const BERNSTEIN = { top: 'suit', color: '#3a3a4a', head: 'fedora', headColor: '#2a2a2a' };
export const VIRGINIA = { top: 'dress', color: '#8a6a3a', head: 'bun', headColor: '#4a2a1a' };
export const PRICE = { top: 'dress', color: '#5a3a7a', head: 'bun', headColor: '#3a2a1a' };
export const MCGAUGH = { top: 'suit', color: '#2a4a3a', head: 'none' };
export const NADER = { top: 'tshirt', color: '#3a5a8a', head: 'none' };
export const BRUNET = { top: 'suit', color: '#5a4a3a', head: 'none' };
Object.assign(CAST, { STEVENSON, LOFTUS, SHAW, BERNSTEIN, VIRGINIA, PRICE, MCGAUGH, NADER, BRUNET });
// 2026-12-07 animals episode
export const SLOBO = { top: 'suit', color: '#5a6a4a', head: 'none', face: 'glasses' };                        // Con Slobodchikoff
export const YOVEL = { top: 'tshirt', color: '#2a4a6a', head: 'none' };                                        // Yossi Yovel
export const BRIEFER = { top: 'labcoat', head: 'ponytail', headColor: '#8a5a3a' };                             // Elodie Briefer
export const PFUNGST = { top: 'suit', color: '#3a3a44', head: 'none', face: 'glasses' };                       // Oskar Pfungst, 1907
export const VONOSTEN = { top: 'suit', color: '#2a2a2a', head: 'cap', headColor: '#2a2a2a' };                  // Wilhelm von Osten
export const CARTMAN = { top: 'tshirt', color: '#c8a050', head: 'cap', headColor: '#d64a33' };                 // calèche driver
export const FARMER = { top: 'tshirt', color: '#6a8a4a', head: 'cap', headColor: '#e8e0d0' };                  // Ourika farmer
export const GIRL = { top: 'dress', color: '#2a9ad6', head: 'ponytail', kid: true };                           // dog's owner
Object.assign(CAST, { SLOBO, YOVEL, BRIEFER, PFUNGST, VONOSTEN, CARTMAN, FARMER, GIRL });
// episode 26 (glass body) cast
export const GUTERSTAM = { top: 'labcoat', head: 'none', face: 'glasses' };                                // أرفيد غوترستام (Karolinska)
export const PLATO = { top: 'dress', color: '#e8e0d0', head: 'none' };                                     // أفلاطون (robe)
export const PENDRY = { top: 'suit', color: '#2a3a5a', head: 'none', face: 'glasses' };                    // جون بندري
export const PERELMAN = { top: 'suit', color: '#3a2a2a', head: 'none', face: 'glasses' };                  // ياكوف بيرلمان
export const HGWELLS = { top: "suit", color: "#2a2a2a", head: "none" };
export const BOATMAN = { top: 'tshirt', color: '#e8e0d0', head: 'cap', headColor: '#e8e0d0' };             // ملّاح العبرة
export const GOLDSMITH = { top: 'tshirt', color: '#f2ead8', head: 'none' };                                // صاحب دكان الذهب
export const TOURIST = { top: 'tshirt', color: '#2ab0c8', head: 'cap', headColor: '#f2c21a' };
export const RIDER = { top: 'tracksuit', color: '#e8501a', color2: '#ffffff', head: 'cap', headColor: '#e8501a' };
export const KID = { top: 'tshirt', color: '#f2c21a', head: 'none', kid: true };
export const LADY = { top: 'dress', color: '#2a8a6a', head: 'hood', headColor: '#1a1a1a' };
Object.assign(CAST, { GUTERSTAM, PLATO, PENDRY, PERELMAN, HGWELLS, BOATMAN, GOLDSMITH, TOURIST, RIDER, KID, LADY });
// episode 27 (never stop growing) cast
export const WADLOW = { top: 'suit', color: '#3a3a4a', head: 'none', face: 'glasses' };                    // روبرت وادلو
export const KOSEN = { top: 'suit', color: '#2a2a2a', head: 'none' };                                      // سلطان كوسن
export const GALILEO = { top: 'trench', color: '#3a2a20', head: 'none' };                                   // غاليليو (رداء)
export const HALDANE = { top: 'suit', color: '#4a3a2a', head: 'none', face: 'glasses' };                   // جون هالدين
export const SISTER = { top: 'dress', color: '#f29ac0', head: 'ponytail', headColor: '#f29ac0', kid: true };
Object.assign(CAST, { WADLOW, KOSEN, GALILEO, HALDANE, SISTER });
// episode 28 (limitless strength) cast
export const SCHUELKE = { top: 'labcoat', color: '#f4f4f4', head: 'none', face: 'glasses' };
export const IKAI = { top: 'labcoat', color: '#f4f4f4', head: 'none' };
export const LYDIA = { top: 'trench', color: '#3a6a9a', head: 'none' };
export const JADD = { top: 'trench', color: '#f4f0e4', head: 'none' };
export const GRANDMA = { top: 'dress', color: '#2a2a2a', head: 'none' };
export const BROTHER = { top: 'tshirt', color: '#3aa0d8', head: 'none', kid: true };
Object.assign(CAST, { SCHUELKE, IKAI, LYDIA, JADD, GRANDMA, BROTHER });
// episode 29 cast (heat & cold)
export const JULIUS = { top: 'labcoat', face: 'glasses', head: 'none' };                                   // David Julius
export const PATAP = { top: 'suit', color: '#3a4a6a', head: 'none' };                                        // Ardem Patapoutian
export const GIESB = { top: 'tracksuit', color: '#1a5a9a', color2: '#ffffff', head: 'beanie', headColor: '#d62a2a' }; // Gordon Giesbrecht
Object.assign(CAST, { JULIUS, PATAP, GIESB });
// episode 30 cast (no food)
export const BARB = { top: 'tshirt', color: '#5a7aa0', head: 'none' };                                      // Angus Barbieri
export const KEYS = { top: 'labcoat', face: 'glasses', head: 'none' };                                      // Ancel Keys
Object.assign(CAST, { BARB, KEYS });
// episode 31 cast (all languages — Dubai)
export const FAZAH = { top: 'suit', color: '#3a3a52', head: 'none', face: 'glasses' };
export const KREBS = { top: 'suit', color: '#2a2a22', head: 'fedora', headColor: '#2a2a22' };
export const ANIL = { top: 'tracksuit', color: '#2aa04a', color2: '#ffffff', head: 'cap', headColor: '#2aa04a' };
export const CNGRAN = { top: 'dress', color: '#c84a5a', head: 'bun', headColor: '#e9e4da' };
export const CNSON = { top: 'tshirt', color: '#4a6a9a', head: 'none' };
export const RUSLADY = { top: 'dress', color: '#4ab0d8', head: 'ponytail', headColor: '#f0d890' };
export const PROF = { top: 'dress', color: '#6a3a5a', head: 'bun', headColor: '#3a2a1a', face: 'glasses' };
export const HOST = { top: 'suit', color: '#8a1a2a', head: 'none' };
export const STROOP = { top: 'suit', color: '#3a3a3a', head: 'none', face: 'glasses' };
export const CHERRY = { top: 'suit', color: '#2a3a4a', head: 'none' };
Object.assign(CAST, { FAZAH, KREBS, ANIL, CNGRAN, CNSON, RUSLADY, PROF, HOST, STROOP, CHERRY });
export const SIFFRE = { top: 'tracksuit', color: '#d6822a', head: 'beanie', headColor: '#3a3a3a' };
export const FOLLINI = { top: 'tshirt', color: '#3a8ac8', head: 'curly', headColor: '#2a1a10' };
export const FLAMINI = { top: 'hoodie', color: '#c83a5a', head: 'ponytail', headColor: '#5a3a20' };
export const YOULONG = { ...YOU, head: 'curly', headColor: '#2a1a10' };
Object.assign(CAST, { SIFFRE, FOLLINI, FLAMINI, YOULONG });
// ep33 — every dream
export const ASERINSKY = { top: 'labcoat', face: 'glasses', head: 'none' };
export const ARMOND = { top: 'tshirt', color: '#5a8ac8', head: 'none', kid: true };
export const NARCO = { top: 'tshirt', color: '#7a6ab0', head: 'curly', headColor: '#3a2a1a' };
export const MAZUREK = { top: 'hoodie', color: '#4a4a5a', head: 'none' };
Object.assign(CAST, { ASERINSKY, ARMOND, NARCO, MAZUREK });
// episode 34 cast (seeing with fingers, Beirut)
export const BLINDMAN = { top: 'suit', color: '#5a5a6a', head: 'none', face: 'sunglasses' };              // volunteer in Bach-y-Rita's chair, 1969
export const BACHYRITA = { top: 'labcoat', face: 'glasses', head: 'none' };                               // Paul Bach-y-Rita
export const VOLUNT = { top: 'tshirt', color: '#7a8a9a', head: 'none' };                                  // Harvard 2008 volunteers (blindfolded)
export const LOUIS = { top: 'suit', color: '#2a3a6a', head: 'curly', headColor: '#3a2a1a', kid: true, face: 'sunglasses' }; // Louis Braille as a boy
export const EYEDOC = { top: 'labcoat', head: 'bun', headColor: '#2a1a10', face: 'glasses' };            // eye doctor in Ashrafieh (fictional)
export const BLINDWOMAN = { top: 'dress', color: '#4a7a8a', head: 'bun', headColor: '#5a4030', face: 'sunglasses' }; // Hamilton et al. 2000 case
export const ERIK = { top: 'tracksuit', color: '#d6382a', color2: '#1a1a1a', head: 'beanie', headColor: '#1a1a1a', face: 'sunglasses' }; // Erik Weihenmayer
export const KID1 = { top: 'tshirt', color: '#e0902a', head: 'none', kid: true };
export const KID3 = { top: 'dress', color: '#3ab0a0', head: 'ponytail', headColor: '#3ab0a0', kid: true };
export const MOM2 = { top: 'dress', color: '#a05a3a', head: 'hood', headColor: '#a05a3a' };
Object.assign(CAST, { BLINDMAN, BACHYRITA, VOLUNT, LOUIS, EYEDOC, BLINDWOMAN, ERIK, KID1, KID3, MOM2 });
// episode 35 cast (sleep learning, Tunis)
export const LEILA = { top: 'dress', color: '#2fa0c8', head: 'ponytail', headColor: '#2a2026' };      // ليلى، أخت "أنت" المراهقة
Object.assign(CAST, { LEILA });
// episode 36 cast (everyone obeys, Jeddah)
export const MAJED = { top: 'suit', color: '#2a2e3a', face: 'glasses', head: 'none' };          // ماجد، المدير
export const FAHD = { top: 'tshirt', color: '#2f8a5a', head: 'cap', headColor: '#1e5a3a' };     // فهد، صديقك
export const YSF = { top: 'hoodie', color: '#3a7ac8', head: 'none', kid: true };                // يوسف، أخوك الصغير
export const GUARD = { top: 'jersey', color: '#2a3a5a', head: 'cap', headColor: '#2a3a5a' };    // حارس بزي رسمي
export const EXPER = { top: 'labcoat', color: '#8a8a8e', head: 'none', face: 'glasses' };       // المجرب بالمعطف الرمادي
export const VOL = { top: 'tshirt', color: '#8a6a4a', head: 'none' };                           // المتطوع (المعلّم)
export const LEARNER = { top: 'tshirt', color: '#6a7a8a', head: 'none' };                       // المتعلّم (ممثل)
export const ASCHP = { top: 'tshirt', color: '#c8a040', head: 'none' };                         // المشارك الحقيقي في تجربة آش
export const UNCLE = { top: 'dress', color: '#f2f2ee', head: 'hood', headColor: '#f2f2ee' };    // عمك بالثوب والشماغ
Object.assign(CAST, { MAJED, FAHD, YSF, GUARD, EXPER, VOL, LEARNER, ASCHP, UNCLE });
// episode 37 cast (Kuwait, no desalination)
export const GRANDPA2 = { top: 'dress', color: '#f2f0ea', head: 'hood', headColor: '#f4f4f0', face: 'glasses' }; // بو ناصر، دشداشة وغترة بيضاء
export const SARA = { top: 'dress', color: '#2a7a8a', head: 'hood', headColor: '#1e1e2a' };                     // سارة الصيدلانية
export const BADR = { top: 'tshirt', color: '#f2a31a', head: 'cap', headColor: '#f2a31a', kid: true };          // بدر صغيرًا
export const BADR2 = { top: 'tshirt', color: '#f2a31a', head: 'spiky' };                                         // بدر شابًا
export const HOARDER = { top: 'dress', color: '#d8ceb0', head: 'hood', headColor: '#c83a3a' };                  // أبو مشعل، شماغ أحمر
export const MISHAL = { top: 'tshirt', color: '#8a5ad6', head: 'curly', kid: true };                             // مشعل
export const KANDARI = { top: 'tshirt', color: '#b89a6a', head: 'headband', headColor: '#e8e0c8' };              // الكندري
Object.assign(CAST, { GRANDPA2, SARA, BADR, BADR2, HOARDER, MISHAL, KANDARI });
// episode 38 cast (Amman, no postponing)
export const LANA = { top: 'dress', color: '#ff7ab8', head: 'ponytail', headColor: '#3a2418', kid: true };   // لانا، 6 سنوات
export const ZAID2 = { top: 'tshirt', color: '#2a8ad6', head: 'capBack', headColor: '#1e3a6a' };              // زيد، صديقك
export const MOM3 = { top: 'dress', color: '#6a4ab0', head: 'hood', headColor: '#2a2236' };                   // أمك
export const RESEARCHER = { top: 'labcoat', head: 'none', face: 'glasses' };
Object.assign(CAST, { LANA, ZAID2, MOM3, RESEARCHER });
// episode 39 cast — Shubra 1989
export const MKID = { top: 'tshirt', color: '#3fb950', head: 'spiky', headColor: '#2a1a10', kid: true };   // محمود طفلًا (نفس أخضر الأب)
export const DAD2 = { top: 'tshirt', color: '#3fb950', head: 'none', face: 'glasses' };                    // محمود اليوم، 47
export const GRANDPA3 = { top: 'suit', color: '#5a5a6a', head: 'none' };                                    // الجد سائق الأتوبيس (+ شارب)
export const GRANDMA3 = { top: 'dress', color: '#2a4a6a', head: 'hood', headColor: '#1a2a3a' };             // الجدة
export const BULLY = { top: 'tshirt', color: '#8a3a2a', head: 'curly', headColor: '#1a1a1a', kid: true };   // ولد الصف السادس
export const PRINCIPAL = { top: 'suit', color: '#2a3a2a', head: 'none', face: 'glasses' };                  // الناظر
Object.assign(CAST, { MKID, DAD2, GRANDPA3, GRANDMA3, BULLY, PRINCIPAL });
// ===== episode 40 «آخر إنسان» =====
export const NOOR = { top: 'dress', color: '#2a8a8a', head: 'hood', headColor: '#1e5a5a' };                     // نور — كاتبة الرسالة في الموصل
export const ISHI = { top: 'tshirt', color: '#8a6a4a', head: 'none' };                                          // إيشي 1911 (تمثيل)
Object.assign(CAST, { NOOR, ISHI });
// ===== episode 41 «ثمن الكذبة» — Muttrah family
export const JADDSALIM = { top: 'dress', color: '#f2f0ea', head: 'hood', headColor: '#e8e0c8', face: 'glasses' };   // الجد سالم: دشداشة ومصر
export const ABU = { top: 'dress', color: '#f4f2ec', head: 'cap', headColor: '#d8b860' };                      // الأب: دشداشة وكمة
export const UMM = { top: 'dress', color: '#6a4ab0', head: 'hood', headColor: '#2a2236' };                     // الأم
export const HAMAD = { top: 'tshirt', color: '#2a8ad6', head: 'spiky', headColor: '#1a1a1a' };                 // الأخ حمد
export const REEM = { top: 'dress', color: '#f29ac0', head: 'ponytail', headColor: '#2a1a10', kid: true };     // ريم، 4 سنوات
export const ABUKH = { top: 'dress', color: '#d8d0c0', head: 'cap', headColor: '#8a3a2a' };                    // الجار أبو خالد
export const GWKID = { top: 'tshirt', color: '#4a6aa8', head: 'none', kid: true };                             // واشنطن طفلًا
export const GWDAD = { top: 'suit', color: '#4a3a2a', head: 'none' };
export const PEEKKID = { top: 'tshirt', color: '#f2c21a', head: 'none', kid: true };
Object.assign(CAST, { JADDSALIM, ABU, UMM, HAMAD, REEM, ABUKH, GWKID, GWDAD, PEEKKID });
// ===== episode 42 «جدّ جدّك» — Muharraq 1926
export const RASHID = { top: 'tshirt', color: '#d8cfb8', head: 'spiky', headColor: '#1a1a1a' };              // راشد، الغواص الشاب (جدّ جدّك)
export const NOKHAD = { top: 'dress', color: '#f2f0ea', head: 'hood', headColor: '#e8e2d0', face: 'glasses' }; // النوخذة
export const TAWWASH = { top: 'dress', color: '#5a3a1a', head: 'hood', headColor: '#ffffff' };               // الطواش، بشت بني
export const NAHHAM = { top: 'dress', color: '#c8b898', head: 'cap', headColor: '#ffffff' };                 // النهّام
export const SAIB = { top: 'tshirt', color: '#a89070', head: 'none' };                                       // السيب
export const MIKI = { top: 'suit', color: '#2a2a30', head: 'none', face: 'glasses' };                        // ميكيموتو
export const JADDNOW = { top: 'dress', color: '#f2f0ea', head: 'hood', headColor: '#f4f4f0', face: 'glasses' }; // جدك اليوم
Object.assign(CAST, { RASHID, NOKHAD, TAWWASH, NAHHAM, SAIB, MIKI, JADDNOW });
// episode 43 cast — «توأمك»
export const TWIN = { top: 'hoodie', color: '#2f7fd6', head: 'none' };                                    // حمد، توأمك (هودي أزرق)
export const TWINOLD = { top: 'dress', color: '#f2f0ea', head: 'hood', headColor: '#f4f4f0', face: 'glasses' }; // حمد بعد 40 سنة (كندورة وغترة)
export const MOMT = { top: 'dress', color: '#8a5ad6', head: 'hood', headColor: '#22222c' };                 // أمك (شيلة سوداء)
export const GRANDSON = { top: 'hoodie', color: '#2f7fd6', head: 'none', kid: true };                     // حفيد حمد
export const TWINWIFE = { top: 'dress', color: '#1fa38a', head: 'hood', headColor: '#22222c' };           // زوجة حمد
export const ASTRO = { top: 'suit', color: '#e8ecf4', color2: '#3a6ea5', head: 'none' };                  // رائد فضاء (تمثيل)
export const ENGR = { top: 'labcoat', face: 'glasses', head: 'none' };                                     // مهندسة المهمة (خيالية)
Object.assign(CAST, { TWIN, TWINOLD, MOMT, GRANDSON, TWINWIFE, ASTRO, ENGR });
// ===== episode 44 «وزير هارون الرشيد» — Abbasid Baghdad ~800 (YOU in the hoodie stays for the first shot)
export const YOUVIZ = { top: 'dress', color: '#e0552a', color2: '#f2c21a', head: 'turban', headColor: '#f4f2ec', headTrim: '#f2c21a' }; // «أنت» وزيرًا: عباءة حمراء برتقالية وعمامة بيضاء بجوهرة
export const HARUN = { top: 'dress', color: '#2a2634', color2: '#d4a840', head: 'qalansuwa', headColor: '#1e1b26', headTrim: '#d4a840' }; // هارون الرشيد: سواد العباسيين، قلنسوة طويلة بإطار ذهبي
export const YAHYA = { top: 'dress', color: '#cfcac0', head: 'turban', headColor: '#f6f4ee' };                    // يحيى البرمكي (عجوز): عباءة رمادية فاتحة، عمامة بيضاء
export const JAFAR = { top: 'dress', color: '#22386a', color2: '#c8a040', head: 'turban', headColor: '#eee8da' }; // جعفر البرمكي: أزرق داكن بإطار ذهبي
export const FADL = { top: 'dress', color: '#2f8a4a', head: 'turban', headColor: '#eee8da' };                    // الفضل البرمكي: أخضر
export const MASRUR = { top: 'dress', color: '#7a1e22', head: 'turban', headColor: '#6a2a30' };                  // مسرور، رئيس الحرس: أحمر داكن وعمامة داكنة
export const COURT1 = { top: 'dress', color: '#8a6a3a', head: 'turban', headColor: '#d8c8a0' };                  // حاشية 1: بني ذهبي
export const COURT2 = { top: 'dress', color: '#5a4a7a', head: 'turban', headColor: '#c8c0d8' };                  // حاشية 2: بنفسجي باهت
export const SCHOLAR = { top: 'dress', color: '#2f7a8a', head: 'turban', headColor: '#e8e2d0' };                 // عالم بيت الحكمة: فيروزي
export const ABGUARD = { top: 'tshirt', color: '#3a3442', legs: '#24202a', head: 'qalansuwa', headColor: '#24202a', headColor2: '#3a3442', headTrim: '#8a7a5a' }; // حارس عباسي (GUARD محجوز لحلقة 36)
export const IBNMUQLA = { top: 'dress', color: '#6a4a2a', head: 'turban', headColor: '#ece6d6' };                // ابن مقلة الخطاط (تمثيل): بني
export const YOUDAD = { top: 'dress', color: '#c8b07a', head: 'turban', headColor: '#f2eee4' };                  // أبو «أنت»: بيج
export const YOUBRO = { top: 'dress', color: '#e8923a', head: 'turban', headColor: '#f2eee4' };                  // أخو «أنت»: برتقالي كهرماني
Object.assign(CAST, { YOUVIZ, HARUN, YAHYA, JAFAR, FADL, MASRUR, COURT1, COURT2, SCHOLAR, ABGUARD, IBNMUQLA, YOUDAD, YOUBRO });
