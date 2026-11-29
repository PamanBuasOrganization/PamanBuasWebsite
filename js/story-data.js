const SPRITES = {
    girl:  "images/girl-peace-sign.png",
    uncle: "images/pamanbuasfake.png"
};


const FULL = "120vh"; // sprite height used when a character is on screen

const inner  = { name: "{name}", size: "0vh" };                              // inner monologue, no sprite
const me     = { name: "{name}",     sprite: SPRITES.girl,  size: FULL };
const celine = { name: "Celine III", sprite: SPRITES.girl,  size: FULL };
const unknown = { name: "???",       sprite: SPRITES.girl,  size: FULL };    // Celine before we know her name
const pic    = { name: "PIC",        sprite: SPRITES.girl,  size: FULL };    // person in charge; TODO: replace sprite with PIC art
const uncle  = { name: "Uncle Buas", sprite: SPRITES.uncle, size: FULL };
const meWithUncle = { ...me, sprite: SPRITES.uncle };

/** line(speaker, "text", { ...extra }) */
const line = (speaker, text, extra = {}) => ({ ...speaker, text, ...extra });

// ---------- scenes ----------
export const dialogues = {

    // Act 1
    story: {
        lines: [
            line(inner, "It was around late august", { bg: "images/black.jpg" }),
            line(inner, "I recently enrolled in UNM, one of the most prestigious universities for design and media."),
            line(inner, "Truth be told, I was a didn't plan on going to university at all"),
            line(inner, "About a year ago I graduated high school and became a shut in"),
            line(inner, "I would stay in my room all day and all night"),
            line(inner, "My parents were just worried i would end up jobless"),
            line(inner, "Truth be told, i dont even remember how i ended up here"),
            line(inner, "(its so loud here)", { bg: "images/omb_bg.jpg" }),
            line(inner, "(i think im supposed to find my group)"),
            line(inner, "(i wish they could just find me instead)"),

            { name: "???", size: "0vh", text: "(someone taps your back)" },
            line(me,      "he-Hey heyyy uh... um"),
            line(me,      "i didn't hear you there"),
            { name: "???", size: FULL, text: "..." },
            line(me,      "(i dont think she can hear me admist all the noise)"),
            line(me,      "I DIDNT HEAR YOU THEREE! hehe...uhh"),
            { name: "???", size: FULL, text: "..." },
            line(me,      "(is she deaf)?"),
            line(me,      "(nevermind)"),
            { name: "???", size: FULL, text: "(starts writing on a yellow sticky note)" },
            { name: "??? (in writing)", size: FULL, text: "hi whats ur name???" },
            line(me, "Hi whats ur name?", {
                choices: [
                    { label: "tell her my name", nextScene: "sayYourName" },
                    { label: "show namecard",    nextScene: "showNameCard" } 
                ]
            })
        ]
    },

    //next scene 
    sayYourName: {
        lines: [
            line(me, "my names {name}"),
            line(me, "(no response again)?", { nextScene: "celineIntroduces" })
        ]
    },

    //next scene 
    showNameCard: {
        lines: [
            line(me, "oh uh, i didn't put much effort on it", { nextScene: "celineIntroduces" })
        ]
    },

    celineIntroduces: {
        lines: [
            // TODO: show Celine's OMB card here
            { name: "???", size: FULL, text: "(she points at herself, and then points at her card)" },
            { name: "{name}", size: FULL, text: "Celine... the third?" },
            { name: "Celine III", size: FULL, text: "(she looks at the face your making and laughs)" },
            { name: "Celine III", size: FULL, text: "(she nods with a grin on her face)", nextScene: "askIfDeaf" }
        ]
    },

    // ----- the "are you deaf?" moment -----
    askIfDeaf: {
        lines: [
            line(me,      "oh, so how much celines are there in your family then, must be a lot huh"),
            line(unknown, "(She holds her hands out and makes a calming downward motion, asking you to slow down.)"),
            line(me,      "uh... are you deaf?"),
            line(unknown, "...", { affection: -15 }), // annoyed face
            line(unknown, "(then she points to her ear)", {
                choices: [
                    { label: "uh... can... you... under...stand...me", affection: -10, nextScene: "speakSlowly" },
                    { label: "sorry, i didn't know",                  affection:  10, nextScene: "apologize" }
                ]
            })
        ]
    },

    apologize: {
        lines: [
            line(me,     "sorry i wasn't sure if you were"),
            line(celine, "..."),
            line(celine, "..."),
            line(celine, "..."),
            line(me,     "uh oh, silence"),
            line(me,     "quick, think of something to say"),
            line(me,     "uh... uh... uh... uh... uh...", { nextScene: "findSeats" })
        ]
    },

    speakSlowly: {
        lines: [
            line(me,     "uh... can... you... under...stand...me"),
            line(celine, "(she nods still annoyed)", { nextScene: "findSeats" })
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
            line(meWithUncle, "yes uncle")
        ]
    }
}