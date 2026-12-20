// Stufe 65 (Rainer): „Viel mehr Tipps und einzeln, nicht immer die
// gleichen, wenn man die anspricht.“ Jeder NPC hat jetzt einen eigenen,
// großen Tipp-Pool: nach Beruf/Rolle, nach Ort und allgemein gemischt,
// per Namens-Hash versetzt und bei jedem Ansprechen weiterdrehend.
// Früher fielen hunderte Bewohner auf denselben einen „sim“-Tipp zurück.

// Repo-Port Stufe 65: Die Welt ist hier 1,7× skaliert (WORLD_SCALE in
// state.ts). PLACES unten bleiben Rohkoordinaten der Muse-Welt und
// werden beim Laden skaliert; Aufrufe kommen mit Runtime-Positionen
// (npc.home). Tiefenstadt ist Instanz: x=4000 statt 1500, nie skaliert.
const WORLD_SCALE = 1.7;

export interface TipNpc {
  name: string;
  role: string;
  x: number;
  z: number;
}

/** Siedlungen mit Namen – für Ort-Tipps und {place} in Dialogen. */
const PLACES_RAW: { name: string; x: number; z: number; r: number }[] = [
  { name: "Grauwacht", x: 0, z: 72, r: 95 },
  { name: "Handwerksviertel von Grauwacht", x: 76, z: 77, r: 55 },
  { name: "Salzhafen", x: -165, z: 86, r: 70 },
  { name: "Grünau", x: -98, z: 48, r: 45 },
  { name: "Rebenhain", x: -258, z: 52, r: 50 },
  { name: "Sturmblick", x: 132, z: 18, r: 40 },
  { name: "Aschenwacht", x: 208, z: -188, r: 45 },
  { name: "Feste Königsblick", x: 30, z: -430, r: 85 },
  { name: "Smaragdwacht", x: 560, z: -120, r: 85 },
  { name: "Kronenstadt Auralia", x: 660, z: -440, r: 125 },
  { name: "Sturmhafen", x: -285, z: 228, r: 55 },
  { name: "Yumara", x: 235, z: 222, r: 55 },
  { name: "Blattheim", x: 264, z: 202, r: 40 },
  { name: "Noctara", x: -1020, z: -40, r: 120 },
  { name: "Mondhafen", x: -640, z: 190, r: 60 },
  { name: "Silberdorf", x: -800, z: 120, r: 52 },
  { name: "Sternenau", x: -1140, z: -360, r: 55 },
  { name: "Kristalldorf", x: -1220, z: -180, r: 55 },
  { name: "Silberhain", x: -700, z: -80, r: 55 },
  { name: "Silberacker", x: -724, z: 28, r: 52 },
  { name: "Lichterau", x: -1004, z: -216, r: 52 },
  { name: "Moorhof", x: -1084, z: 132, r: 50 },
  { name: "Sternenfeld", x: -1004, z: -452, r: 52 },
  { name: "Schattenlager", x: -1180, z: 40, r: 45 },
  { name: "Mondbahnhof Noctara", x: -1020, z: 66, r: 45 },
  { name: "Klingenhafen", x: -1020, z: 980, r: 120 },
  { name: "Sturmbahnhof Klingenhafen", x: -1020, z: 1086, r: 45 },
  { name: "Rotsegel", x: -700, z: 760, r: 58 },
  { name: "Sturmacker", x: -800, z: 1080, r: 55 },
  { name: "Segelhafen", x: -640, z: 1180, r: 62 },
  { name: "Mühlenau", x: -1004, z: 1240, r: 55 },
  { name: "Felsenwacht", x: -1220, z: 1080, r: 58 },
  { name: "Klingenlager", x: -1180, z: 820, r: 48 },
  { name: "Wrackdorf", x: -1140, z: 1400, r: 55 },
  { name: "Tiefenstadt", x: 1500, z: 2150, r: 260 },
];

export const PLACES: { name: string; x: number; z: number; r: number }[] =
  PLACES_RAW.map((p) => p.name === "Tiefenstadt"
    ? { name: p.name, x: 4000, z: 2150, r: p.r }
    : { name: p.name, x: p.x * WORLD_SCALE, z: p.z * WORLD_SCALE, r: p.r * WORLD_SCALE });

/** Nächster Siedlungsname zu einer Position (für {place} + Ort-Tipps). */
export function placeNameAt(x: number, z: number): string {
  let best = "";
  let bestScore = Infinity;
  for (const p of PLACES) {
    const d = Math.hypot(x - p.x, z - p.z);
    const score = d - p.r * 0.4;
    if (d < p.r + 70 * WORLD_SCALE && score < bestScore) {
      bestScore = score;
      best = p.name;
    }
  }
  if (best) return best;
  if (x < -470 * WORLD_SCALE && z >= 620 * WORLD_SCALE) return "den Sturmlanden";
  if (x < -470 * WORLD_SCALE) return "den Mondlanden";
  if (x > 2000) return "der Tiefenstadt";
  return "Auralis";
}

