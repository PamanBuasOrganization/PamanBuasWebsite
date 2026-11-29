import { bindOptionsControls, playBGM } from "./audio.js";
import { initIntro } from "./intro.js";
import { initScreenRouter, initJumpscare } from "./screen-router.js";
import { initStory } from "./story.js";
import { initStartSequence } from "./start-sequence.js";
import { initDiscMenu } from "./discs-menu.js";

console.log("main.js loaded");

bindOptionsControls();
playBGM(0);
initIntro();
initScreenRouter();
initJumpscare();
initStory();
initStartSequence();
initDiscMenu();