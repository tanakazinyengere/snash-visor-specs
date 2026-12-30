---
status: draft
---

# Design brief: Snash Visor

Built from the owner's Snash Visor documents and the concept they approved on 30 Dec 2026. Values marked (default) were not chosen by the owner yet.

## The one spatial moment
You are standing in your own room while you can still see it. You pinch the things that matter, each one gets its own sound, and as you keep finding them by ear the light fades, until you turn and pinch the right place with no light at all.

## Why it belongs on glasses
- Uses: draws in the world; leaves your body free.
- Why it's better than the phone or laptop version: the sound comes from the real spot in your room and you answer by turning your head and reaching. A phone would make you hold it and look down.

## Product or overlay
- Type: product (the trainer is the experience).
- What the real version would sense: nothing. The user marks places by hand; the Lens never claims to recognise anything.
- Stand-in for the preview: none needed.

## Where things live
- Where the user is looking during the main task: around the room, at the marked places.
- Places (3 or 4): Door, Chair, Table, Step (default). Face the thing, pinch its name, and a marker is left in that direction, 2 m away (default), ring 20 cm (default).
- Prompt card (default): 1.1 m ahead, a little below eye level, one line of text and large buttons. Hidden while you are answering.
- Result card (default): same place, after the last check.

## Hands and input
- Mark a place: face it and pinch its name.
- Answer: turn to face the sound and pinch anywhere.
- Buttons (large): Door, Chair, Table, Step, Done, Hear again, Practise again.
- Voice: none in this version.

## When things show
- First check (default): no marker light; "close your eyes if you like". This is the starting score.
- Practice (default): each marker starts bright. A right answer dims that one a step (full, half, faint, off). A wrong answer brightens it one step.
- Last check: no marker light. Same measure as the first check.
- After a practice answer the right marker shows for 1.5 s (default) with a short good or try-again tone.
- Out of view: sound only. No arrow, because hearing is the skill being practised.

## Done criteria
Each one can be checked in Lens Studio's preview.
1. I can mark at least three places and each plays its own sound from that spot.
2. A check plays one place's sound; facing it and pinching records how many degrees off I was and how long I took.
3. In practice a marker gets dimmer each time I find it and brighter when I miss, until it is gone.
4. Hear again replays the sound.
5. At the end I see degrees off and seconds for the first check against the last.

## Out of scope
- Recognising objects, detecting obstacles, guiding anyone while they walk.
- Any safety or medical claim. It is practice in a still, familiar room.
- Saving the room between sessions.

## Risks and open questions
- Telling left from right and near from far in the preview's sound may be coarse; real glasses could feel different.
- Height (above or below) is hard to hear; scoring uses the flat angle only (default).

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 2 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
