// Snash Visor: learn your own room by ear while you can still see it.
// Mark a few places, then find each one by its sound. Its light fades as you get it right.
import { InteractionManager } from "InteractionKit.lspkg/Core/InteractionManager/InteractionManager"
import { InteractorInputType } from "InteractionKit.lspkg/Core/Interactor/Interactor"
import WorldCameraFinderProvider from "InteractionKit.lspkg/Providers/CameraProvider/WorldCameraFinderProvider"
import { RectangleButton } from "UIKit.lspkg/Scripts/Components/Button/RectangleButton"
import { Answer, average, errorDeg, Fading } from "./Practice"

type Mode = "mark" | "brief" | "check" | "practice" | "result"
type Place = { id: string; object: SceneObject; dot: Text; name: Text; audio: AudioComponent }

const NAMES = ["Door", "Chair", "Table", "Step"]
const TRACKS: { [id: string]: AudioTrackAsset } = {
  Door: requireAsset("../Sounds/door.wav") as AudioTrackAsset,
  Chair: requireAsset("../Sounds/chair.wav") as AudioTrackAsset,
  Table: requireAsset("../Sounds/table.wav") as AudioTrackAsset,
  Step: requireAsset("../Sounds/step.wav") as AudioTrackAsset,
}
const RIGHT = requireAsset("../Sounds/right.wav") as AudioTrackAsset
const AGAIN = requireAsset("../Sounds/again.wav") as AudioTrackAsset

const MARK_DISTANCE = 200 // cm
const CARD_DISTANCE = 110
const REPEAT_SECONDS = 2.4
const WHITE = new vec4(1, 1, 1, 1)
const TEAL = new vec4(0.35, 1.0, 0.8, 1)

@component
export class SnashVisor extends BaseScriptComponent {
  private mode: Mode = "mark"
  private places: Place[] = []
  private card: SceneObject
  private title: Text
  private body: Text
  private nameButtons: SceneObject[] = []
  private startButton: SceneObject
  private againButton: SceneObject
  private tone: AudioComponent
  private cardDirection: vec3 = null

  private queue: string[] = []
  private target: Place = null
  private askedAt = 0
  private nextRepeat = 0
  private waiting = false
  private fading: Fading
  private asked = 0
  private checkNumber = 0
  private firstCheck: Answer[] = []
  private lastCheck: Answer[] = []
  private triggerHeld: boolean[] = []
  private heldOnUi: boolean[] = []
  private tweens: { start: number; length: number; step: (k: number) => void }[] = []

  onAwake() {
    this.createEvent("OnStartEvent").bind(() => this.build())
    this.createEvent("UpdateEvent").bind(() => this.tick())
  }

  // ---------- public so tests and the preview can drive the same code paths ----------

  /** Leave a marker where the wearer is facing. */
  mark(name: string) {
    if (this.mode !== "mark" || this.places.some((p) => p.id === name)) return
    const head = this.headPosition()
    const ahead = this.flatForward()
    const at = head.add(ahead.uniformScale(MARK_DISTANCE)).add(new vec3(0, 6, 0))
    const object = this.child(this.getSceneObject(), "Place " + name, at)
    object.getTransform().setWorldRotation(quat.lookAt(ahead.uniformScale(-1), vec3.up()))
    const dot = this.label(object, "●", 140, new vec3(0, 4, 0), TEAL)
    const caption = this.label(object, name, 90, new vec3(0, -11, 0), WHITE)
    const audio = this.speaker(object, TRACKS[name], true)
    this.places.push({ id: name, object, dot, name: caption, audio })
    audio.play(1)
    this.pop(object, 0.55)
    print("SnashVisor marked " + name + " (" + this.places.length + ")")
    this.showMarkCard()
  }

  /** Begin: first check by ear, practice with fading light, last check by ear. */
  start() {
    if (this.mode !== "mark" || this.places.length < 3) return
    this.checkNumber = 1
    this.firstCheck = []
    this.lastCheck = []
    this.brief("Close your eyes", "Turn to each sound, then pinch.\nThis is your starting score.", () => this.beginCheck())
  }