const GENERAL = [
  "Wechsle mit X zwischen Nah- und Fernkampfwaffe – erst aus der Ferne schwächen, dann im Nahkampf finishen.",
  "Aktiviere jeden Schrein, den du findest, mit E. Schnellreise kostet 10 Gold und spart dir Stunden Lauferei.",
  "Mit E sprichst du Leute an, sammelst Kräuter und öffnest Türen. Das goldene ! über dem Kopf heißt: Quest wartet!",
  "Das Questlog öffnest du mit J – aber annehmen und abgeben geht nur hier bei uns NPCs, nicht im Menü.",
  "Die Minimap zoomst du mit + und −. Die große Karte mit M zeigt nur deine eigene Fraktions-Map.",
  "Aufgedeckte Karte bleibt aufgedeckt: Laufe einfach los, der Nebel auf der Karte lichtet sich um dich herum.",
  "Orte und Dungeons erscheinen auf der Karte erst, wenn du sie entdeckst – dafür gibt es sogar XP.",
  "Im Gasthaus setzt du mit E an der Tür deinen Respawn. Nach dem Tod wachst du dort auf statt am Anfang der Welt.",
  "Dein Lager ist an jedem Ort getrennt: Was du hier einlagerst, liegt nicht automatisch in der nächsten Stadt bereit.",
  "Ein- und Auslagern geht nur vor Ort am Lagerhaus – plane deine Reisen wie ein echter Händler.",
  "Craften geht nur an Stationen bei den Meistern in der Welt. Das Menü ist nur Info, keine Werkbank.",
  "An der passenden Station gibt es Bonus: In den Hauptstädten +45 %, in den Meisterhallen der Tiefenstadt sogar +50 %.",
  "Verkaufe Überflüssiges am Marktstand, statt es wegzuwerfen – jeder Goldtaler zählt fürs nächste Haus-Upgrade.",
  "Haus und Hauslager wachsen in vier Stufen, begrenzt durch Plätze UND Gewicht. Taste Z öffnet beides.",
  "Sprich die Leute an! Fast jeder hier hat eine eigene Geschichte – und manche geben dir Quests mit gutem Gold.",
  "Nachts leuchten die Laternen und die Dörfer werden ruhiger. Seltene Fische beißen dann am besten.",
  "Bei Regen beißen Fische schneller und Kräuter geben mehr Ertrag. Das Wetter ist dein Freund, nicht dein Feind.",
  "Im Winter liegt Schnee auf den Dächern, im Herbst färbt sich der Wald rot – die Jahreszeit ändert die Welt wirklich.",
  "Ein Begleiter folgt dir und hilft im Kampf. Beim Jäger im Ort bekommst du Wolfswelpe, Katze oder sogar einen Drachling.",
  "Reittiere kaufst du im Stall, nicht im Menü. Mit T steigst du auf und ab, Shift ist der Galopp.",
  "Füttere und bürste dein Reittier: Gut gepflegt läuft es bis zu neun Prozent schneller.",
  "Schwimmen geht auch: Einfach ins tiefe Wasser laufen, V taucht ab, Leertaste taucht wieder auf.",
  "Zwischen den Fraktions-Maps schwimmt aber niemand – die Meere sind unüberquerbar, nur der Zug durch die Tiefenstadt verbindet uns.",
  "Fremde Fraktion in einer Siedlung? Die Wachen warnen acht Sekunden, dann greifen sie an. Alle mit demselben Level je Ort.",
  "Stadtwächter sind echte Kämpfer und tötbar – aber nach 90 Sekunden steht eine neue Wache am Posten. Lohnt sich selten.",
  "In Dörfern und Städten stehen keine Feinde. Die Kreaturen warten draußen in der Wildnis, wo sie hingehören.",
  "Am Ende eines Dungeons steht ein Teleporter zurück zum Eingang. Du musst nie den ganzen Weg zurücklaufen.",
  "Weltbosse sind nichts für Anfänger: Nimm eine Gruppe mit oder warte, bis du stärker bist. Die Beute ist es wert.",
  "Elitegegner lassen Schatzkarten fallen. Das Rätsel steht im Questlog unter Schätze – der Schatz ist echt vergraben.",
  "Acht Ausrüstungs-Sets geben Boni ab zwei und vier Teilen. Fehlende Teile stellst du gezielt im Endgame-Menü her.",
  "Umbral-Splitter aus Expeditionen und Weltbossen werten deine Ausrüstung im Endgame-Fenster auf.",
  "Deine zwei Waffen haben eigene Skilltrees. Im Waffen-Menü verteilst du die Punkte, wenn du aufsteigst.",
  "Heiltrank auf H, Manatrank auf G – oder die Tasten 7 und 8. Merken, bevor der Boss dich erwischt!",
  "Sprinten frisst Ausdauer. Wer leer in den Kampf rennt, kann nicht mehr ausweichen.",
  "Die Kamera folgt der Maus, wenn sie fixiert ist. Mit F7 löst du sie wieder, falls du dich verhedderst.",
];

const COMBAT = [
  "Ausweichen geht mit der Leertaste, Blocken mit der rechten Maustaste halten. Das ist die halbe Miete im Kampf.",
  "Gegner blinken kurz auf, bevor sie zuschlagen – genau dann weichst du aus oder blockst.",
  "Rote Kreise auf dem Boden sind Warnzonen. Rauslaufen oder mit Leertaste rausrollen, aber nicht stehen bleiben!",
  "Deine Fähigkeiten liegen auf 1, 2 und 3. Der schwere Angriff ist R – langsam, aber er haut richtig rein.",
  "Wirkt ein Boss einen Zauber, brich ihn mit drei Treffern ab, bevor er fertig wird.",
  "Fernkampfwaffe zuerst, dann mit X wechseln und im Nahkampf den Rest geben. So sparst du Heiltränke.",
  "Blocken kostet Ausdauer. Wer alles blockt, steht irgendwann leer da – mische Blocken und Ausweichen.",
  "Kämpfe nie mit dem Rücken zur Klippe. Klingt banal, rettet aber mehr Helden als jede Rüstung.",
  "Ziehe Gegner einzeln aus der Gruppe, statt in die Mitte zu springen. Geduld schlägt Mut, meistens.",
  "Heile dich, bevor es eng wird – ein Heiltrank bei halbem Leben ist kein verschwendeter Trank.",
  "Dein Begleiter lenkt Gegner ab. Nutze die Sekunden, in denen sie auf ihn schauen, für deinen schweren Angriff.",
  "Wölfe kommen selten allein. Hörst du einen heulen, schau dich um, bevor du weiterläufst.",
  "Spinnen sind schnell, aber zerbrechlich. Bären sind langsam, aber ein Treffer tut richtig weh.",
  "Piraten und Banditen kämpfen unfair – sie umzingeln dich. Halte sie mit dem Rücken zur Wand in Schach.",
  "Geister und Schattenwesen fürchten Licht und schnelle Treffer. Lass sie nicht hinter dich kommen.",
  "Golems sind langsam wie Felsen und hart wie Felsen. Ausweichen, schlagen, ausweichen – Rhythmus statt Kraft.",
  "Wenn deine Waffe zu schwach wirkt, ist sie es wahrscheinlich. Craften oder kaufen, bevor du dich quälst.",
  "Ausrüstung mit höherem AW-Wert ist fast immer besser. Vergleiche, bevor du verkaufst.",
  "Nach einem harten Kampf: kurz verschnaufen, Leben und Mana kommen von allein zurück, wenn du nicht kämpfst.",
  "Im Dungeon gilt: erst die kleinen Gegner, dann der große. Sonst schlagen dich alle gleichzeitig.",
];

