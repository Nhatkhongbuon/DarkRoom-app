'use strict'
// Opens photos in the browser. Nothing in here sends anything anywhere: the page's rules in index.html do not allow it.
globalThis.photos = (() => {
    let worker = null
    let waiting = null
    let decoderMemory = 0

    /** One question at a time: the decoder is a single worker. */
    function ask(question, transfer = []) {
        const before = waiting?.promise ?? Promise.resolve()
        const mine = {}
        mine.promise = before.catch(() => {}).then(() => new Promise((resolve, reject) => {
            worker ??= new Worker('photo-worker.js')
            worker.onmessage = ({data}) => {
                decoderMemory = data.memory ?? decoderMemory
                data.error ? reject(new Error(data.error)) : resolve(data)
            }
            worker.onerror = (event) => {
                event.preventDefault()
                // A decoder that gave up may have left anything in its memory.
                worker.terminate()
                worker = null
                decoderMemory = 0
                reject(new Error(event.message || 'the decoder gave up'))
            }
            worker.postMessage(question, transfer)
        }))
        waiting = mine
        return mine.promise
    }

    const text = (bytes, from, to) => String.fromCharCode(...bytes.subarray(from, to))

    /** Whether the browser itself may know this kind of picture. All others are for the raw decoder. */
    function isFinished(bytes) {
        if (bytes[0] === 0xFF && bytes[1] === 0xD8) return true
        if (text(bytes, 1, 4) === 'PNG' || text(bytes, 0, 3) === 'GIF' || text(bytes, 0, 2) === 'BM') return true
        if (text(bytes, 0, 4) === 'RIFF' && text(bytes, 8, 12) === 'WEBP') return true
        return text(bytes, 4, 8) === 'ftyp' && text(bytes, 8, 12) !== 'crx '
    }

    /** Whether the profile in the file is one of the wide kinds that phones use. Its name is in UTF-16, or in ASCII in old ones. */
    function isWide(bytes) {
        const names = ['Display P3', 'DCI-P3', 'P3 D65', 'Adobe RGB', 'ProPhoto', 'Rec.2020', 'BT.2020']
        const all = new TextDecoder('latin1').decode(bytes)
        return names.some((name) => all.includes(name) || all.includes([...name].join('\0')))
    }

    function sized(width, height, side) {
        const scale = Math.min(side / Math.max(width, height), 1)
        return [Math.max(Math.round(width * scale), 1), Math.max(Math.round(height * scale), 1)]
    }

    function drawn(picture, width, height, colorSpace, options = {}) {
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const context = canvas.getContext('2d', {colorSpace, ...options})
        if (!context) throw new Error('no memory for the picture')
        context.imageSmoothingEnabled = true
        context.imageSmoothingQuality = 'high'
        context.drawImage(picture, 0, 0, width, height)
        return [canvas, context]
    }

    async function openFinished(file, side, smallSide, thumbSide) {
        const p3 = isWide(new Uint8Array(await file.slice(0, 1 << 20).arrayBuffer()))
        const colorSpace = p3 ? 'display-p3' : 'srgb'
        const address = URL.createObjectURL(file)
        try {
            const picture = new Image()
            picture.src = address
            await picture.decode()
            const [fullWidth, fullHeight] = [picture.naturalWidth, picture.naturalHeight]
            const [width, height] = sized(fullWidth, fullHeight, side)
            const [pixels] = drawn(picture, width, height, colorSpace)
            const [smallWidth, smallHeight] = sized(width, height, smallSide)
            const [, context] = drawn(pixels, smallWidth, smallHeight, colorSpace, {willReadFrequently: true})
            const small = context.getImageData(0, 0, smallWidth, smallHeight, {colorSpace}).data
            const [thumbWidth, thumbHeight] = sized(width, height, thumbSide)
            const [thumb] = drawn(pixels, thumbWidth, thumbHeight, colorSpace)
            return {raw: false, width, height, fullWidth, fullHeight, p3, kelvin: 0, tint: 0, pixels, smallWidth, smallHeight, small, thumbWidth, thumbHeight, thumb}
        } finally {
            URL.revokeObjectURL(address)
        }
    }

    async function openRaw(file, side, smallSide, thumbSide) {
        const bytes = await file.arrayBuffer()
        return {raw: true, p3: true, ...await ask({open: bytes, side, smallSide, thumbSide}, [bytes])}
    }

    return {
        async open(file, side, smallSide, thumbSide) {
            const start = new Uint8Array(await file.slice(0, 16).arrayBuffer())
            return (isFinished(start) ? openFinished : openRaw)(file, side, smallSide, thumbSide)
        },
        whiteBalance: (kelvin, tint) => ask({kelvin, tint}).then(({matrix}) => matrix),
        get decoderMemory() { return decoderMemory },
    }
})()
