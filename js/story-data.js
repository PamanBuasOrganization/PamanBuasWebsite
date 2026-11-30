import { unlockPhone, openPhone } from "./phone.js";


export const SPRITES = {
    girlPeace:  "images/girl-omb-sway.png",

    uncle: "images/pamanbuasfake.png"
};

const FULL = "120vh"; // sprite height used when a character is on screen

// Make constants here to use in the story
const inner       = { name: "{name}", size: "0vh" };                             
const me          = { name: "{name}",     sprite: SPRITES.girlPeace,  size: FULL };
const celine      = { name: "Celine III", sprite: SPRITES.girlPeace,  size: FULL };


const unknown     = { name: "???",        sprite: SPRITES.girlPeace,  size: FULL };    
const pic         = { name: "PIC" };   
const uncle       = { name: "Uncle Buas", sprite: SPRITES.uncle, size: FULL };
const meWithUncle = { ...me, sprite: SPRITES.uncle };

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
                <img src="images/orangdongo.jpeg" alt="muka ganteng/cantik njay"> 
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
                    <label for="player-domicile-input">DOMISILI</label>
                    <input type="text" id="player-domicile-input" placeholder="...">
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


export const dialogues = {

    // Act 1
    story: {
        lines: [
            line(inner, "[TEST 1/3] Remembering Uncle's lesson: What is your major?", {
                bg: "images/black.jpg",
                action: () => window.openSignQuiz?.("major")
            }),
            line(inner, "[TEST 2/3] Night practice with Paman Buas (4 greetings + I love you)", {
                action: () => window.openSignQuiz?.("night_practice")
            }),
            line(inner, "[TEST 3/3] Next day meeting Celine (4 greetings + 100% affection confession check)", {
                action: () => window.openSignQuiz?.("celine_reunion", {
                    onConfess:  () => console.log("Signed I love you to Celine!"), //100 affection
                    onContinue: () => console.log(" continuing normal story.") // - affection
                })
            }),
            line(inner, "It was a   round late august.", { bg: "images/black.jpg" }),
            line(inner, "I somehow got enrolled in UNM, one of the most prestigious universities for design and media"),
            line(inner, "Honestly, i didn't plan on going to university at all before i got here."),
            line(inner, "About a year ago I graduated high school and that's the last time i was really around a group of people."),
            line(inner, "I would stay in my room all day and all night."),
            line(inner, "My parents were just worried i would end up jobless."),
            line(inner, "They want me to be more like my uncle, but im not really fond of being the teacher role."),
            line(inner, "Truth be told, i dont even remember how i ended up here."),

            //start omb scene
            line(inner, "", { bg: "images/omb_bg.jpg", sfx: "crowd" }), //change visual or sfx pake {}, text pake ""
            line(inner,"..."),
            line(inner, "(its so loud here)", { bg: "images/omb_bg.jpg" }),

            //pic moment
            line(pic, "Everyone! please check your attire and namecard."),
            line(pic, "Make sure you have them ON!"),

            line(inner, "Oh yeah, i should probably put this on now"),
            line(inner, "(enter your name)", {paper: playerOmbCard}),
            


            line(inner, "(i think im supposed to find my group)"),
            line(inner, "(i wish they could just find me instead tho)"),

            { name: "???", size: "0vh", text: "(someone taps your back)" },
            line(me,      "he-Hey heyyy uh... um"),
            line(me,      "Hello there?"),

            //celine appears
            { name: "???", size: FULL, text: "..." },
            line(me,      "(i dont think she can hear me admist all the noise)"),
            line(me,      "I DIDNT HEAR YOU THEREE! hehe...uhh"),

            { name: "???", size: FULL, text: "..." },
            line(me,      "(is she deaf)?"),
            line(me,      "(nevermind)"),

            { name: "???", size: FULL, text: "(starts writing on a yellow sticky note)" },
            { name: "??? (in writing)", size: FULL, text: "[hi whats ur name?]" },

            line(me, "Hi whats ur name?", {
                choices: [
                    { label: "tell her my name", nextScene: "sayYourName" },
                    { label: "show namecard",    nextScene: "showNameCard" }
                ]
            })
        ]
    },

    sayYourName: {
        lines: [
            line(me, "my names {name}"),
            { name: "???", size: FULL, text: "..." },
            line(me, "(no response again)?", { nextScene: "celineIntroduces" })
        ]
    },

    showNameCard: {
        lines: [
            line(me, "oh heres my namecard, i didn't put much effort on it", { nextScene: "celineIntroduces" })
        ]
    },

    celineIntroduces: {
        lines: [
            // TODO: show Celine's OMB card here
            { name: "???", size: FULL, text: "(nods)" },
            { name: "???", size: FULL, text: "(she gleefully points at her card)" },
            { name: "???", size: FULL, text: "//shows omb card here" },

            { name: "{name}", size: FULL, text: "Celine... the third?" },
            { name: "Celine III", size: FULL, text: "(she looks at the face your making and laughs)" },
            { name: "Celine III", size: FULL, text: "(she nods with a grin on her face)", nextScene: "askIfDeaf" }
        ]
    },

    askIfDeaf: {
        lines: [
            line(me,      "oh, so how much celines are there in your family then, must be a lot huh"),
            line(unknown, "..."),
            line(me,      "uh... are you deaf?"),
            line(unknown, "...", { affection: -15 }), // annoyed face
            line(unknown, "(then she points to her ear)", {
                choices: [
                    { label: "uh... can... you... under...stand...me", affection: -10, nextScene: "speakSlowly" },
                    { label: "(nods profusely)", affection:  10, nextScene: "apologize" },
                ]
            })
        ]
    },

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
            line(me,     "(there was about a minute of silence, but then again that's normal for her right?)"),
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
            line(meWithUncle, "yes uncle", { action: unlockPhone, action: openPhone}),
            line(uncle,       "fone"),
        ]
    }
};