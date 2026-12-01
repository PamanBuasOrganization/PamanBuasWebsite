import { bgmTracks, loopSFX, playSFX, stopBGM } from "./audio.js";
import { unlockPhone, openPhone, unlock_sign } from "./phone.js";
import { fadeInSprite, fadeOutSprite } from "./story.js";

export const SPRITES = {

    //Celine Sprites
    girlSway1:  "images/girl-omb-sway1.png",
    girlSway2:  "images/girl-omb-sway2.png",
    girlSway3:  "images/girl-omb-sway3.png",

    girlStandDefault: "images/girl-omb-stand-default.png",
    girlStandSmug1: "images/girl-omb-stand-smug1.png",
    girlStandSmug2: "images/girl-omb-stand-smug2.png",
    girlStandAnoyyed: "images/girl-omb-stand-anoyyed.png",
    girlStandTsundere1: "images/girl-omb-stand-tsundere1.png",
    girlStandTsundere2: "images/girl-omb-stand-tsundere2.png",

    girlBandStandDefault: "images/girlband-omb-stand-default.png",
    girlBandStandSmug1: "images/girlband-omb-stand-smug1.png",
    girlBandStandSmug2: "images/girlband-omb-stand-smug2.png",
    girlBandStandAnoyyed: "images/girlband-omb-stand-anoyyed.png",
    girlBandStandTsundere1: "images/girlband-omb-stand-tsundere1.png",
    girlBandStandTsundere2: "images/girlband-omb-stand-tsundere2.png",
    
    girlDrawSmug1: "images/girl-omb-draw-smug1.png",
    girlDrawTsundere1: "images/girl-omb-draw-tsundere1.png",

    girlDrawFxSmug1: "images/girl-omb-drawfx-smug1.png",
    girlDrawFxSmug2: "images/girl-omb-drawfx-smug2.png",
    
    girlHandsupSmug1: "images/girl-omb-handsup-smug1.png",
    girlHandsupAnoyyed: "images/girl-omb-handsup-anoyyed.png",
    
    girlNamecardSmug1: "images/girl-omb-namecard-smug1.png",

    uncleDefault: "images/Buas.png",
    NULL: ""
};

const FULL = "105vh"; // sprite height used when a character is on screen

// Make constants here to use in the story
const idk           = { name: "???", size: "0vh", voice: "" };    
const inne         = { name: "",size: "0vh", voice: "" };                             
const inner        = { name: "{name}", size: "0vh", voice: "" };                             
const me            = { name: "{name}", voice: "mc" };

const unknown       = { name: "???",        sprite: SPRITES.girlPeace,  size: FULL, voice: "" };    
const celine        = { name: "Celine III", size: FULL, voice: "" };

const pic           = { name: "PIC", voice: "far" };   
const uncle         = { name: "Uncle Buas", sprite: SPRITES.uncleDefault, size: FULL, voice: "pamanBuas" };
const meWithUncle   = { ...me, sprite: SPRITES.uncleDefault };

const line = (speaker, text, extra = {}) => ({ ...speaker, text, ...extra });

const playerOmbCard = {
    title: "OMB Namecard",
    html: 
        `
        <div class="paper-title">
            <h3>KARTU IDENTITAS</h3>
            <h4>PEJUANG KEMBANG SEPATU</h4>
        </div>

        <div class="paper-content">
            <div class="paper-photo">
                <img src="images/profile.png" alt="muka ganteng/cantik njay"> 
            </div>

            <div class="paper-info">
                <div class="paper-field">
                    <label for="player-name-input">NAMA</label>
                    <input type="text" id="player-name-input" placeholder="...">
                </div>
            
                <div class="paper-field">
                    <label for="player-nim-input">NIM</label>
                    <input type="text" id="player-nim-input" placeholder="...">
                </div>
            

                <div class="paper-field">
                    <label for="player-major-input">JURUSAN</label>
                    <input type="text" id="player-major-input" placeholder="...">
                </div>
            
                <div class="paper-field">
                    <label for="player-hobby-input">HOBI</label>
                    <input type="text" id="player-hobby-input" placeholder="...">
                </div>
            </div>
        </div>

        <div class="paper-decoration">
            <span>✿x</span>
        </div>
        `
};