const QUEST_TRAVEL = [
  "Questgeber erkennst du am goldenen !, abgabebereite Quests am ?. Das graue ? heißt: läuft noch.",
  "Nimm Quests immer direkt beim NPC an – dann zeigt dir der Wegpunkt auf Minimap und Karte das Ziel.",
  "Die Hauptgeschichte führt dich durchs Land. Nebenquests in den Dörfern geben Gold, Titel und manchmal Ausrüstung.",
  "Empfohlenes Level steht im Dialog. Bist du darunter, mach erst die anderen Quests im Gebiet fertig.",
  "Besuchs-Quests sind leicht verdientes Gold: Einfach hingehen, umsehen, zurückkommen und Belohnung holen.",
  "Sammel-Quests gehen schneller, wenn du die Knoten auf der Minimap beachtest – kleine Quadrate sind Kräuter, Holz und Erz.",
  "Für Kill-Quests zählen nur die Kreaturen draußen. Im Dorf findest du keine, da ist es sicher.",
  "Der Zug fährt nur über den Schaffner-NPC: Ansprechen, Fahrt wählen, Geschichte hören, los geht es.",
  "Grauwacht und Tiefenstadt sind kostenlos verbunden. In die Mondlande und Sturmlande kostet der Zug 60 Gold.",
  "Die Tiefenstadt ist neutral: Alle Fraktionen handeln, craften und wohnen dort friedlich zusammen.",
  "Schnellreise per Schrein geht nur auf deiner eigenen Map. In fremdes Fraktionsland teleportiert dich kein Schrein.",
  "Straßen sind sicherer als Wildnis und du findest an ihnen Laternen, Wegweiser und manchmal Karawanen.",
  "Wegweiser an Kreuzungen nennen dir die nächsten Orte. Lies sie, statt im Kreis zu laufen.",
  "Wer weit reist, sollte vorher im Gasthaus den Respawn setzen. Sterben ist dann nur ein kleiner Umweg.",
  "Pack Heiltränke ein, bevor du in die Wildnis gehst. Der nächste Händler ist weiter weg, als du denkst.",
  "Entdecke Aussichtspunkte und Sternensteine – Sammlungen geben Titel und manchmal richtig gute Belohnungen.",
  "Dynamische Events werden angekündigt: Außenposten verteidigen, Karawanen retten – hin da, es gibt Belohnung.",
  "Fraktionsquests geben Marken, Ruf und Einfluss. Hält deine Fraktion eine Region, gibt es dort Bonus-XP.",
  "Tägliche und wöchentliche Aufgaben lohnen sich: kleine Mühe, stetiges Gold, und die Wochenbelohnung obendrauf.",
  "Wenn du nicht weiterweißt: Questlog mit J öffnen und die Beschreibung noch einmal in Ruhe lesen.",
];

const CRAFT_GATHER = [
  "Kräuter erntest du mit E an den leuchtenden Pflanzen. Nach dem Ernten wachsen sie nach einer Weile nach.",
  "Holz gibt es an markierten Bäumen, Silbererz an glitzernden Adern in den Bergen. Immer Taste E.",
  "Sammle immer ein bisschen mehr, als die Quest verlangt – das nächste Rezept kommt bestimmt.",
  "Berufs-XP gibt es fürs Craften an der Station. In der Hauptstadt ist der Bonus am größten.",
  "Meisterquests im Questlog unter Aufträge: Ab Berufslevel 5 gibt es Prüfung, Titel und Ausrüstung.",
  "Verkaufe Rohstoffe nicht zu billig. Verarbeitete Ware bringt am Markt fast immer mehr Gold.",
  "Dein Berufshaus kannst du in vier Stufen ausbauen – mit Lager, Verkaufsstand und sogar Mitarbeitern.",
  "Ein Grundstück gibt es nur einmal. Der Makler zeigt dir alle freien Häuser und Grundstücke auf der Karte.",
  "Trophäen im Haus geben Bonus auf Berufs-XP. Ein gemütliches Haus ist also auch ein nützliches Haus.",
  "Beim Schmieden zählt die Station: Klippenschmiede und Hauptstadt geben mehr Qualität als die Dorf-Werkbank.",
  "Alchemie-Tränke retten Leben. Braue dir einen Vorrat, bevor du in den nächsten Dungeon gehst.",
  "Gekochtes Essen gibt einen Buff für drei Minuten: mehr Schaden. Vor dem Boss essen, nicht danach!",
  "Schneider und Gerber machen aus Fellen und Stoff richtige Ausrüstung. Wirf Beute nicht achtlos weg.",
  "Juwelierbank, Sägewerk, Gerberei – jeder Beruf hat seine Station und seinen Meister in der Stadt.",
  "Wer alles selbst sammelt, spart Gold. Wer alles kauft, spart Zeit. Beides ist ehrliche Arbeit.",
  "Regen macht Kräuter ertragreicher. Wenn es schüttet, lohnt sich eine Sammelrunde doppelt.",
  "Silbererz glitzert silbern – in den Bergen siehst du die Adern schon von weitem funkeln.",
  "Hartholz wächst an alten, dicken Bäumen. Die dünnen Stämmchen geben nur normales Holz.",
  "Lege seltene Materialien ins Lager statt in die Tasche. Die Tasche ist für unterwegs, das Lager für Schätze.",
  "Handwerk hat goldenen Boden, sagt man. In Auralis stimmt das sogar wörtlich, wenn du gut verkaufst.",
];

