const LETTERS = [
  ["A", "a", "apple"],
  ["B", "b", "ball"],
  ["C", "c", "cat"],
  ["D", "d", "dog"],
  ["E", "e", "elephant"],
  ["F", "f", "fish"],
  ["G", "g", "goat"],
  ["H", "h", "hat"],
  ["I", "i", "igloo"],
  ["J", "j", "jam"],
  ["K", "k", "kite"],
  ["L", "l", "lion"],
  ["M", "m", "moon"],
  ["N", "n", "nest"],
  ["O", "o", "octopus"],
  ["P", "p", "pizza"],
  ["Q", "q", "queen"],
  ["R", "r", "rainbow"],
  ["S", "s", "sun"],
  ["T", "t", "turtle"],
  ["U", "u", "umbrella"],
  ["V", "v", "volcano"],
  ["W", "w", "whale"],
  ["X", "x", "xylophone"],
  ["Y", "y", "yo-yo"],
  ["Z", "z", "zebra"],
]

class AlphabetPractice {
  constructor() {
    this.canvas = document.querySelector("#letter-canvas")
    this.context = this.canvas.getContext("2d")
    this.letterName = document.querySelector("[data-letter-name]")
    this.letterWord = document.querySelector("[data-letter-word]")
    this.letterProgress = document.querySelector("[data-letter-progress]")
    this.feedback = document.querySelector("[data-letter-feedback]")
    this.strokes = []
    this.currentStroke = null
    this.pointerDown = false
    this.letterIndex = 0

    this.canvas.addEventListener("pointerdown", this.onPointerDown)
    this.canvas.addEventListener("pointermove", this.onPointerMove)
    this.canvas.addEventListener("pointerup", this.onPointerUp)
    this.canvas.addEventListener("pointercancel", this.onPointerUp)

    document.querySelector('[data-letter-action="previous"]').addEventListener("click", () => this.move(-1))
    document.querySelector('[data-letter-action="next"]').addEventListener("click", () => this.move(1))
    document.querySelector('[data-letter-action="clear"]').addEventListener("click", () => this.clear())
    window.addEventListener("resize", () => this.resize())
  }

  start() {
    this.letterIndex = 0
    this.pointerDown = false
    this.currentStroke = null
    this.setLetter()
    this.resize()
  }

  setLetter() {
    const [upper, lower, word] = LETTERS[this.letterIndex]
    this.letterName.textContent = `${upper}${lower}`
    this.letterWord.textContent = `${upper} is for ${word}.`
    this.letterProgress.textContent = `LETTER ${this.letterIndex + 1} OF ${LETTERS.length}`
    this.canvas.setAttribute("aria-label", `Drawing area to trace ${upper} and ${lower}`)
    this.pointerDown = false
    this.currentStroke = null
    this.strokes = []
    this.feedback.textContent = `Trace ${upper} and ${lower}, then say: "${upper} is for ${word}."`
    this.draw()
  }

  move(direction) {
    this.letterIndex = (this.letterIndex + direction + LETTERS.length) % LETTERS.length
    this.setLetter()
  }

  clear() {
    this.pointerDown = false
    this.currentStroke = null
    this.strokes = []
    this.feedback.textContent = "Drawing cleared. Trace the letter when you're ready."
    this.draw()
  }

  resize() {
    const bounds = this.canvas.getBoundingClientRect()
    const pixelRatio = window.devicePixelRatio || 1
    this.canvas.width = Math.round(bounds.width * pixelRatio)
    this.canvas.height = Math.round(bounds.height * pixelRatio)
    this.context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    this.draw()
  }

  draw() {
    const context = this.context
    const { width, height } = this.canvas.getBoundingClientRect()
    const [upper, lower] = LETTERS[this.letterIndex]

    context.clearRect(0, 0, width, height)
    context.textAlign = "center"
    context.textBaseline = "middle"
    context.font = `700 ${Math.min(height * 0.62, width * 0.28)}px "Trebuchet MS", sans-serif`
    context.lineWidth = 2
    context.setLineDash([8, 8])
    context.strokeStyle = "rgba(91, 112, 132, 0.65)"
    context.fillStyle = "rgba(91, 112, 132, 0.12)"
    context.strokeText(upper, width * 0.36, height * 0.5)
    context.strokeText(lower, width * 0.64, height * 0.5)
    context.fillText(upper, width * 0.36, height * 0.5)
    context.fillText(lower, width * 0.64, height * 0.5)

    context.setLineDash([])
    context.lineWidth = 8
    context.lineCap = "round"
    context.lineJoin = "round"
    context.strokeStyle = "#3976d2"
    this.strokes.forEach((stroke) => this.drawStroke(stroke))
    if (this.currentStroke) this.drawStroke(this.currentStroke)
  }

  drawStroke(stroke) {
    if (!stroke.length) return

    const context = this.context
    context.beginPath()
    context.moveTo(stroke[0].x, stroke[0].y)
    stroke.slice(1).forEach((point) => context.lineTo(point.x, point.y))
    if (stroke.length === 1) context.lineTo(stroke[0].x + 0.1, stroke[0].y + 0.1)
    context.stroke()
  }

  getCanvasPoint(event) {
    const bounds = this.canvas.getBoundingClientRect()
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
  }

  onPointerDown = (event) => {
    event.preventDefault()
    this.pointerDown = true
    this.currentStroke = [this.getCanvasPoint(event)]
    this.canvas.setPointerCapture(event.pointerId)
    this.draw()
  }

  onPointerMove = (event) => {
    if (!this.pointerDown) return
    this.currentStroke.push(this.getCanvasPoint(event))
    this.draw()
  }

  onPointerUp = (event) => {
    if (!this.pointerDown) return
    this.pointerDown = false
    if (this.currentStroke) this.strokes.push(this.currentStroke)
    this.currentStroke = null
    const [upper, lower, word] = LETTERS[this.letterIndex]
    this.feedback.textContent = `Nice practice! Keep tracing ${upper} and ${lower}, or continue when you're ready. ${upper} is for ${word}.`
    this.draw()
  }
}

export { AlphabetPractice }
