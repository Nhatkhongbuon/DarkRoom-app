'use strict'
// Develops raw files with the app's own decoder, away from the thread that draws the page. See web/raw/src/lib.rs.
let decoder = null
let photo = 0

const load = async () => (await WebAssembly.instantiateStreaming(fetch('darkroom_web_raw.wasm'), {})).instance.exports

function sized(width, height, side) {
    const scale = Math.min(side / Math.max(width, height), 1)
    return [Math.max(Math.round(width * scale), 1), Math.max(Math.round(height * scale), 1)]
}

/** Three floats for each pixel become four. */
function withAlpha(colors) {
    const all = new Float32Array(colors.length / 3 * 4)
    for (let i = 0, j = 0; i < colors.length; i += 3, j += 4) {
        all[j] = colors[i]
        all[j + 1] = colors[i + 1]
        all[j + 2] = colors[i + 2]
        all[j + 3] = 1
    }
    return all
}

async function open({open: file, side, smallSide, thumbSide}) {
    decoder ??= await load()
    if (photo) decoder.close(photo)
    photo = 0
    const room = decoder.room(file.byteLength)
    new Uint8Array(decoder.memory.buffer, room, file.byteLength).set(new Uint8Array(file))
    photo = decoder.open(room, file.byteLength, side, 40_000_000)
    if (!photo) return {error: 'not a raw photo that the decoder knows'}
    const floats = (address, count) => new Float32Array(decoder.memory.buffer, address, count).slice()
    const [width, height, fullWidth, fullHeight, kelvin, tint] = floats(decoder.info(photo), 6)
    const pixels = new Uint16Array(decoder.memory.buffer, decoder.pixels(photo), width * height * 4).slice()
    const [smallWidth, smallHeight] = sized(width, height, smallSide)
    const small = floats(decoder.reduced(photo, smallWidth, smallHeight), smallWidth * smallHeight * 3)
    const [thumbWidth, thumbHeight] = sized(width, height, thumbSide)
    const thumb = withAlpha(floats(decoder.reduced(photo, thumbWidth, thumbHeight), thumbWidth * thumbHeight * 3))
    decoder.forget_pixels(photo)
    return {width, height, fullWidth, fullHeight, kelvin, tint, pixels, smallWidth, smallHeight, small, thumbWidth, thumbHeight, thumb}
}

function whiteBalance({kelvin, tint}) {
    if (!photo) return {error: 'no photo'}
    return {matrix: new Float32Array(decoder.memory.buffer, decoder.white_balance(photo, kelvin, tint), 9).slice()}
}

onmessage = async ({data}) => {
    let answer
    try {
        answer = data.open ? await open(data) : whiteBalance(data)
    } catch (error) {
        // What the decoder does not expect in a file stops it for good. This makes the page start another one.
        setTimeout(() => { throw error })
        return
    }
    answer.memory = decoder.memory.buffer.byteLength
    postMessage(answer, [answer.pixels, answer.small, answer.thumb].filter(Boolean).map((array) => array.buffer))
}