const FISHING = [
  "Beim Angeln: Mit E auswerfen und den Schwimmer beobachten. Zuckt er nur, neckt dich der Fisch – nicht ziehen!",
  "Verschwindet der Schwimmer unter Wasser, ist es ein Biss: Sofort mit Linksklick oder E ziehen!",
  "Nach dem Biss: Linksklick halten zum Einholen, aber loslassen, wenn der Fisch kämpft und die Schnur spannt.",
  "Wer zu früh zieht, fängt nur Wasser. Geduld am Steg ist die halbe Anglerkunst.",
  "Nachts beißen die seltenen Fische: Mondfisch und andere Schätze kommen erst im Dunkeln.",
  "Bei Regen beißen Fische schneller. Ein nasser Angler ist ein glücklicher Angler.",
  "Jeder Teich hat seine Fische. Karpfen im Dorfteich, Barsche im See, Seltenheiten an den fernen Ufern.",
  "Angeln hat ein eigenes Level bis 200. Mit Ködern und Übung fängst du immer bessere Fische.",
  "Der legendäre Goldkarpfen ist kein Märchen. Er beißt nur bei denen, die wirklich Geduld haben.",
  "Fische verkaufen sich gut am Markt, und der Koch macht daraus Essen mit Buff. Doppelt gut!",
  "Am Kai und am Steg steht es sich am besten. Mitten im Wasser verscheuchst du nur die Fische.",
  "Quest-Fische zählen nur, wenn du sie selbst fängst. Kaufen gilt nicht, das merken die Auftraggeber.",
];

