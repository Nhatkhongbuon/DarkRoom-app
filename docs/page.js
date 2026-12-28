'use strict'
// What the program asks of the page: numbers about the trial, and the parts that have to be real elements of the page.

globalThis.measure = (() => {
    // Safari loads a page again when it took too much memory, and nothing tells the page. But then it was not left before.
    const kept = globalThis.sessionStorage
    const number = (name) => Number(kept.getItem(name) ?? 0)
    if (kept.getItem('here') === 'yes') kept.setItem('reloads', number('reloads') + 1)
    kept.setItem('here', 'yes')
    addEventListener('pagehide', () => kept.setItem('here', 'no'))
    addEventListener('pageshow', () => kept.setItem('here', 'yes'))

    function graphics() {
        const gl = document.createElement('canvas').getContext('webgl2')
        if (!gl) return 'no WebGL 2'
        const info = gl.getExtension('WEBGL_debug_renderer_info')
        const name = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)
        gl.getExtension('WEBGL_lose_context')?.loseContext()
        return name
    }

    return {
        device() {
            const agent = navigator.userAgent
            const system = /(?:iPhone )?OS (\d+[_.]\d+(?:[_.]\d+)?)/.exec(agent)?.[1].replaceAll('_', '.')
            const browser = /(?:CriOS|FxiOS|EdgiOS|Chrome|Version)\/[\d.]+/.exec(agent)?.[0]
            const kind = /iPhone|iPad|Android|Windows|Macintosh|Linux/.exec(agent)?.[0] ?? '?'
            const home = matchMedia('(display-mode: standalone)').matches ? ', Home Screen' : ''
            return `${kind}${system ? ` ${system}` : ''}, ${browser ?? '?'}${home}, ${screen.width}x${screen.height}@${devicePixelRatio}, ${graphics()}`
        },
        now: () => performance.now(),
        photoOpened() {
            kept.setItem('photos', number('photos') + 1)
            return number('photos')
        },
        get reloads() { return number('reloads') },
    }
})()

globalThis.overlays = (() => {
    const element = (kind, style) => Object.assign(document.createElement(kind), {style})
    const all = 'position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;'

    return {
        /** Keeps the shape of the photo, with room around it. A finger that stays on it asks for the original. */
        photo(onHold) {
            const box = element('div', 'overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none')
            box.append(element('canvas', `${all}object-fit:contain;pointer-events:none`))
            box.addEventListener('pointerdown', () => onHold(true))
            for (const end of ['pointerup', 'pointercancel', 'pointerleave']) box.addEventListener(end, () => onHold(false))
            box.addEventListener('contextmenu', (event) => event.preventDefault())
            return box
        },
        canvas: (of) => of.querySelector('canvas'),
        // Browsers only open files or the clipboard for a tap on the page itself, so these two lie over a button that is drawn.
        filePicker(label, onFile) {
            const box = element('div', 'overflow:hidden')
            const input = element('input', `${all}opacity:0;font-size:100px`)
            input.type = 'file'
            input.accept = 'image/*,.dng,.arw,.raf,.cr2,.cr3,.nef,.nrw,.rw2,.orf,.pef,.srw'
            input.ariaLabel = label
            input.addEventListener('change', () => {
                const file = input.files[0]
                input.value = ''
                if (file) onFile(file)
            })
            box.append(input)
            return box
        },
        copyButton(label, text, onCopied) {
            const button = element('button', 'opacity:0;border:0;padding:0')
            button.ariaLabel = label
            button.addEventListener('click', () => navigator.clipboard.writeText(text()).then(() => onCopied(true), () => onCopied(false)))
            return button
        },
        async download(address) {
            const answer = await fetch(address)
            if (!answer.ok) throw new Error(`${address}: ${answer.status}`)
            return new Uint8Array(await answer.arrayBuffer())
        },
    }
})()
