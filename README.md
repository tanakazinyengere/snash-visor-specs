# Snash Visor

This is a Spectacles Lens for practising where your own furniture and doors are by sound, with your eyes there to check you until you don't need them for it.

## How it goes

You turn until you're facing a door, a chair, a table or a step, pinch its name, and it stays marked with its own little sound, and after three of those you pinch Start and get a go with nothing lit, turning to each sound and pinching where you think it is, which is your score to beat.

After that the markers light up and you practise, and every right answer dims one a bit while every miss brings a bit of it back, till they're gone and you're still finding things.

Last of all you do the dark round again and it puts the two scores side by side, in degrees off and seconds, so you can see whether it's done anything.

It can't see your furniture and it won't stop you walking into it, so please don't treat it as a safety or medical gadget, and since I don't own Spectacles yet I've only run it in the preview, which means I can't tell you how it'll feel on real glasses.

## Run it

Running it takes Lens Studio 5.25 or newer, so open `SnashVisor/SnashVisor.esproj`, set the Preview panel to Spectacles, and drag with the right button to look round while a click does the pinching (wear headphones, honestly).

## What's in here

The scoring and fading rules are kept in `Practice.ts` with no Lens code in them, so `npm test` can check them, and `make_sounds.py` makes every sound the Lens plays, which means there's nobody else's music or recordings in it.

The Lens itself is `SnashVisor/Assets/Scripts/SnashVisor.ts`, the plan is in `devpost/design-brief.md`, and Snap's InteractionKit and UIKit packages come with the project so it opens as it is.

## How it was made

The idea and the spec came from me and an AI coding assistant wrote the code using Snap's Lens Studio tools, all of it for this hackathon and none of it recycled.
