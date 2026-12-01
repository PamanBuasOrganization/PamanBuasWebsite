import { bgmTracks, loopSFX, playSFX } from "./audio.js";
import { unlockPhone, openPhone } from "./phone.js";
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

    uncleDefault: "images/pamanbuasfake.png"
};

const FULL = "105vh"; // sprite height used when a character is on screen

// Make constants here to use in the story
const idk           = { name: "???", size: "0vh" };    
const inne         = { size: "0vh" };                             
const inner        = { name: "{name}", size: "0vh", voice:"mc" };                             
const me            = { name: "{name}",voice: "mc" };

const unknown       = { name: "???",        sprite: SPRITES.girlPeace,  size: FULL };    
const celine        = { name: "Celine III", size: FULL };

const pic           = { name: "PIC", voice: "far" };   
const uncle         = { name: "Uncle Buas", sprite: SPRITES.uncleDefault, size: FULL };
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

export const dialogues = {
    // Act 1
    story: {
        
    
        lines: [
            //black bg sequence
            line(inne, "It was around late august.", { bg: "images/black.jpg", voice: "" }),
            line(inne, "I somehow got enrolled in UNM, one of the most prestigious universities for design and media"),
            line(inne, "Honestly, i didn't plan on going to university at all before i got here."),
            line(inne, "About a year ago I graduated high school and that's the last time i was really around a group of people."),
            line(inne, "I would stay in my room all day and all night."),
            line(inne, "My parents were just worried i would end up jobless."),
            line(inne, "They want me to be more like my uncle, but im not really fond of being the teacher role."),
            line(inne, "Truth be told, i dont even remember how i ended up here."),
            
            //start omb scene
            line(inne, "", { bg: "images/omb_bg.jpg", loopSfx: "crowd" }), // visual or sfx or function or action pake {}, text pake ""
            line(inne,"..."),
            line(inne, "(its so loud here)", { bg: "images/omb_bg.jpg" }),
            
            //pic moment
            line(pic, "Everyone! please check your attire and namecard.", {voice: "far"}),
            line(pic, "Make sure you have them ON!"),
            
            line(inne, "Oh yeah, i should probably put this on now", {voice: "mc"}),
            line(inne, "(enter your name)", {paper: playerOmbCard, voice:""}),
            
            line(inner, "(i should find my group then)", {voice: ""}),
            line(inner, "(wish they could just find me instead tho)", {voice: ""}),
            line(inner, "Damn its so hot here", {voice: "mc"}),
            { name: "???", size: "0vh", text: "(someone taps your back)", sfx:"touch", voice:"" },
            {sfx:"footstep"},
            
            //celine appears
            { 
                name: "???", size: FULL, sprite: SPRITES.girlSway1, text: "..." ,
                action: fadeInSprite(600)
            },
            
            line(me,      "Oh-Hey", {voice: "mc"}),
            line(me,      "um..."),
            line(me,      "Hello there?"),
            
            { name: "???", size: FULL, sprite: SPRITES.girlSway2, text: "...", voice: ""},
            line(me,      "(i dont think she can hear me admist all the noise)", {voice: "mc"}),
            line(me,      "HELLO THEREEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE!"),
            { name: "???", size: FULL, sprite: SPRITES.girlSway3, text: "...", affection: -10,  voice: "" },
            line(me,      "um", {voice: "mc"}),
            
            
            line(me,      "(is she ignoring me on purpose)?"),
            
            { name: "???", size: FULL, text: "", sprite: SPRITES.girlDrawTsundere1, voice: "" },
            { name: "???", size: FULL, text: "(starts writing on a yellow sticky note)",},
            { name: "{name}", paper: paper1, sprite: SPRITES.girlDrawSmug1, voice: "mc"},
            { name: "{name}", text: "my name?",
            
            
            choices: [
                { label: "tell her my name", nextScene: "sayYourName" },
                { label: "show namecard",    nextScene: "showNameCard" }
            ]
        }
    ]
},

sayYourName: {
    lines: [
        line(me, "my names {name}"),
        { name: "???", size: FULL, text: "...", sprite: SPRITES.girlHandsupSmug1, voice: "" },
        line(me, "um helooooooooow?"),
        { name: "???", size: FULL, text: "...", voice: ""},
        line(me, "(is she serious)?"),
        { name: "???", size: FULL, text: "(she reads your anoyyed face)", sprite: SPRITES.girlHandsupAnoyyed, voice: ""}, //anoyyed
        line(me, "UH, here just take my namecard", { nextScene: "celineIntroduces" })
    ]
},


showNameCard: {
    lines: [
        line(me, "oh heres my namecard, i didn't put much effort on it", { nextScene: "celineIntroduces" })
    ]
},

celineIntroduces: {
    lines: [
        
    { name: "???", size: FULL, text: "(She takes your namecard)", sprite: SPRITES.girlNamecardSmug1, voice:"" },
    line(me, "can i see yours?"),
    { name: "???", size: FULL, text: "(she gleefully gives you her card)", voice:"" },
    { name: "???", size: FULL, paper: celineOmbCard, voice:"" },
    
    { name: "{name}", size: FULL, text: "Celine... the third?",voice:"mc" },
    { name: "Celine III", size: FULL, text: "(she looks at the face your making and laughs)", voice:"" },
    { name: "Celine III", size: FULL, text: "(she nods with a grin on her face)",sprite: SPRITES.girlStandSmug1, nextScene: "askIfDeaf" }
]
},

askIfDeaf: {
    lines: [
        line(me,      "oh, so how much celines are there in your family then, must be a lot huh"),
        { name: "Celine III", size: FULL, text: "...", voice:"" },
        
        line(me,      "uh..."),
        { name: "Celine III", size: FULL, text: "...", voice:"" },
        
        line(me,      "are you deaf?"),
        { name: "Celine III", size: FULL, text: "...", voice:"" },
        
        line(me,      "(you made a gesture pointing at your ear, indicating being able to hear)", {voice:""}),
        { name: "Celine III", size: FULL, text: "she shakes her head", sprite: SPRITES.girlStandSmug2, voice:"" },
        
        line(me,      "ohhh"),
        line(me,      "(damn)", {voice:""}),
        
        //Celine leaves
        { name: "Celine III", size: FULL, text: "(a very audible sigh)", sprite: SPRITES.girlStandDefault },
        { size: FULL, text: "(people around you glance over)"},
        { name: "Celine III", size: FULL, text: "(she wanders off)", action: fadeOutSprite(2000)},
        {size: "0vh"},
        
        line(me,      "(i couldve handled that better)", {voice:""}),
        line(me,      "(damn it)", {voice:""}),
        line(me,      "(anyways, the PIC seems to be hard at work)", {voice:""}),
        
        line(pic,    "Cane, is Cane present!"),
        { name: "distant voice", text: "im here your honor", voice: "far"},
        
        line(pic,    "Is {name} here!"),
        { name: "{name}", text: "Im hereee", voice:"mc"},
        
        line(pic,    "Bob Erwin!"),
        { name: "distant voice", text: "Hereee", voice: "far"},
        
        line(pic,    "(distant PIC noises)"),
        { name: "{name}", text: "(i wonder what they get by doing all that work)", voice:""},
        
        line(pic,    "Celine!, is celine here?"),
        { name: "{name}", text: "(Oh shoot)",  voice:""},
        line(pic,    "Celine!!!"),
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
        { name: "{name}",bg: "images/omb_bg.jpg", text: "(this really doesnt feel right)"},
        { name: "{name}", text: "(im just gonna...)"},
        { name: "{name}", text: "(i think im just gonna find a drink)"},
        { name: "future {name}", text: "i remember walking far to find something", bg: "images/black.jpg", stopSfx: {name: "crowd", duration: 4000}  },
        { name: "future {name}", text: "i don't remember what exactly"},
        { name: "future {name}", text: "i think i subconsciously walked in the same direction that she left in tho"},
        { name: "{name}", bg: "images/umn2.jpg", text: "Finally a vending machine"}, //PRETEND THIS IS AN APROPRIATE PHOTO
        { name: "{name}", text: "hold on"},
        { name: "{name}", text: "isn't that her?", nextScene: "foundCeline"},
        ]
    },

    goFindHer: {
        lines: [
            { name: "{name}", text: "I definitely gotta find her!"},
            { name: "{name}", text: "(maybe its best if i just walk in the same direction)"},
            
            { name: "future {name}", text: "i remember walking far to find her", bg: "images/black.jpg",  stopSfx: {name: "crowd", duration: 4000} },
            { name: "future {name}", text: "i don't remember exactly how long"},
            { name: "future {name}", text: "but the thought of finding her made minutes feels like seconds"},
            
            { name: "{name}", bg: "images/umn2.jpg", text: ""}, //PRETEND THIS IS AN APROPRIATE PHOTO
            { name: "{name}", text: "huft"},
            { name: "{name}", text: "I feel like i've searched everywhere"},

            { name: "???", size: "0vh", text: "(someone taps your back)", sfx:"touch", nextScene: "foundCeline" },

    ]
},


foundCeline: {
    
    lines: [
        //celine appears
        {sfx:"footstep"},
        
        { 
            name: "Celine III", size: FULL, sprite: SPRITES.girlSway1, text: "..." ,
            action: fadeInSprite(600)
        },


        { name: "{name}", text: "I FOUND YOU", voice: "mc"},
        { name: "{name}", text: "(yeah she the one who found me)"},
        
        
        { name: "Celine III", size: FULL, text: "", sprite: SPRITES.girlDrawFxSmug1},
        { name: "Celine III", size: FULL, text: "(starts writing on a yellow sticky note)", sprite: SPRITES.girlDrawSmug1},
        { name: "{name}", paper: paper2, sprite: SPRITES.girlStandDefault},


        { name: "{name}", text: "its alrightt!"},
        { name: "{name}", text: "oh yeah, she cant hear me i forgot"},
        { name: "{name}", text: "(uhh, what do i do)"},
        { name: "Celine III", text: "..."},
        { name: "{name}", text: "(think of something pleaseeeeeeeee)"},
        { name: "Celine III", text: "..."},
        { name: "{name}", text: "(anything is better than this silence at this point)"},
        { name: "{name}", text: "(but then again, that's normal for her right?)"},
        { name: "{name}", text: "(i wonder how it's like to live that life)"},
        { name: "{name}", text: "(her eyes has that same lonely glimmer to it)"},
        { name: "{name}", text: "(oh yeah im still talking to someone)", sprite: SPRITES.girlStandTsundere1},
        { name: "{name}", text: "[akward thumbs up]"},
        { name: "Celine III", text: "...", sprite: SPRITES.girlStandSmug2},
        { name: "Celine III", size: FULL, text: "(starts writing on a yellow sticky note)", sprite: SPRITES.girlDrawFxSmug2},
        { name: "{name}", paper: paper3, sprite: SPRITES.girlStandSmug2},
        { name: "{name}", text: "(nods profusely)"},
        {sprite: SPRITES.girlStandSmug1},
        { name: "Celine III", size: FULL, text: "(she wanders off again)", action: fadeOutSprite(2000)},
        { name: "{name}", text: "..."},
        { name: "{name}", text: "is it really time to meet my uncle?"},
        { name: "{name}", text: "i never really talk to him after all this time"},
        { name: "{name}", text: "will he mind tho?"},
        { name: "{name}", text: "i know being a teacher is hard so i worry i'll burden him by asking"},
        { name: "{name}", text: "..."},
        { name: "{name}", text: "alrighttttttttttttt i'll ask him"},
        { name: "Passerby", text: "you good bro?"},
        { name: "{name}", text: "(i said all of that outloud did i)"},
        { name: "{name}", text: "(DAMN)", nextScene: "PamanBuasIntro", size: "0vh", sprite: "" },
    ]
},

PamanBuasIntro: {
    
    lines:[
        {bg: "images/black.jpg"},
        { name: "{name}", text: "HOLYYY HECKKK!"},
        
        { name: "{name}", text: "...", bg: "images/school2.webp", loopSfx: "outside", sfx:"bell" },
        
        { name: "{name}", text: "HOW COME HE NEVER MENTION THAT HE TEACHES IN THIS MANSION LOOKING THING!"},
        { name: "{name}", text: "THIS IS CRAZY!"},
        { name: "Passerby", text: "you good bro?"},
        { name: "{name}", text: "..."},
        
        { name: "{name}", text: "...", bg: "images/schoolHall.jpg",
            stopSfx: {name: "outside", duration: 0},
            loopSfx: "room",
            sfx: "footstep",
        },

        { name: "{name}", text: "his class should be around here..."},

        { name: "{name}", text: "...", sfx: "footstep",},
        { sfx: "door"},
        

        //Paman buas intro
        { name: "Paman Buas", text: "HELLO THERE KIDOOOOO!", bg: "images/school.webp", stopSfx: "bell",
            sprite: SPRITES.uncleDefault, size: "50vh", y: "-35vh",
            sfx: "mlg"
        },
        { name: "{name}", text: "Hi unc", size: "50vh", y: "-35vh"},
        { name: "{name}", text: "So-um", size: "50vh", y: "-35vh"},
        { name: "Paman Buas", text: "YOU WANNA LEARN ASL?",
            size: "60vh", y: "-35vh",

        },
        { name: "Paman Buas", text: "OR SHOULD I SAY",
            size: "60vh", y: "-35vh",
        },
        
        { name: "Paman Buas", text: "American Sign Language™",
            size: "75vh", y: "-35vh",
        },
        
        { name: "{name}", text: "HOW...",
            size: "50vh", y: "-35vh",
        },

        { name: "{name}", text: "did you know?",
            size: "50vh", y: "-35vh",
        },

        { name: "Paman Buas", text: "I KNOW ALL SORTS OF THINGS KIDDO",
            size: "60vh", y: "-35vh",
        },

        { name: "{name}", text: "Alright thats perfect",
            size: "50vh", y: "-35vh",
        },

        { name: "{name}", text: "So, will you teach me ASL?",
            size: "50vh", y: "-35vh",
        },

        { name: "Paman Buas", text: "American Sign Language™",
            size: "80vh", y: "-35vh",
        },

        { name: "{name}", text: "UM... yeah, will you teach me American Sign Language TM?",
            size: "60vh", y: "-35vh",
        },

        { name: "Paman Buas", text: "...",
            size: "100vh", y: "-35vh",
        },

        { name: "Paman Buas", text: "YEEEEEEEEEEEEEEEEEEEEEEEEEESSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSs",
            size: "60vh", y: "-35vh",
            sfx: "mlg"
        },

        { name: "Paman Buas", text: "HERE WE GO!",
            size: "60vh", y: "-35vh",
            nextScene: "LearnSign"
        },

    ]

},

LearnSign:{
    lines:[
        { name: "Paman Buas", text: "HERE WE GO!",
            size: "60vh", y: "-35vh", x:"-30vh",
            bgmTracks: "menu",
        },
        





    ]


},



/*
    apologize: {
        lines: [
            line(me,     "so uh"),
            line(celine, "..."),
            line(me, "oh yeah sorry"),
            line(celine, "..."),
            line(me,     "(this silence is killing me)"),
            line(me,     "(quick, think of something to do)"),
            line(me,     "uh... uh... uh... uh... uh...", { nextScene: "findSeats" })
        ]
    },
    
    speakSlowly: {
        lines: [
            line(me,     "uh... can... you... under...stand...me"),
            line(celine, "(she nods clearly while annoyed)", {affection: -10,  nextScene: "findSeats" }),
        ]
    },
    
    findSeats: {
        lines: [
            line(celine, "(she points at the number on your card)"),
            line(me,     "oh were in the same group"),
            line(me,     "we should probably find our seats then"),
            line(celine, "(she sits right next to me)"),
            line(me,     "(there was about a minute of silence, but then again that's normal for her right?)"), //ts a peak line
            line(me,     "(she's looking around everywhere)"),
            line(me,     "(is she lonely?)"),
            line(me,     "(if only someone could talk to her)"),
            line(me,     "(ughh i feel so awkward)"),
            line(me,     "(and my stomach hurts, i think im gonna throw up)"),
            line(celine, "(she taps my shoulder)"),
            line(celine, "(then points at the stage and then points at her ear)"),
            line(me,     "(on the stage are two mc's and they appear to be saying some welcoming remarks)"),
            line(me,     "oh... uh.. they're just saying some welcoming remarks"),
            line(celine, "(she taps my shoulder)"),
            line(celine, "(she nods)"),
            line(me,     "(thats right my uncle was an asl teacher)"),
            // TODO: phone pop-up for the ASL learning app
            line(pic,    "Celine! Celine! is Celine here?"),
            line(me,     "she's staring at the stage not noticing the pic", {
                choices: [
                    { label: "tap her shoulder", affection: 10, nextScene: "tapShoulder" },
                    { label: "raise ur hand",                    nextScene: "raiseHand" }
                ]
            })
        ]
    },
    */
    
/*
    tapShoulder: {
        lines: [
            line(me, "(i tap her shoulder)", { nextScene: "armband" })
        ]
    },

    raiseHand: {
        lines: [
            line(me, "right here, shes right here sir"),
            line(me, "(i raised my hand)", { nextScene: "armband" })
        ]
    },

    armband: {
        lines: [
            line(pic,    "oh there you are, here put this on"),
            line(me,     "he gave her a brown armband"),
            line(pic,    "uhh help your friend put it on"),
            line(me,     "he was looking at me", {
                choices: [{ label: "help her put it on", affection: 15 }]
            }),
            line(celine, "she stares at the armband wondering what it means"),
            line(me,     "(I catch her attention by waving my arm)"),
            // TODO: sign quiz here: "what's ur major?"
            line(celine, "(she starts signing something, but its too fast for me to understand)"),
            line(celine, "(she looks at my confused face)"),
            line(celine, "(then starts writing on her sticky note)"),
            { ...celine, name: "Celine III in writing", text: "(Electrical Engineering)" },
            line(me,     "whoah, i didn't expect that"),
            { ...celine, name: "Celine III in writing", text: "(really?)" },
            line(me,     "we talked for a while after that, but i still couldn't understand her signing"),
            line(me,     "so after the event ended I asked my uncle for advice", { nextScene: "askUncle" })
        ]
    },

    askUncle: {
        lines: [
            line(uncle,       "Hey there kiddo, you said you wanted to learn sign language"),
            line(meWithUncle, "yes uncle", { action: unlockPhone}),
            line(uncle,       "fone"),
        ]
        }
*/
  
};