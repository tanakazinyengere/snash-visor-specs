## Inspiration

People tend to know their own room by the look of it, and finding the door or the table in there purely by ear is something hardly anyone has ever bothered to practise, which is a bit of a gap when you think about it. What I wanted to build was a way of practising it while you can still see, so that every guess gets checked, and the seeing gets taken away slowly rather than all at once.

## What it does

Setting it up is just turning to face a door or a chair or a table or a step and pinching the name, which leaves a dot there with its own noise, and you need at least three before Start shows up. It'll test you once with no light at all, then the markers come on and you practise, with each one fading a little every time you find it and creeping back when you miss, and right at the end it tests you in the dark again and puts both scores side by side, so how many degrees you were off and how many seconds you took.

## How I built it

I put it together in Lens Studio 5.25, writing it in TypeScript and leaning on Snap's InteractionKit, UIKit and spatial audio for the hands, buttons and sound. The rules for scoring and fading sit off on their own in a small file that knows nothing about the Lens, so I could test them without opening Lens Studio at all, and the sounds are all made by a short script, so none of it is borrowed from anywhere.

## Challenges

I'd not clocked at first that nobody can find a button with their eyes shut, so any pinch counts now, wherever your hand is, and the sound loops till you make one. My first go at the layout stuck the card straight over the marker you'd just put down, which I only noticed when I saw it running, and I fixed it by shoving the card lower and lifting the marker.

## What I learned

For something made for glasses there's very little to look at, and while a sound is playing there's honestly nothing on screen at all, which I think is the right way round.

## What's next

None of this has been on real glasses yet, it's only run in Lens Studio's preview, and the next thing I'd want to know is whether left, right and distance come through properly on the real glasses, and after that what people with low vision make of it, because until then I can't say it helps anyone.