const ROLE_TIPS: [RegExp, string[]][] = [
  [/kind/, [
    "Ich darf bis zum Tor, aber nicht weiter. Dahinter sind Wölfe, sagt Mama. Hast du schon mal einen gesehen?",
    "Wenn du schnell rennst und dabei Shift drückst, wirst du noch schneller! Aber dann bist du außer Puste.",
    "Die Wachen hier sind alle gleich stark. Der Hauptmann sagt, das ist gerecht so.",
    "Am Brunnen darf man nicht klettern. Ich hab es versucht. Einmal.",
    "Wenn du mit X die Waffe wechselst, sieht das total cool aus. Mach noch mal!",
    "Nachts leuchten die Laternen und man sieht die Sterne. Von der Mauer aus am besten, aber da darf ich nicht rauf.",
    "Die Katzen hier gehören niemandem und allen. Füttern darf man sie, streicheln auch, wenn sie wollen.",
    "Im Gasthaus gibt es den besten Kuchen. Aber nur, wenn die Wirtin gute Laune hat.",
    "Ich werde mal Kapitän! Oder Schmied. Oder beides. Geht das?",
    "Versteck dich nie im Heuhaufen, wenn die Bauern ernten. Glaub mir einfach.",
    "Der Zug ist riesig und laut und toll. Der Schaffner kennt alle Geschichten vom Land.",
    "Wenn du einen Schrein findest, leuchtet er. Alle Schreine zusammen sind wie eine Schatzkarte.",
  ]],
  [/wache|hauptmann|wächter|außenposten/, [
    "Fremde Fraktionen warnen wir acht Sekunden. Wer dann noch in der Siedlung steht, wird angegriffen – so ist das Gesetz.",
    "Alle Wachen einer Siedlung haben dasselbe Level. Im Anfangsgebiet 10, in der Hauptstadt 35. Fair und ehrlich.",
    "Tote Wachen fallen um und bleiben liegen, bis nach 90 Sekunden Ersatz kommt. Reden kann man mit Toten nicht.",
    "In der Siedlung bist du sicher: Feinde kommen nicht herein. Draußen vor den Toren beginnt die Wildnis.",
    "Halte dich an die Straßen, Reisender. Die Kreaturen draußen kennen keine Gnade und keine Fraktion.",
    "Nachts patrouillieren wir mit Laternen. Wer im Dunkeln schleicht, wird angesprochen – oder schlimmer.",
    "Ein guter Schild ist mehr wert als ein lautes Schwert. Blocken mit der rechten Maustaste, merken!",
    "Melde dich beim Hauptmann, wenn du Arbeit suchst. Quests gibt es immer, Gold auch.",
    "Die Mauer hält Feinde draußen, aber nur, wenn die Tore bewacht sind. Deshalb stehen wir hier.",
    "Wer eine Wache angreift, bekommt es mit allen Wachen der Siedlung zu tun. Überleg dir das gut.",
    "Karawanen werden draußen überfallen, nicht in der Stadt. Begleite sie, wenn das Horn erklingt.",
    "Ruhe auf dem Posten ist ein gutes Zeichen. Lärm bedeutet Arbeit – für uns und für dich.",
  ]],
  [/bauer|bäuerin|hirte|schäfer|imker|ziegen|müller/, [
    "Die Ernte wird gut, wenn das Wetter mitspielt. Regen zur rechten Zeit ist Gold wert.",
    "Unsere Felder tragen uns durch den Winter. Wer hier hilft, isst hier auch mit.",
    "Schafe sind dumm, aber ehrlich. Wölfe sind klug und unehrlich. Pass auf die Herde auf, wenn du draußen bist.",
    "Eber wühlen die Äcker um. Wenn du welche erlegst, danken dir alle Bauern im Dorf.",
    "Bienenstöcke plündern die Bären am liebsten. Honig ist süß, Bären sind es nicht.",
    "Früh aufstehen ist Bauernleben. Die besten Kräuter findest du morgens, wenn der Tau noch liegt.",
    "Ein voller Speicher ist ein ruhiger Winter. Lagere ein, was du nicht brauchst – aber nur vor Ort geht das.",
    "Hühner legen Eier, Ziegen geben Milch, und der Hofhund passt auf alles auf. So läuft das hier.",
    "Die Vogelscheuche erschreckt Vögel, aber keine Eber. Für Eber braucht es Helden wie dich.",
    "Getreide mahlen, Brot backen, Leute satt machen – die Mühle ist das Herz vom Dorf.",
    "Wer sät, muss auch jäten. Und wer Quests annimmt, muss sie auch abgeben – beim Auftraggeber, nicht im Menü.",
    "Im Dorf ist es sicher, draußen passt du auf. Das gilt für Bauern wie für Helden.",
  ]],
  [/wirt|gasthaus|brau|bäcker|koch|köchin/, [
    "Setz dich ans Feuer! Eine warme Mahlzeit gibt dir einen Buff: +15 % Schaden für drei Minuten.",
    "Mit E an meiner Tür setzt du mein Gasthaus als Respawn. Nach dem Tod wachst du hier auf, versprochen.",
    "Fischsuppe heilt, dunkles Bier macht mutig, und ein Bett macht wieder einen Menschen aus dir.",
    "Gerüchte gibt es hier gratis: Banditen, Weltbosse, Schätze – wer zuhört, weiß mehr als die Karte zeigt.",
    "Ein voller Bauch kämpft besser. Iss, bevor du in den Dungeon gehst, nicht erst, wenn du halb tot bist.",
    "Jedes Dorf hat sein Gasthaus. Wer die Wirtinnen kennt, findet überall ein Bett und einen Tipp.",
    "Der Ofen ist heiß, das Brot ist frisch. Gekochtes Essen vom Koch gibt den besten Buff.",
    "Gäste sind hier immer willkommen – alle Fraktionen, solange sie friedlich bleiben.",
    "Nach einem langen Ritt: absteigen mit T, Pferd versorgen, dann erst an die Theke. Reihenfolge muss sein.",
    "Wer hier schläft, träumt von Abenteuern. Wer hier isst, erlebt sie danach auch.",
  ]],
  [/händl|markt|basar|verkauf|krämer/, [
    "Frische Ware, ehrliche Preise! Vergleichen lohnt sich aber trotzdem – jeder Stand hat seine Spezialität.",
    "Verkaufe, was du nicht brauchst, statt es zu horten. Gold in der Tasche arbeitet, Ware im Lager schläft.",
    "Spielermarkt und Aufträge laufen über das Lagerhaus. Dort stellst du Ware ein und holst Auszahlungen ab.",
    "Karawanen bringen seltene Ware in die Dörfer. Wenn eine ankommt, schau schnell vorbei.",
    "Kurse ändern sich: Heute billig, morgen teuer. Wer den Markt beobachtet, macht den Gewinn.",
    "Handgemachtes aus den Dörfern kauft die Hauptstadt gern. Craften und verkaufen ist ein ehrliches Geschäft.",
    "Ein guter Preis ist der, bei dem beide lächeln. Feilschen gehört dazu, Betrügen nicht.",
    "Seltene Fische, Silbererz, Kräuter – Rohstoffe gehen immer. Veredelte Ware geht noch besser.",
    "Pack deine Tasche nicht voll mit Plunder. Gewicht und Plätze sind begrenzt, im Hauslager auch.",
    "Markttag ist jeden Tag, wenn du hilfst: Kräuter, Holz, Handgemachtes – alles findet seinen Käufer.",
  ]],
  [/schmied|meister|lehrling|handwerk|gerber|säge|alchem|schneider|juwelier|waffenbauer|beruf/, [
    "Handwerk hat goldenen Boden! An der passenden Station gibt es Bonus-XP und bessere Qualität.",
    "In der Hauptstadt geben die Stationen +45 %, in den Meisterhallen der Tiefenstadt sogar +50 %.",
    "Bring Material, wir machen was draus. Sammeln mit E, craften an der Station, verkaufen am Markt.",
    "Übung macht den Meister: Berufslevel steigen durchs Craften, Meisterquests gibt es ab Level 5.",
    "Eine gute Waffe ist wichtiger als eine schöne. Schau auf den AW-Wert, nicht nur auf den Glanz.",
    "Reparieren und Aufwerten geht im Endgame-Fenster mit Umbral-Splittern aus Expeditionen.",
    "Jeder Beruf hat seine Station: Schmiede, Sägewerk, Gerberei, Webstuhl, Alchemietisch, Juwelierbank, Küche.",
    "Lehrlinge stehen an den Stationen und lernen. Sprich sie an, sie kennen die Tricks des Handwerks.",
    "Wer sein eigenes Berufshaus ausbaut, kann sogar Mitarbeiter einstellen und einen Verkaufsstand betreiben.",
    "Silber aus den Bergen, Holz aus dem Wald, Kräuter von der Wiese – Auralis gibt alles her, du musst es nur holen.",
  ]],
  [/fischer|angler|hafen|kapitän|matrose|leuchtturm/, [
    "Petri Heil! Schwimmer beobachten: Zucken heißt necken, Verschwinden heißt Biss – dann sofort ziehen!",
    "Beim Einholen Linksklick halten, aber loslassen, wenn der Fisch kämpft. Sonst reißt die Schnur.",
    "Krabben zwicken am Strand und knacken Fässer. Erlege sie draußen an der Küste, im Hafen ist es sicher.",
    "Übers Meer fährt kein Schiff zwischen den Fraktions-Maps. Der Zug durch die Tiefenstadt ist der einzige Weg.",
    "Der Leuchtturm zeigt den Weg im Sturm. Wer sein Licht sieht, ist fast zu Hause.",
    "Frischer Fisch gefällig? Am Kai fängst du ihn selbst, am Markt kaufst du ihn. Beides ehrlich.",
    "Sturm kommt schnell an der Küste. Wenn die Möwen schreien, such dir einen festen Stand.",
    "Netze flicken, Segel nähen, Fässer rollen – Hafenarbeit ist Handwerk wie jedes andere.",
    "Nachts beißen am Kai die seltenen Fische. Eine Laterne und Geduld, mehr brauchst du nicht.",
    "Ein rotes Segel am Horizont heißt: Unsere Leute sind unterwegs. Ein fremdes Segel heißt: Wachen rufen.",
  ]],
  [/stall|pferd|reittier|tierhüter|begleiter|jäger/, [
    "Ein Pferd gefällig? Mit T steigst du auf und ab, Shift ist der Galopp. Sattelfarben wechselst du im Menü.",
    "Füttere und bürste dein Tier: Pflege gibt bis zu neun Prozent Tempo. Vernachlässigung kostet Tempo.",
    "Reitrennen starten hier im Stall, nicht im Menü. Ringe in der Reihenfolge und beritten zählen.",
    "Begleiter folgen dir und helfen im Kampf. Beim Jäger gibt es Welpe, Katze und sogar Drachling.",
    "Ein gut gepflegtes Pferd kennt jeden Weg. Ein hungriges kennt nur den Stall.",
    "Galopp frisst Ausdauer – deine und die des Pferdes. Pausen gehören zum Reiten dazu.",
    "Im Stall stehen die Tiere sicher. Draußen in der Wildnis steigst du besser ab, bevor du kämpfst.",
    "Kampfeber, Waldhirsch, Riesenwolf – nicht jedes Reittier ist ein Pferd, aber jedes ist treu.",
  ]],
  [/bank|lager|makler|barbier/, [
    "Ordnung muss sein: Jedes Lagerhaus ist getrennt. Ware hier liegt nicht in der nächsten Stadt bereit.",
    "Ein- und Auslagern geht nur vor Ort bei mir. Im Menü schaust du nur nach, was du hast.",
    "Spielermarkt, Aufträge und Karawanen laufen über das Lagerhaus. Auszahlungen holst du hier ab.",
    "Der Makler zeigt alle freien Häuser und Grundstücke mit Preis und Lage – Besichtigung inklusive.",
    "Ein Haus wächst in vier Stufen, Lager inklusive. Plätze UND Gewicht begrenzen, was hineinpasst.",
    "Beim Barbier änderst du Frisur, Bart, Gesicht und Outfit. Dein Held bleibt sonst ganz der alte.",
    "Sicher verwahrt, keine Sorge: Was im Lager liegt, geht nicht verloren, auch wenn du draußen fällst.",
    "Bankgeschäfte macht man vor Ort, nicht im Vorbeireiten. Nimm dir die Minute, es lohnt sich.",
  ]],
  [/schaffner|zug|bahn/, [
    "Alle einsteigen, bitte! Fahren geht nur über mich: Ansprechen, Fahrt wählen, los geht es.",
    "Grauwacht und Tiefenstadt sind kostenlos verbunden. Mondzug und Sturmzug kosten je 60 Gold.",
    "Kein Schiff, kein Schwimmen zwischen den Fraktions-Maps – nur der Zug durch die neutrale Tiefenstadt.",
    "Die Tiefenstadt gehört keiner Fraktion. Dort handeln und craften alle friedlich zusammen.",
    "Jede Fraktion hat ihr eigenes Land und ihre eigene Map. Der Zug ist die einzige Verbindung.",
    "Pünktlich wie ein Uhrwerk fahren wir. Wer die Geschichte vom Fraktionsland hören will, fragt mich einfach.",
    "Am Bahnhof ist es sicher, Wachen stehen bereit. Fremde Fraktionen werden in den Siedlungen aber angegriffen.",
    "Ein Ticket, eine Fahrt, keine Umwege. So einfach ist Reisen in Auralis, wenn man den Schaffner kennt.",
  ]],
  [/schulz|bürgermeister|älteste|dorfvorstand|hofschulz/, [
    "Unser Dorf lebt von Feldern, Handwerk und Zusammenhalt. Wer hilft, gehört dazu – Quest oder nicht.",
    "Im Dorf ist es sicher, die Wachen halten alles feindfrei. Draußen vor den Toren beginnt die Wildnis.",
    "Jede Siedlung hat ihre Wachen mit demselben Level. Weiter draußen wird es höher, in der Hauptstadt am höchsten.",
    "Sprich mit den Leuten: Bauern, Fischer, Händler – jeder hat eine Aufgabe oder einen guten Tipp für dich.",
    "Der Dorfplatz ist das Herz: Brunnen, Anschlagbrett, Marktstände. Hier erfährst du alles Wichtige.",
    "Wir wachsen Schritt für Schritt: neue Häuser, neue Felder, neue Familien. Auralis wird jeden Tag größer.",
    "Fremde Fraktionen warnen unsere Wachen acht Sekunden. Danach wird es ernst – bleib lieber friedlich.",
    "Ein Dorf braucht Helden für draußen und Hände für drinnen. Beides wird hier belohnt.",
  ]],
];

