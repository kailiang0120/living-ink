// Made from icons/set/ by: node scripts/check.mjs --stamp. Do not edit
// Every icon at once. To load only what you use, import them one by one: import "living-ink/icons/bell"
import { add } from "./core.js";
import set0 from "./set/actions.js";
import set1 from "./set/navigation.js";
import set2 from "./set/objects.js";
import set3 from "./set/interface.js";
import set4 from "./set/status.js";
import set5 from "./set/business.js";
import set6 from "./set/charts.js";
import set7 from "./set/documents.js";
import set8 from "./set/communication.js";
import set9 from "./set/people-and-access.js";
import set10 from "./set/places-and-time.js";
import set11 from "./set/devices-and-media.js";
import set12 from "./set/text.js";
import set13 from "./set/design-and-drawing.js";
import set14 from "./set/development.js";
import set15 from "./set/school-and-learning.js";
import set16 from "./set/weather-and-nature.js";
import set17 from "./set/health-and-food.js";
import set18 from "./set/home-and-kitchen.js";
import set19 from "./set/buildings-and-industry.js";
import set20 from "./set/energy-and-land.js";
import set21 from "./set/sport-and-play.js";
import set22 from "./set/shapes-and-signs.js";

for (const set of [set0, set1, set2, set3, set4, set5, set6, set7, set8, set9, set10, set11, set12, set13, set14, set15, set16, set17, set18, set19, set20, set21, set22]) for (const [name, icon] of Object.entries(set)) add(name, icon);
export * from "./core.js";