  /** The wearer says: I am facing it now. */
  answer() {
    if (!this.waiting || !this.target) return
    this.waiting = false
    const place = this.target
    const deg = errorDeg(this.headPosition(), this.forward(), place.object.getTransform().getWorldPosition())
    const seconds = getTime() - this.askedAt
    place.audio.stop(false)
    if (this.mode === "check") {
      const list = this.checkNumber === 1 ? this.firstCheck : this.lastCheck
      list.push({ id: place.id, deg, seconds })
      print("SnashVisor check " + this.checkNumber + " " + place.id + " " + Math.round(deg) + " deg " + seconds.toFixed(1) + " s")
      this.after(0.9, () => this.askCheck())
    } else {
      const hit = this.fading.answer(place.id, deg)
      print("SnashVisor practice " + place.id + " " + Math.round(deg) + " deg " + (hit ? "hit" : "miss"))
      this.tone.audioTrack = hit ? RIGHT : AGAIN
      this.tone.play(1)
      this.light(place, 1) // show where it really was
      this.pop(place.object, 0.45)
      this.after(1.5, () => {
        this.light(place, this.fading.light(place.id))
        this.askPractice()
      })
    }
  }

  restart() {
    if (this.mode !== "result") return
    this.mode = "mark"
    for (const p of this.places) this.light(p, 1)
    this.showMarkCard()
  }

  // ---------- phases ----------

  private beginCheck() {
    this.mode = "check"
    this.card.enabled = false
    for (const p of this.places) this.light(p, 0)
    this.queue = this.shuffled(this.places.map((p) => p.id))
    this.askCheck()
  }

  private askCheck() {
    if (this.queue.length === 0) {
      if (this.checkNumber === 1) this.beginPractice()
      else this.showResult()
      return
    }
    this.ask(this.byId(this.queue.shift()))
  }

  private beginPractice() {
    this.brief("Practice", "Open your eyes. Find each sound.\nIts light fades as you get it right.", () => {
      this.mode = "practice"
      this.card.enabled = false
      this.fading = new Fading(this.places.map((p) => p.id))
      this.asked = 0
      this.target = null
      for (const p of this.places) this.light(p, 1)
      this.askPractice()
    })
  }

  private askPractice() {
    if (this.fading.done() || this.asked >= this.places.length * 4) {
      this.checkNumber = 2
      this.brief("Close your eyes", "One last check, with no light.", () => this.beginCheck())
      return
    }
    this.asked++
    this.ask(this.byId(this.fading.next(this.target ? this.target.id : null)))
  }

  private ask(place: Place) {
    this.target = place
    this.askedAt = getTime()
    this.nextRepeat = getTime() + REPEAT_SECONDS
    this.waiting = true
    place.audio.play(1)
    this.state("asking " + this.mode + " " + place.id)
  }

  private showResult() {
    this.mode = "result"
    for (const p of this.places) this.light(p, 1)
    const first = average(this.firstCheck)
    const last = average(this.lastCheck)
    this.title.text = "By ear, no light"
    this.body.text =
      "First try: " + first.deg + "° off, " + first.seconds + " s\nNow: " + last.deg + "° off, " + last.seconds + " s"
    for (const b of this.nameButtons) b.enabled = false
    this.startButton.enabled = false
    this.againButton.enabled = true
    this.showCard()
    this.cardDirection = null
    this.state("result " + first.deg + "/" + first.seconds + " " + last.deg + "/" + last.seconds)
  }

  private brief(title: string, body: string, then: () => void) {
    this.mode = "brief"
    this.title.text = title
    this.body.text = body
    for (const b of this.nameButtons) b.enabled = false
    this.startButton.enabled = false
    this.againButton.enabled = false
    this.showCard()
    this.cardDirection = null
    this.after(3.5, then)
  }