const PLACE_TIPS: Record<string, string[]> = {
  Klingenhafen: [
    "Klingenhafen ist die Hauptstadt der Sturmklinge: Markt, Handwerk +45 %, Gasthaus, Stall, Barbier und Makler – alles hinter der Mauer.",
    "Unsere Wachen hier sind Level 35. Fremde Fraktionen werden gewarnt und dann angegriffen, also bleib friedlich.",
    "Vom Klingenplatz aus findest du alles: Schmiede und Markt im Osten und Westen, Gasthaus und Lager im Süden.",
    "Der Sturmbahnhof liegt südlich vor der Stadt. Nur über Schaffnerin Rhea Sturm geht es in die Tiefenstadt, 60 Gold.",
    "Rotwölfe machen die Straße nach Rotsegel unsicher, Segelpiraten lagern vor den Toren. Arbeit für Helden!",
    "Holz aus dem Rotwald kauft der Klingenmarkt immer. Sammeln mit E an den markierten Bäumen.",
  ],
  Rotsegel: [
    "Rotsegel ist unser Fischerdorf an der Ostküste: rote Segel, Netze und der Dorfteich nordöstlich zum Angeln.",
    "Sturmkrabben zwicken am Strand östlich vom Dorf. Erlege sie draußen, im Dorf halten die Wachen Level 10 alles sicher.",
    "Am Rotsegel-Teich beißen die Fische wie verrückt. Angelsteg ist gleich da, Taste E, Schwimmer beobachten!",
    "Rotwölfe reißen unsere Netze westlich vom Dorf. Wer sie vertreibt, ist ein Freund von Rotsegel.",
    "Gasthaus Zum Roten Netz, Lagerhaus und Werkbank – alles hier im Dorf, du musst nicht in die Hauptstadt.",
  ],
  Sturmacker: [
    "Sturmacker ist unser Bauerndorf: Felder, Schafe und Bienenstöcke. Die Wachen sind Level 15.",
    "Klippeneber wühlen die Felder östlich vom Dorf um. Sturmbären plündern die Bienenstöcke im Westen.",
    "Am Sturmacker-Teich kannst du angeln, und Kräuter wachsen rund ums Dorf für Tee und Salben.",
    "Gasthaus Zur Sturmähre, Lagerhaus und Werkbank stehen hier bereit. Respawn am Gasthaus nicht vergessen!",
  ],
  Segelhafen: [
    "Segelhafen ist unser Hafen mit roten Segeln und Leuchtturm. Aber merk dir: Übers Meer fährt kein Schiff zwischen den Maps.",
    "Am Kai kannst du angeln, Sturmkrabben knacken die Fässer am Strand südlich vom Hafen.",
    "Die Sturmlaterne im Süden ist unser Leuchtturm. Von dort siehst du das ganze Sturmmeer.",
    "Unsere Wachen sind Level 20. Im Hafen bist du sicher, Piraten und Krabben stehen nur draußen.",
  ],
  Mühlenau: [
    "Mühlenau lebt von Windmühlen und Korn. Die Wachen hier sind Level 18, im Dorf ist es sicher.",
    "Südlich liegt der Sturmsee zum Angeln, westlich geht es nach Wrackdorf und zu den Wrackruinen.",
    "Gasthaus Zur Windmühle, Lagerhaus und Werkbank – alles hier. Mehl gibt es frisch von der Mühle.",
    "Klippeneber und Wölfe stehen draußen auf den Wegen. Im Dorf selbst findest du keine Feinde.",
  ],
  Felsenwacht: [
    "Die Felsenwacht liegt an den Klingenbergen. Unsere Klippenschmiede gibt +30 % auf alles Geschmiedete.",
    "Silberadern glitzern in den Bergen westlich und südlich. Abbauen mit E, die Schmiede macht Klingen daraus.",
    "Wrackgeister spuken in den Ruinen im Süden, Klingengolems bewachen die Minen. Nimm Heiltränke mit!",
    "Unsere Wachen sind Level 30. Hier draußen wird es ernst, auch für erfahrene Helden.",
  ],
  Klingenlager: [
    "Das Klingenlager ist unser Übungslager: Trainingsattrappen, Waffenständer und Zelte hinter der Palisade.",
    "Segelpiraten setzen sich gern nördlich vom Lager fest. Vertreib sie, dann ist die Straße wieder sicher.",
    "Unsere Wachen sind Level 25. Im Lager bist du sicher, draußen beginnt die Wildnis der Klingenberge.",
  ],
  Wrackdorf: [
    "Wrackdorf birgt, was das Sturmmeer hergibt: Treibholz, Segel, Fässer und manchmal Schätze.",
    "In den Wrackruinen südlich spuken Wrackgeister. Weltboss Vharra wartet noch weiter südlich – nichts für Anfänger!",
    "Unsere Wachen sind Level 30. Gasthaus Zum Wrack, Lagerhaus und Werkbank stehen hier bereit.",
  ],
  Noctara: [
    "Noctara ist die Hauptstadt der Nachtwacht: tausend Laternen, Markt, Handwerk +45 % und Wachen Level 35.",
    "Der Mondbahnhof liegt südlich vor dem Südtor. Nur über den Schaffner geht es in die Tiefenstadt, 60 Gold.",
    "Übers Westmeer fährt kein Schiff und niemand schwimmt hinüber. Der Zug ist der einzige Weg nach Map 1.",
  ],
  Grauwacht: [
    "Grauwacht ist die Hauptstadt des Sonnenbunds: Markt, Handwerksviertel, Gasthaus, Stall und die Gildenhalle.",
    "Im Handwerksviertel geben die Stationen +40 %, in der Stadt +35 %. Craften lohnt sich hier richtig.",
    "Der Tiefenbahnhof südlich der Stadt fährt kostenlos in die neutrale Tiefenstadt – nur über die Schaffnerin.",
  ],
  "den Sturmlanden": [
    "Die Sturmlande sind das Land der Sturmklinge: Rotwald, Sturmsee, Klingenberge und die Sturmlaterne über den Klippen.",
    "Zwischen den Dörfern ist es wild – Rotwölfe, Klippeneber und Segelpiraten bleiben draußen vor den Toren, die Wachen halten die Orte sicher.",
  ],
  "den Mondlanden": [
    "Die Mondlande sind das Land der Nachtwacht: Silberbirken, Mondsee und Noctara, die Stadt der tausend Laternen.",
    "Nur der Zug durch die Tiefenstadt verbindet die Mondlande mit den anderen Fraktions-Maps – übers Westmeer kommt niemand.",
  ],
  Tiefenstadt: [
    "Die Tiefenstadt ist neutral: Alle Fraktionen handeln, craften und wohnen hier friedlich zusammen. Kein Kampf!",
    "In den Meisterhallen geben die Stationen +50 % – der beste Bonus in ganz Auralis. Die Häuser sind begehbar.",
    "Markt, Bank und Lager gibt es nur vor Ort. Der Hauptbahnhof verbindet alle drei Fraktionsländer per Zug.",
    "Der 20er-Raid Das Tiefenherz startet hier unten. Mitspieler sind simuliert, die Bosse sind es nicht.",
  ],
};