const celineOmbCard = {
    title: "Celine's OMB Namecard",
    html: 
        `
        <div class="paper-title">
            <h3>KARTU IDENTITAS</h3>
            <h4>PEJUANG KEMBANG SEPATU</h4>
        </div>

        <div class="paper-content">
            <div class="paper-photo">
                <img src="images/girl-omb-sway1.png" alt="Celine III"> 
            </div>

            <div class="paper-info">
                <div class="paper-field">
                    <label>NAMA</label>
                    <input type="text" value="Celine Nishimiya III" readonly tabindex="-1">
                </div>
            
                <div class="paper-field">
                    <label>NIM</label>
                    <input type="text" value="00000112233" readonly tabindex="-1">
                </div>

                <div class="paper-field">
                    <label>JURUSAN</label>
                    <input type="text" value="Electrical Engineering" readonly tabindex="-1">
                </div>
            
                <div class="paper-field">
                    <label>HOBI</label>
                    <input type="text" value="Drawing & Reading" readonly tabindex="-1">
                </div>
            </div>
        </div>

        <div class="paper-decoration">
            <span>✿x</span>
        </div>
        `
};




const paper1 = {
    html: 
        `
        <div class="sticky-note">
            <h3>Hiiiii whats your name? :)</h3>
        </div>
    `
};

const paper2 = {
    html: 
        `
        <div class="sticky-note">
            <h3>Hiiiii sorry for leaving earlier :(</h3>
        </div>
    `
};

const paper3 = {
    html: 
        `
        <div class="sticky-note">
            <h3>Welp i gotta get going, see ya tommorow?</h3>
        </div>
    `
};

const paper4 = {
    html: 
        `
        <div class="sticky-note">
            <h3>YOU LEARNED SIGN LANGUAGE?</h3>
        </div>
    `
};

const paper5 = {
    html: 
        `
        <div class="sticky-note">
            <h3>You already know my name silly :>!</h3>
        </div>
    `
};