  private showMarkCard() {
    const n = this.places.length
    this.title.text = n === 0 ? "Snash Visor" : n + " marked"
    this.body.text =
      n < 3 ? "Face a door, chair, table or step,\nthen pinch its name." : "Mark another, or pinch Start."
    NAMES.forEach((name, i) => (this.nameButtons[i].enabled = !this.places.some((p) => p.id === name)))
    this.startButton.enabled = n >= 3
    this.againButton.enabled = false
    this.showCard()
  }

  // ---------- every frame ----------

  private tick() {
    if (!this.card) return
    this.animate()
    if (this.card.enabled) this.followCard()
    if (this.waiting && getTime() >= this.nextRepeat) {
      this.nextRepeat = getTime() + REPEAT_SECONDS
      this.target.audio.play(1)
    }
    this.readPinches()
  }

  /** A pinch on empty space answers. Pinches that started on a button are left to the button. */
  private readPinches() {
    const interactors = InteractionManager.getInstance().getInteractorsByType(InteractorInputType.All)
    for (let i = 0; i < interactors.length; i++) {
      const it = interactors[i]
      const held = it.isActive() && it.currentTrigger !== 0
      if (held && !this.triggerHeld[i]) this.heldOnUi[i] = !!it.currentInteractable || !this.waiting
      if (!held && this.triggerHeld[i] && !this.heldOnUi[i]) this.answer()
      this.triggerHeld[i] = held
    }
  }

  /** The card stays put until the wearer turns well away from it, then comes back in front. */
  private followCard() {
    const ahead = this.flatForward()
    if (!this.cardDirection || this.cardDirection.angleTo(ahead) > 0.45) this.cardDirection = ahead
    const head = this.headPosition()
    const goal = head.add(this.cardDirection.uniformScale(CARD_DISTANCE)).add(new vec3(0, -19, 0))
    const t = this.card.getTransform()
    const now = t.getWorldPosition()
    t.setWorldPosition(vec3.lerp(now, goal, Math.min(1, getDeltaTime() * 6)))
    t.setWorldRotation(quat.lookAt(this.cardDirection.uniformScale(-1), vec3.up()))
  }

  // ---------- motion ----------

  private tween(length: number, step: (k: number) => void, delay = 0) {
    step(0)
    this.tweens.push({ start: getTime() + delay, length, step })
  }

  private animate() {
    const now = getTime()
    this.tweens = this.tweens.filter((t) => {
      const k = Math.min(1, Math.max(0, (now - t.start) / t.length))
      t.step(k)
      return k < 1
    })
    // Every lit marker breathes the same way, so the motion never gives an answer away.
    const breathe = 1 + 0.06 * Math.sin(now * 2.4)
    for (const p of this.places) p.dot.getSceneObject().getTransform().setLocalScale(vec3.one().uniformScale(breathe))
  }