const PLACE_STORIES: Record<string, string[]> = {
  Klingenhafen: [
    "Klingenhafen wurde von der Sturmklinge gegründet, als die Fraktionen das Land teilten. Rote Segel, Messing und Klingen – das ist unser Zeichen.",
    "Die Mauer steht seit der Teilung. Vier Tore, acht Türme und Wachen Level 35 – hier kommt kein Feind herein.",
    "Früher segelten wir über das Sturmmeer. Heute verbindet uns nur der Zug durch die Tiefenstadt mit den anderen Ländern.",
  ],
  Rotsegel: [
    "Rotsegel heißt so wegen der roten Segel unserer Fischerboote. Man sieht sie schon von der Straße aus leuchten.",
    "Jede Familie hier hat ein Netz, ein Boot und eine Geschichte vom Sturmmeer. Frag die Fischer, sie erzählen gern.",
  ],
  Sturmacker: [
    "Sturmacker ernährt halb Klingenhafen. Korn, Honig und Schafwolle gehen von hier in die Hauptstadt.",
    "Die Felder wurden gerodet, als die Sturmklinge hierher kam. Jeder Acker hat seinen Namen und seine Geschichte.",
  ],
  Segelhafen: [
    "Segelhafen war einst der größte Hafen der Sturmlande. Heute ist er ruhig – der Zug hat die Schiffe ersetzt.",
    "Die Sturmlaterne südlich von hier hat schon manches Schiff im Sturm nach Hause gebracht.",
  ],
  Mühlenau: [
    "Die Windmühlen von Mühlenau mahlen Korn für die ganzen Sturmlande. Bei Sturm drehen sie sich am schnellsten.",
    "Von hier siehst du den Sturmsee glitzern. Angler aus allen Dörfern kommen an seine Ufer.",
  ],
  Felsenwacht: [
    "Die Felsenwacht bewacht den Pass in die Klingenberge. Silber und Klingen kommen von hier.",
    "In den Bergen liegen die alten Minen. Golems und Geister bewachen, was die Alten dort ließen.",
  ],
  Wrackdorf: [
    "Jedes Haus hier hat ein Stück Wrackholz im Dach. Das Meer gibt, das Meer nimmt – wir nehmen, was es gibt.",
    "In den Ruinen südlich lag einst eine Stadt. Jetzt spuken dort die Wrackgeister und Vharra herrscht über die Trümmer.",
  ],
  Noctara: [
    "Noctara, die Stadt der tausend Laternen, ist die Hauptstadt der Nachtwacht in den Mondlanden.",
    "Die Nachtwacht entstand aus den Archivaren von Karath. Ihr Eid: Nur wer die Dunkelheit kennt, kann sie besiegen.",
  ],
  Grauwacht: [
    "Grauwacht ist die Hauptstadt des Sonnenbunds auf Map 1 – Mauern, Markt und die Gildenhalle.",
    "Von hier führt die Tiefenbahn in die neutrale Tiefenstadt und der Weg in alle Gebiete von Auralis.",
  ],
  "den Sturmlanden": [
    "Die Sturmlande sind das Land der Sturmklinge: Rotwald, Sturmsee, Klingenberge und die Sturmlaterne über den Klippen.",
    "Zwischen den Dörfern ist es wild – Rotwölfe, Klippeneber und Segelpiraten bleiben draußen vor den Toren, die Wachen halten die Orte sicher.",
  ],
  "den Mondlanden": [
    "Die Mondlande sind das Land der Nachtwacht: Silberbirken, Mondsee und Noctara, die Stadt der tausend Laternen.",
    "Nur der Zug durch die Tiefenstadt verbindet die Mondlande mit den anderen Fraktions-Maps – übers Westmeer kommt niemand.",
  ],
  Tiefenstadt: [
    "Die Tiefenstadt unter dem Berg gehört keiner Fraktion. Hier gilt Frieden für alle vier Banner.",
    "Meisterhallen, Markt der vier Banner, Wohnviertel und Hauptbahnhof – die größte Stadt von Auralis liegt unter der Erde.",
  ],
};