export const dialogues = {
    // Act 1
    story: {
        
        
 
        lines: [
            
            line(inne, "It was around late august.", { bg: "images/black.jpg" }),
            line(inne, "I somehow got enrolled in UMN, one of the most prestigious universities for design and media"),
            line(inne, "Honestly, i didn't plan on going to university at all before i got here."),
            line(inne, "About a year ago I graduated high school and that's the last time i was really around a group of people."),
            line(inne, "I would stay in my room all day and all night."),
            line(inne, "My parents were just worried i would end up jobless."),
            line(inne, "They want me to be more like my uncle, but im not really fond of being the teacher role."),
            line(inne, "Truth be told, i dont even remember how i ended up here."),

            //start omb scene
            line(inne, "", { bg: "images/omb_bg.jpg", loopSfx: "crowd", voice: "" }), // visual or sfx or function or action pake {}, text pake ""
            line(inne,"...", { voice: "" }),
            line(inne, "(its so loud here)", { bg: "images/omb_bg.jpg", voice: "" }),
            
            //pic moment
            line(pic, "Everyone! please check your attire and namecard.", {voice: "far"}),
            line(pic, "Make sure you have them ON!", {voice: "far"}),
            
            line(inne, "Oh yeah, i should probably put this on now", {voice: "mc"}),
            line(inne, "(enter your name)", {paper: playerOmbCard, voice:""}),
            
            line(inner, "(i should find my group then)", {voice: ""}),
            line(inner, "(wish they could just find me instead tho)", {voice: ""}),
            line(inner, "Damn its so hot here", {voice: "mc"}),
            { name: "???", size: "0vh", text: "(someone taps your back)", sfx:"touch", voice:"" },
            {sfx:"footstep", voice:""},
            
            //celine appears
            { 
                name: "???", size: FULL, sprite: SPRITES.girlSway1, text: "..." ,
                action: fadeInSprite(600), voice: ""
            },
            
            line(me,      "Oh-Hey", {voice: "mc"}),
            line(me,      "um...", {voice: "mc"}),
            line(me,      "Hello there?", {voice: "mc"}),
            
            { name: "???", size: FULL, sprite: SPRITES.girlSway2, text: "...", voice: ""},
            line(me,      "(i dont think she can hear me admist all the noise)", {voice: ""}),
            line(me,      "HELLO THEREEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE!", {voice: "mc"}),
            { name: "???", size: FULL, sprite: SPRITES.girlSway3, text: "...", affection: -10,  voice: "" },
            line(me,      "um", {voice: "mc"}),
            
            
            line(me,      "(is she ignoring me on purpose)?", {voice: ""}),
            
            { name: "???", size: FULL, text: "", sprite: SPRITES.girlDrawTsundere1, voice: "" },
            { name: "???", size: FULL, text: "(starts writing on a yellow sticky note)", voice: ""},
            { name: "{name}", paper: paper1, sprite: SPRITES.girlDrawSmug1, voice: ""},
            { name: "{name}", text: "my name?", voice: "mc",
            
            
            choices: [
                { label: "tell her my name", nextScene: "sayYourName" },
                { label: "show namecard",    nextScene: "showNameCard" }
            ]
        }
    ]
},

sayYourName: {
    lines: [
        line(me, "my names {name}", {voice: "mc"}),
        { name: "???", size: FULL, text: "...", sprite: SPRITES.girlHandsupSmug1, voice: "" },
        line(me, "um helooooooooow?", {voice: "mc"}),
        { name: "???", size: FULL, text: "...", voice: ""},
        line(me, "(is she serious)?", {voice: ""}),
        { name: "???", size: FULL, text: "(she reads your anoyyed face)", sprite: SPRITES.girlHandsupAnoyyed, voice: ""}, //anoyyed
        line(me, "UH, here just take my namecard", { voice: "mc", nextScene: "celineIntroduces" })
    ]
},


showNameCard: {
    lines: [
        line(me, "oh heres my namecard, i didn't put much effort on it", { voice: "mc", nextScene: "celineIntroduces" })
    ]
},

celineIntroduces: {
    lines: [
        
    { name: "???", size: FULL, text: "(She takes your namecard)", sprite: SPRITES.girlNamecardSmug1, voice:"" },
    line(me, "can i see yours?", {voice: "mc"}),
    { name: "???", size: FULL, text: "(she gleefully gives you her card)", voice:"" },
    { name: "???", size: FULL, paper: celineOmbCard, voice:"" },
    
    { name: "{name}", size: FULL, text: "Celine... the third?",voice:"mc" },
    { name: "Celine III", size: FULL, text: "(she looks at the face your making and laughs)", voice:"" },
    { name: "Celine III", size: FULL, text: "(she nods with a grin on her face)",sprite: SPRITES.girlStandSmug1, voice:"", nextScene: "askIfDeaf" }
]
},

askIfDeaf: {
    lines: [
        line(me,      "oh, so how much celines are there in your family then, must be a lot huh", {voice:"mc"}),
        { name: "Celine III", size: FULL, text: "...", voice:"" },
        
        line(me,      "uh...", {voice:"mc"}),
        { name: "Celine III", size: FULL, text: "...", voice:"" },
        
        line(me,      "are you deaf?", {voice:"mc"}),
        { name: "Celine III", size: FULL, text: "...", voice:"" },
        
        line(me,      "(you made a gesture pointing at your ear, indicating being able to hear)", {voice:""}),
        { name: "Celine III", size: FULL, text: "she shakes her head", sprite: SPRITES.girlStandSmug2, voice:"" },
        
        line(me,      "ohhh", {voice:"mc"}),
        line(me,      "(damn)", {voice:""}),
        
        //Celine leaves
        { name: "Celine III", size: FULL, text: "(a very audible sigh)", sprite: SPRITES.girlStandDefault, voice:"" },
        { size: FULL, text: "(people around you glance over)", voice:"" },
        { name: "Celine III", size: FULL, text: "(she wanders off)", action: fadeOutSprite(2000), voice:"" },
        {size: "0vh", voice:""},
        
        line(me,      "(i couldve handled that better)", {voice:""}),
        line(me,      "(damn it)", {voice:""}),
        line(me,      "(anyways, the PIC seems to be hard at work)", {voice:""}),
        
        line(pic,    "Cane, is Cane present!", {voice: "far"}),
        { name: "distant voice", text: "im here your honor", voice: "far"},
        
        line(pic,    "Is {name} here!", {voice: "far"}),
        { name: "{name}", text: "Im hereee", voice:"mc"},
        
        line(pic,    "Bob Erwin!", {voice: "far"}),
        { name: "distant voice", text: "Hereee", voice: "far"},
        
        line(pic,    "(distant PIC noises)", {voice:""}),
        { name: "{name}", text: "(i wonder what they get by doing all that work)", voice:""},
        
        line(pic,    "Celine!, is celine here?", {voice: "far"}),
        { name: "{name}", text: "(Oh shoot)",  voice:""},
        line(pic,    "Celine!!!", {voice: "far"}),
        { name: "{name}", text: "(i should do something)", size: "0vh", sprite: "", voice:""},
        
        {choices: [
            { label: "go find her", affection: 10, nextScene: "goFindHer" },
            { label: "do nothing", affection: -10, nextScene: "doNothing" },
        ]
    }
]
},

doNothing: {
    lines: [
        { name: "{name}",bg: "images/omb_bg.jpg", text: "(this really doesnt feel right)", voice:""},
        { name: "{name}", text: "(im just gonna...)", voice:""},
        { name: "{name}", text: "(i think im just gonna find a drink)", voice:""},
        { name: "future {name}", text: "i remember walking far to find something", bg: "images/black.jpg", stopSfx: {name: "crowd", duration: 4000}, voice:"mc"  },
        { name: "future {name}", text: "i don't remember what exactly", voice:"mc"},
        { name: "future {name}", text: "i think i subconsciously walked in the same direction that she left in tho", voice:"mc"},
        { name: "{name}", bg: "images/umn2.jpg", text: "Finally a vending machine", voice:"mc"}, //PRETEND THIS IS AN APROPRIATE PHOTO
        { name: "{name}", text: "hold on", voice:"mc"},
        { name: "{name}", text: "isn't that her?", voice:"mc", nextScene: "foundCeline"},
        ]
    },

    goFindHer: {
        lines: [
            { name: "{name}", text: "I definitely gotta find her!", voice:"mc"},
            { name: "{name}", text: "(maybe its best if i just walk in the same direction)", voice:""},
            
            { name: "future {name}", text: "i remember walking far to find her", bg: "images/black.jpg",  stopSfx: {name: "crowd", duration: 4000}, voice:"mc" },
            { name: "future {name}", text: "i don't remember exactly how long", voice:"mc"},
            { name: "future {name}", text: "but the thought of finding her made minutes feels like seconds", voice:"mc"},
            
            { name: "{name}", bg: "images/umn2.jpg", text: "", voice:""}, //PRETEND THIS IS AN APROPRIATE PHOTO
            { name: "{name}", text: "huft", voice:"mc"},
            { name: "{name}", text: "I feel like i've searched everywhere", voice:"mc"},

            { name: "???", size: "0vh", text: "(someone taps your back)", sfx:"touch", voice:"", nextScene: "foundCeline" },

    ]
},


foundCeline: {
    
    lines: [
        //celine appears
        {sfx:"footstep", voice:""},
        
        { 
            name: "Celine III", size: FULL, sprite: SPRITES.girlSway1, text: "..." ,
            action: fadeInSprite(600), voice:""
        },


        { name: "{name}", text: "I FOUND YOU", voice: "mc"},
        { name: "{name}", text: "(yeah she the one who found me)", voice:""},
        
        
        { name: "Celine III", size: FULL, text: "", sprite: SPRITES.girlDrawFxSmug1, voice:""},
        { name: "Celine III", size: FULL, text: "(starts writing on a yellow sticky note)", sprite: SPRITES.girlDrawSmug1, voice:""},
        { name: "{name}", paper: paper2, sprite: SPRITES.girlStandDefault, voice:""},


        { name: "{name}", text: "its alrightt!", voice:"mc"},
        { name: "{name}", text: "oh yeah, she cant hear me i forgot", voice:"mc"},
        { name: "{name}", text: "(uhh, what do i do)", voice:""},
        { name: "Celine III", text: "...", voice:""},
        { name: "{name}", text: "(think of something pleaseeeeeeeee)", voice:""},
        { name: "Celine III", text: "...", voice:""},
        { name: "{name}", text: "(anything is better than this silence at this point)", voice:""},
        { name: "{name}", text: "(but then again, that's normal for her right?)", voice:""},
        { name: "{name}", text: "(i wonder how it's like to live that life)", voice:""},
        { name: "{name}", text: "(her eyes has that same lonely glimmer to it)", voice:""},
        { name: "{name}", text: "(oh yeah im still talking to someone)", sprite: SPRITES.girlStandTsundere1, voice:""},
        { name: "{name}", text: "[akward thumbs up]", voice:""},
        { name: "Celine III", text: "...", sprite: SPRITES.girlStandSmug2, voice:""},
        { name: "Celine III", size: FULL, text: "(starts writing on a yellow sticky note)", sprite: SPRITES.girlDrawFxSmug2, voice:""},
        { name: "{name}", paper: paper3, sprite: SPRITES.girlStandSmug2, voice:""},
        { name: "{name}", text: "(nods profusely)", voice:""},
        {sprite: SPRITES.girlStandSmug1, voice:""},
        { name: "Celine III", size: FULL, text: "(she wanders off again)", action: fadeOutSprite(2000), voice:""},
        { name: "{name}", text: "...", voice:""},
        { name: "{name}", text: "oh, right... i forgot my uncle teaches sign language", voice:"mc"},
        { name: "{name}", text: "I've never actually spoken to him", voice:"mc"},
        { name: "{name}", text: "I hope he doesn't mind me waltzing up to his place", voice:"mc"},
        { name: "{name}", text: "hmm, I think my mom has his address", voice:"mc"},
        { name: "{name}", text: "...", voice:""},
        { name: "{name}", text: "alrighttttttttttttt i'll ask him", voice:"mc"},
        { name: "Passerby", text: "you good bro?", voice:"far"},
        { name: "{name}", text: "(i said all of that outloud did i)", voice:""},
        { name: "{name}", text: "(DAMN)", nextScene: "PamanBuasIntro", size: "0vh", sprite: "", voice:"" },
    ]
},

PamanBuasIntro: {
    
    
    lines:[
        {bg: "images/black.jpg", voice:""},
        { name: "{name}", text: "HOLYYY HECKKK!", voice:"mc"},
        
        { name: "{name}", text: "...", bg: "images/school2.webp", loopSfx: "outside", sfx:"bell", voice:"" },
        
        { name: "{name}", text: "HOW COME HE NEVER MENTION THAT HE TEACHES IN THIS MANSION LOOKING THING!", voice:"mc"},
        { name: "{name}", text: "THIS IS CRAZY!", voice:"mc"},
        { name: "Passerby", text: "you good bro?", voice:"far"},
        { name: "{name}", text: "...", voice:""},
        
        { name: "{name}", text: "...", bg: "images/schoolHall.jpg",
            stopSfx: {name: "outside", duration: 0},
            loopSfx: "room",
            sfx: "footstep",
            voice: ""
        },

        { name: "{name}", text: "his class should be around here...", voice:"mc"},

        { name: "{name}", text: "...", sfx: "footstep", voice:""},
        { sfx: "door", voice:""},
        
        
        //Paman buas intro
        { name: "Paman Buas", text: "HELLO THERE KIDOOOOO!", bg: "images/school.webp", stopSfx: "bell",
            sprite: SPRITES.uncleDefault, size: "90vh", y: "-10vh",
            sfx: "mlg",
            voice: "pamanBuas"
        },
        { name: "{name}", text: "Hi unc", size: "90vh", y: "-10vh", voice:"mc"},
        { name: "{name}", text: "So-um", size: "90vh", y: "-10vh", voice:"mc"},
        { name: "Paman Buas", text: "YOU WANNA LEARN ASL?",
            size: "100vh", y: "-10vh",
            voice: "pamanBuas"
        },
        { name: "Paman Buas", text: "OR SHOULD I SAY",
            size: "100vh", y: "-10vh",
            voice: "pamanBuas"
        },
        
        { name: "Paman Buas", text: "American Sign Language™",
            size: "130vh", y: "-10vh",
            voice: "pamanBuas"
        },
        
        { name: "{name}", text: "HOW...",
            size: "90vh", y: "-10vh",
            voice: "mc"
        },

        { name: "{name}", text: "did you know?",
            size: "90vh", y: "-10vh",
            voice: "mc"
        },

        { name: "Paman Buas", text: "I KNOW ALL SORTS OF THINGS KIDDO",
            size: "90vh", y: "-10vh",
            voice: "pamanBuas"
        },

        { name: "{name}", text: "Alright thats perfect",
            size: "90vh", y: "-10vh",
            voice: "mc"
        },

        { name: "{name}", text: "So, will you teach me ASL?",
            size: "90vh", y: "-10vh",
            voice: "mc"
        },

        { name: "Paman Buas", text: "American Sign Language™",
            size: "160vh", y: "40vh",
            voice: "pamanBuas"
        },

        { name: "{name}", text: "UM... yeah, will you teach me American Sign Language TM?",
            size: "90vh", y: "-10vh",
            voice: "mc"
        },

        { name: "Paman Buas", text: "...",
            size: "160vh", y: "40vh",
            voice: ""
        },

        { name: "Paman Buas", text: "YEEEEEEEEEEEEEEEEEEEEEEEEEESSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSs",
            size: "90vh", y: "-10vh",
            sfx: "mlg",
            voice: "pamanBuas"
        },

        { name: "Paman Buas", text: "HERE WE GO!",
            size: "90vh", y: "-10vh",
            voice: "pamanBuas",
            nextScene: "LearnSign"
        },

    ]
},
LearnSign:{
    lines:[
        
        { name: "Paman Buas", text: "you see you can learn ASL in a fun way by playing this game",size: "90vh", y: "-10vh", x:"-60vh",bgm: "menu",voice: "pamanBuas",
            //add phone pop up here
            action: unlockPhone, stopBgm: "mlg", bg: "images/school.webp", sprite: SPRITES.uncleDefault
        },
         { name: "Paman Buas", text: "see the app i downloaded on your phone? (look at bottom right)",size: "90vh", y: "-10vh", x:"-60vh",voice: "pamanBuas"},
         { name: "Paman Buas", text: "that app keeps track of your ASL dictionary",size: "90vh", y: "-10vh", x:"-60vh",voice: "pamanBuas"
        },                  
         { name: "Paman Buas", text: "i've already added some words to your dictionary, but you can add more by progressing",
            size: "90vh", y: "-10vh", x:"-60vh",
            
            voice: "pamanBuas"
            //add index words here
        },
         { name: "Paman {name}", text: "Wow thats so cool", size: "90vh", y: "-10vh", x:"-60vh",
            voice: "mc"
        },
         { name: "Paman Buas", text: "yeah, ill give you a moment to try out the signs",
            size: "90vh", y: "-10vh", x:"-60vh",
            voice: "pamanBuas"
        },
        { name: "Paman Buas", text: "if you want to practice the signs click the accesibility button on the top left corner of your screen",
            size: "90vh", y: "-10vh", x:"-60vh",
            voice: "pamanBuas"
        },
         { name: "Paman Buas", text: "if you're done we can continue with a small quiz to test your knowledge",
            size: "90vh", y: "-10vh", x:"-60vh",
            voice: "pamanBuas",
            nextScene: "",
            choices: [
                { label: "Start test",    nextScene: "learnSignQuiz" }
            ]
        },
    ]
},




learnSignQuiz:{
    lines:[
         line(inner, "lets see what you can do", { //quiz 1
                action: () => window.openSignQuiz?.("Paman_buas")
            }),
             { 
            name: "Paman Buas", text: "Good job, now that you've learned some greetings",
            size: "90vh", y: "-10vh", x:"-60vh",
            voice: "pamanBuas"
        },  { 
            name: "Paman Buas", text: "you can finally talk to that girl you're chasing",
            size: "90vh", y: "-10vh", x:"-60vh",
            voice: "pamanBuas"
        },    
        { 
            name: "{name}", text: "what, how did you... (/////) i'm not chasing her!",
            size: "90vh", y: "-10vh", x:"-60vh",
            voice: "mc"
        },       
        { 
            name: "Paman Buas", text: "sure... whatever you say kiddo",
            size: "90vh", y: "-10vh", x:"-60vh",
            voice: "pamanBuas"
        },  
        { 
            name: "{name}", text: "well it's getting late",
            size: "90vh", y: "-10vh", x:"-60vh",
            voice: "mc"
        },    
        { 
            name: "{name}", text: "thanks for teaching me a bit of ASL uncle",
            size: "90vh", y: "-10vh", x:"-60vh",
            voice: "mc"
        },    
        { 
            name: "Paman Buas", text: "no problem kiddo, now go get some rest, you have a big day tomorrow",
            size: "90vh", y: "-10vh", x:"-60vh",
            voice: "pamanBuas",
        },  
        { 
            name: "Paman Buas", text: "before you go, I have a little gift for you, check your index",
            size: "90vh", y: "-10vh", x:"-60vh",
            voice: "pamanBuas",
            unlock_sign: "ily"
        },  
        { 
            name: "Paman Buas", text: "GO GET EM BOY!",
            size: "90vh", y: "-10vh", x:"-60vh",
            voice: "pamanBuas",
        },  
        { 
            name: "{name}", text: "Your a bit of a beast, mr",
            size: "90vh", y: "-10vh", x:"-60vh",
            voice: "mc",
        },  
        { 
            name: "{name}", text: "And i respect that.",
            size: "90vh", y: "-10vh", x:"-60vh",
            voice: "mc",
            nextScene: "nextDay"
            //add index word for i love you here
        },  
    ]
},

nextDay: {
    lines: [
        {  
            stopBgm: "menu",
            size: "0vh", y: "0vh", x:"0vh",
            sprite: SPRITES.NULL,
            name: "{name}", text: "",
            bg: "images/black.jpg",
            voice: "mc",
        }, 
        { 
            name: "{name}", text: "mmmmmmhhhhhhhhhhhhhhhhhhhhhhhhhh",
            sfx:"alarm",
            voice: "mc",
        }, 
        { 
            name: "{name}", text: "..",
            voice: "mc",
            stopSfx: {name: "alarm", duration: 3000},
        }, 
        
        { 
            name: "{name}", text: "CRAP I overslept, I can't be late for my first day of class",
            bg: "images/black.jpg",
            
            voice: "mc",
        },  
        { 
            name: "{name}", text: "Maybe staying up all night practicing was a beefstake",
            voice: "mc",
            
        }, 
        { 
            name: "{name}", text: "MISTAKE",
            voice: "mc",
            
        }, 
        { 
            name: "{name}", text: "what am i saying",
            voice: "mc",
            
        }, 
        { 
            sfx: "cloth1"
            
        }, 
        { 
            sfx: "outside",
            bg : "images/umn2.jpg",
            
        },
        { 
            sfx: "footstep",
            name: "{name}", text: "",
            bg : "images/umn2.jpg",
            voice: "mc",
        },
        
        { 
            name: "{name}", text: "(THATS HER)",
            bg : "images/umn2.jpg",
            voice: "mc",
        },
        { 
            name: "{name}", text: "(Im gonna go say hi to her)",
            voice: "mc",
        },

        
        { 
                name: "???", size: FULL, sprite: SPRITES.girlStandDefault, text: "..." ,
                action: fadeInSprite(600), voice: ""
            },

        line(inner, "...?", {
                action: () => window.openSignQuiz?.("celine_time"), size: FULL, sprite: SPRITES.girlStandDefault,
            }),


        {name: "Celine", text: "(writing)",voice: "", affection:20, size: FULL, sprite: SPRITES.girlDrawFxSmug2},
        {name: "Celine", text: "she gave you a sticky note",voice: "", paper: paper4},
        {name: "Celine", text: "(she nods happily)",voice: "",sprite: SPRITES.girlDrawFxSmug1},
        {name: "{name}", text: "(nods happily too)",voice: ""},
        {name: "Celine", text: "she chuckled",voice: "", sprite: SPRITES.girlStandSmug1},
        {name: "Celine", text: "(she does signs you dont understand)",voice: "celine"},
        {name: "{name}", text: "oh uh...",voice: "mc"},


        line(inner, "...?", {
                action: () => window.openSignQuiz?.("celine_time2")
        }),
        {name: "Celine", text: "she chuckled a second time",voice: "", affection:40, sprite: SPRITES.girlDrawFxSmug2},
        {name: "Celine", text: "she gave you a sticky note",voice: "", paper: paper5 },
    
        {name: "{name}", text: "(hehehehe..)",voice: "mc"},
        {name: "{name}", text: "(how could i ever forget a name like that)",voice: "mc"},
        {name: "{name}", text: "oh right I have classes",voice: "mc"},
        {name: "{name}", text: "uh...",voice: "mc"},
        line(inner, "...?", {
            action: () => window.openSignQuiz?.("celine_time3", {
                onConfess: () => {
                    const current = window.getStoryAffection?.() ?? 0;
                    if (current < 100) window.addStoryAffection?.(100 - current);
                },
                onContinue: () => {
                    window.addStoryAffection?.(-20);
                }
            }),
            nextScene: () => (window.getStoryAffection?.() >= 100 ? "confessionEnding" : "chudEnding")
        })
        ]
        },

    confessionEnding: {
                lines: [
                        {name: "{name}", text: "uh...",voice: "mc", bg: "images/black.jpg"},
                        {name: "{name}", text: "i guess i should go to class",voice: "mc"},
                        {name: "Celine III", text: "she tugs at your shirt",voice: "celine"},
                        {name: "celine", text: "(wait)",voice: "celine"},
                         line(inner, "...?", {
            action: () => window.openSignQuiz?.("confession")}),
                        {name: "celine", text: "(////)",voice: "celine"},
                        {name: "", text: "TO BE CONTINUED...",voice: "celine"},
                ]//foto tugu together
    },

    chudEnding: {
        lines: [
            {name: "{name}", text: "uh...",voice: "mc"},
            {name: "{name}", text: "i guess i should go to class",voice: "mc"},
            {name: "{name}", text: "i'll see you later",voice: "mc"},
            {name: "Celine", text: "she nods and waves goodbye",voice: "", affection:-20},
            {name: "{name}", text: "(I never saw her again)",voice: "mc"}

        ]
    }

  
};

/*

line(inner, "", {
                action: () => window.openSignQuiz?.("Paman_buas")
                })
            }),

line(inner, "...?", {
                action: () => window.openSignQuiz?.("celine_time", {
                    onConfess:  () => console.log("Signed I love you to Celine!"), //100 affection
                    onContinue: () => console.log(" continuing normal story.") // - affection
                })
            }),
*/