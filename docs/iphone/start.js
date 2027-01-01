'use strict'
// Loads the program, or tells why it cannot run here. This has to work in browsers that are too old for the rest.
;(() => {
    const note = document.getElementById('note')
    const english = (navigator.language || '').startsWith('en')
    const say = (vietnamese, inEnglish) => { note.textContent = english ? inEnglish : vietnamese }
    // A module with a type of the kind that Kotlin's programs are made of.
    const isNew = typeof WebAssembly === 'object' && WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 95, 1, 120, 0]))
    if (!isNew) {
        say('Trình duyệt này quá cũ. Trên iPhone cần iOS 18.2 trở lên.', 'This browser is too old. An iPhone needs iOS 18.2 or later.')
        return
    }
    say('Đang tải DarkRoom…', 'Loading DarkRoom…')
    const failed = (reason) => {
        if (document.getElementById('note')) say(`Không chạy được: ${reason}`, `It does not run: ${reason}`)
    }
    addEventListener('error', (event) => failed(event.message))
    addEventListener('unhandledrejection', (event) => failed(event.reason?.message ?? event.reason))
    const script = document.createElement('script')
    script.src = 'darkroom.js'
    script.onerror = () => failed('darkroom.js')
    document.body.append(script)
})()