  /** Grows from small to full size with a little overshoot. */
  private pop(object: SceneObject, length: number) {
    this.tween(length, (k) => {
      const c = 1.7
      const eased = 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2)
      object.getTransform().setLocalScale(vec3.one().uniformScale(0.6 + 0.4 * eased))
    })
  }

  private showCard() {
    this.card.enabled = true
    this.pop(this.card, 0.4)
  }

  /** The opening: three rings of sound spread out from behind the card and fade. */
  private ripples() {
    for (let i = 0; i < 3; i++) {
      const ring = this.label(this.card, "○", 160, new vec3(0, 6, -2), TEAL)
      const object = ring.getSceneObject()
      this.tween(
        1.6,
        (k) => {
          object.enabled = k > 0 && k < 1
          object.getTransform().setLocalScale(vec3.one().uniformScale(0.4 + 3 * k))
          const fade = (1 - k) * (1 - k)
          ring.textFill.color = new vec4(TEAL.x * fade, TEAL.y * fade, TEAL.z * fade, fade)
        },
        i * 0.28
      )
    }
  }

  // ---------- building blocks ----------

  private build() {
    const camera = WorldCameraFinderProvider.getInstance().getComponent().getSceneObject()
    if (!camera.getComponent("Component.AudioListenerComponent")) {
      camera.createComponent("Component.AudioListenerComponent")
    }
    this.tone = this.speaker(this.getSceneObject(), RIGHT, false)
    this.card = this.child(this.getSceneObject(), "Card", this.headPosition().add(new vec3(0, -19, -CARD_DISTANCE)))
    this.title = this.label(this.card, "", 120, new vec3(0, 11, 0), TEAL)
    this.body = this.label(this.card, "", 88, new vec3(0, 4, 0), WHITE)
    NAMES.forEach((name, i) => {
      this.nameButtons.push(this.button(name, new vec3((i - 1.5) * 11.5, -4, 0), 10.5, () => this.mark(name)))
    })
    this.startButton = this.button("Start", new vec3(0, -11, 0), 20, () => this.start())
    this.againButton = this.button("Practise again", new vec3(0, -11, 0), 24, () => this.restart())
    this.showMarkCard()
    this.ripples()
    print("SnashVisor ready")
  }

  private button(text: string, at: vec3, width: number, press: () => void): SceneObject {
    const object = this.local(this.card, "Button " + text, at)
    const button = object.createComponent(RectangleButton.getTypeName()) as RectangleButton
    button.size = new vec3(width, 5.5, 1)
    button.initialize()
    button.onTriggerUp.add(press)
    this.label(object, text, 68, new vec3(0, 0, 1.2), WHITE)
    return object
  }

  private label(parent: SceneObject, value: string, size: number, at: vec3, color: vec4): Text {
    const object = this.local(parent, "Label", at)
    const text = object.createComponent("Component.Text") as Text
    text.text = value
    text.size = size
    text.textFill.color = color
    text.horizontalAlignment = HorizontalAlignment.Center
    text.verticalAlignment = VerticalAlignment.Center
    return text
  }

  private speaker(object: SceneObject, track: AudioTrackAsset, spatial: boolean): AudioComponent {
    const audio = object.createComponent("Component.AudioComponent") as AudioComponent
    audio.audioTrack = track
    audio.playbackMode = Audio.PlaybackMode.LowLatency
    if (spatial) {
      audio.spatialAudio.enabled = true
      audio.spatialAudio.positionEffect.enabled = true
    }
    return audio
  }

  private light(place: Place, level: number) {
    place.object.enabled = true
    place.dot.getSceneObject().enabled = level > 0
    place.name.getSceneObject().enabled = level > 0
    // The display adds light to the room, so a darker colour reads as fainter.
    place.dot.textFill.color = new vec4(TEAL.x * level, TEAL.y * level, TEAL.z * level, 1)
    place.name.textFill.color = new vec4(level, level, level, 1)
  }

  private child(parent: SceneObject, name: string, world: vec3): SceneObject {
    const object = global.scene.createSceneObject(name)
    object.setParent(parent)
    object.getTransform().setWorldPosition(world)
    return object
  }

  private local(parent: SceneObject, name: string, at: vec3): SceneObject {
    const object = global.scene.createSceneObject(name)
    object.setParent(parent)
    object.getTransform().setLocalPosition(at)
    return object
  }

  private headPosition(): vec3 {
    return WorldCameraFinderProvider.getInstance().getWorldPosition()
  }

  /** The direction the wearer faces. A camera looks down its own -Z. */
  private forward(): vec3 {
    return WorldCameraFinderProvider.getInstance().getTransform().back
  }

  private flatForward(): vec3 {
    const f = this.forward()
    return new vec3(f.x, 0, f.z).normalize()
  }

  /** Names the Lens object after what it is doing, so preview tests can follow along. */
  private state(value: string) {
    this.getSceneObject().name = "Snash Visor | " + value
    print("SnashVisor " + value)
  }

  private byId(id: string): Place {
    return this.places.filter((p) => p.id === id)[0]
  }

  private shuffled(ids: string[]): string[] {
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      const swap = ids[i]
      ids[i] = ids[j]
      ids[j] = swap
    }
    return ids
  }

  private after(seconds: number, run: () => void) {
    const event = this.createEvent("DelayedCallbackEvent")
    event.bind(run)
    event.reset(seconds)
  }
}
