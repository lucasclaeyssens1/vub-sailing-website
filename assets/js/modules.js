/* Analysis modules shown in the portal: one per boat class.
   To add a class later (e.g. ILCA): add an entry here AND the matching module on the analysis server
   (server/modules/<id>.py in the private repository). Field ids must match what the server expects.
   This file only describes the FORM; no analysis logic lives in the website. */
window.VUB_MODULES = [
  {
    id: "nacra17",
    name: "Nacra 17",
    reports: [
      {
        id: "session",
        label: { en: "Training session", nl: "Trainingssessie" },
        help: {
          en: "Daily debrief of one training: upload the boat's CSV export and fill in the gear.",
          nl: "Dagrapport van één training: upload de CSV-export van de boot en vul het materiaal in.",
        },
        files: [{ id: "file", label: { en: "Session CSV", nl: "Sessie-CSV" }, accept: ".csv", multiple: false }],
        fields: [
          { id: "venue", label: { en: "Venue (empty = from GPS)", nl: "Locatie (leeg = uit GPS)" }, type: "text" },
          { id: "mainsail", label: { en: "Mainsail no.", nl: "Grootzeil nr." }, type: "text", required: true, col: 3 },
          { id: "jib", label: { en: "Jib no.", nl: "Fok nr." }, type: "text", required: true, col: 3 },
          { id: "kite", label: { en: "Kite no.", nl: "Gennaker nr." }, type: "text", required: true, col: 3 },
          { id: "foil_starboard", label: { en: "Starboard foil", nl: "Stuurboord foil" }, type: "text", required: true, col: 3 },
          { id: "foil_port", label: { en: "Port foil", nl: "Bakboord foil" }, type: "text", required: true, col: 3 },
          { id: "boat", label: { en: "Boat", nl: "Boot" }, type: "select", required: true, col: 3,
            options: [["1", "1"], ["2", "2"], ["3", "3"]] },
          { id: "sea_state", label: { en: "Sea state", nl: "Zeegang" }, type: "select", required: true,
            options: [["flat", { en: "Flat", nl: "Vlak" }], ["small chop", { en: "Small chop", nl: "Kleine chop" }],
              ["chop", { en: "Chop", nl: "Chop" }], ["waves", { en: "Waves", nl: "Golven" }],
              ["big waves / swell", { en: "Big waves / swell", nl: "Grote golven / deining" }]] },
          { id: "wind_kn", label: { en: "Average wind (kn), only if there was no wind sensor", nl: "Gemiddelde wind (kn), enkel als er geen windsensor was" }, type: "number" },
        ],
      },
      {
        id: "sessions",
        label: { en: "Compare sessions", nl: "Sessies vergelijken" },
        help: {
          en: "Upload 2 to 6 session CSVs together. Each is analysed, then the sessions are compared, only with similar wind and sea state: which was best, and what did the best sessions have in common? Gear is optional (needed to compare gear).",
          nl: "Upload 2 tot 6 sessie-CSV's samen. Elke sessie wordt geanalyseerd en daarna vergeleken, enkel bij vergelijkbare wind en zeegang: welke was de beste, en wat hadden de beste sessies gemeen? Materiaal is optioneel (nodig om materiaal te vergelijken).",
        },
        files: [],
        fields: [],
        // repeated block per session: names get _1, _2, ... (the server reads file_1, sea_state_1, ...)
        sessions: {
          min: 2, max: 6,
          label: { en: "Session", nl: "Sessie" },
          add: { en: "+ Add session", nl: "+ Sessie toevoegen" },
          remove: { en: "Remove", nl: "Verwijderen" },
          file: { id: "file", label: { en: "Session CSV", nl: "Sessie-CSV" }, accept: ".csv" },
          fields: [
            { id: "sea_state", label: { en: "Sea state", nl: "Zeegang" }, type: "select", required: true,
              options: [["flat", { en: "Flat", nl: "Vlak" }], ["small chop", { en: "Small chop", nl: "Kleine chop" }],
                ["chop", { en: "Chop", nl: "Chop" }], ["waves", { en: "Waves", nl: "Golven" }],
                ["big waves / swell", { en: "Big waves / swell", nl: "Grote golven / deining" }]] },
            { id: "mainsail", label: { en: "Mainsail no. (optional)", nl: "Grootzeil nr. (optioneel)" }, type: "text", col: 3 },
            { id: "jib", label: { en: "Jib no. (optional)", nl: "Fok nr. (optioneel)" }, type: "text", col: 3 },
            { id: "kite", label: { en: "Kite no. (optional)", nl: "Gennaker nr. (optioneel)" }, type: "text", col: 3 },
            { id: "foil_starboard", label: { en: "Starboard foil (optional)", nl: "Stuurboord foil (optioneel)" }, type: "text", col: 3 },
            { id: "foil_port", label: { en: "Port foil (optional)", nl: "Bakboord foil (optioneel)" }, type: "text", col: 3 },
            { id: "wind_kn", label: { en: "Wind (kn), only without wind sensor", nl: "Wind (kn), enkel zonder windsensor" }, type: "number", col: 3 },
          ],
        },
      },
      {
        id: "compare",
        label: { en: "Compare two boats", nl: "Twee boten vergelijken" },
        help: {
          en: "Same training, two boats: our CSV first, then the training partner's file.",
          nl: "Zelfde training, twee boten: eerst onze CSV, dan het bestand van de trainingspartner.",
        },
        files: [
          { id: "file_a", label: { en: "Our boat (CSV)", nl: "Onze boot (CSV)" }, accept: ".csv", multiple: false },
          { id: "file_b", label: { en: "Training partner (CSV)", nl: "Trainingspartner (CSV)" }, accept: ".csv", multiple: false },
        ],
        fields: [],
      },
      {
        id: "regatta",
        label: { en: "Regatta (TracTrac)", nl: "Regatta (TracTrac)" },
        help: {
          en: "Zip the regatta folder with the TracTrac KML files (folders per race are fine) and upload the zip. Add the official results page for correct places.",
          nl: "Zip de regattamap met de TracTrac KML-bestanden (mappen per race mogen) en upload de zip. Voeg de pagina met officiële uitslagen toe voor de juiste plaatsen.",
        },
        files: [{ id: "archive", label: { en: "Regatta zip", nl: "Regatta-zip" }, accept: ".zip", multiple: false }],
        fields: [
          { id: "regatta_name", label: { en: "Regatta name", nl: "Naam regatta" }, type: "text", required: true },
          { id: "results_url", label: { en: "Official results page (optional)", nl: "Pagina officiële uitslagen (optioneel)" }, type: "url" },
          { id: "race", label: { en: "Report", nl: "Rapport" }, type: "select", required: true,
            options: [["overview", { en: "Whole regatta overview", nl: "Overzicht hele regatta" }],
              ["all", { en: "Overview + every race (slow)", nl: "Overzicht + elke race (traag)" }]] },
        ],
      },
    ],
  },
  { id: "ilca", name: "ILCA", soon: true, reports: [] },
  { id: "49er", name: "49er / FX", soon: true, reports: [] },
];
