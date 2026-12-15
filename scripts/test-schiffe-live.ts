import { BAUPLAENE, bauplanById } from "../src/game/bauplanKatalog";
import { weltChunks, weltJoin } from "../src/game/firebase";
let fail = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "✓" : "✗", m); if (!c) fail++; };
for (const id of ["schiff:segelschiff","schiff:piratenschiff","schiff:faehrschiff","schiff:boot"])
  ok(!!bauplanById(id), `Bauplan ${id}`);
ok(BAUPLAENE.filter(p=>p.kategorie==="Schiffe").length===4, "4 Schiffe Kategorie");
const big = "x".repeat(1_500_000);
const ch = weltChunks(big);
ok(ch.length===3 && ch.every(c=>c.length<=650_000), "Chunks <=650k");
ok(weltJoin(ch)===big, "Chunk Join verlustfrei");
ok(weltJoin(weltChunks('{"a":1}'))==='{"a":1}', "Klein JSON");
if (fail) process.exit(1);
console.log("SCHIFFE+LIVE OK");