function hashOf(s: string): number {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Eigener Tipp-Pool für genau diesen NPC: Rolle + Ort + Allgemein
 * abwechselnd gemischt, per Namens-Hash versetzt. Zwei NPCs nebeneinander
 * starten dadurch fast nie mit demselben Tipp.
 */
export function npcTipsFor(npc: TipNpc): string[] {
  const key = `${npc.name} ${npc.role}`.toLowerCase();
  const rolePool = ROLE_TIPS.find(([re]) => re.test(key))?.[1] ?? [];
  const place = placeNameAt(npc.x, npc.z);
  const placePool = PLACE_TIPS[place] ?? [];
  const general = [...GENERAL, ...COMBAT, ...QUEST_TRAVEL, ...CRAFT_GATHER, ...FISHING];
  const lists = [rolePool, placePool, general].filter((l) => l.length > 0);
  const out: string[] = [];
  const seen = new Set<string>();
  let i = 0;
  while (out.length < 240 && lists.some((l) => i < l.length)) {
    for (const l of lists) {
      const t = l[i];
      if (t && !seen.has(t)) {
        seen.add(t);
        out.push(t);
      }
    }
    i++;
  }
  const off = out.length > 0 ? hashOf(`${npc.name}|${npc.role}`) % out.length : 0;
  return [...out.slice(off), ...out.slice(0, off)];
}

/** Geschichten zum Ort dieses NPCs (für „Erzähl mir was von hier“). */
export function npcStoriesFor(npc: TipNpc): string[] {
  const place = placeNameAt(npc.x, npc.z);
  return PLACE_STORIES[place] ?? [];
}

/** Gesamtzahl aller Tipp-Texte (für Tests/Versionstext). */
export const TIP_COUNT =
  GENERAL.length + COMBAT.length + QUEST_TRAVEL.length + CRAFT_GATHER.length + FISHING.length +
  ROLE_TIPS.reduce((a, [, l]) => a + l.length, 0) +
  Object.values(PLACE_TIPS).reduce((a, l) => a + l.length, 0);
