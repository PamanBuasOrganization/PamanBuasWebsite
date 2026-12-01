import { bindOptionsControls, playBGM } from "./audio.js";
import { initIntro } from "./intro.js";
import { initScreenRouter, initJumpscare } from "./screen-router.js";
import { initStory } from "./story.js";
import { initStartSequence } from "./start-sequence.js";
import { initDiscMenu } from "./discs-menu.js";
import { initOptionsDiscs } from "./options-discs.js";
import { initPhone } from "./phone.js";




bindOptionsControls();
playBGM(0);
initIntro();
initScreenRouter();
initJumpscare();
initStory();
initStartSequence();
initDiscMenu();
initOptionsDiscs();
initPhone();

