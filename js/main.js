import { bindOptionsControls, playBGM } from "./audio.js";
import { initIntro } from "./intro.js";
import { initScreenRouter, initJumpscare } from "./others.js";
import { initStory } from "./story.js";
import { initStartSequence } from "./start-sequence.js";
import { initDiscMenu } from "./disc-menu.js";

console.log("main.js loaded");

bindOptionsControls();
playBGM(0);
initIntro();
initScreenRouter();
initJumpscare();
initStory();
initStartSequence();
initDiscMenu();