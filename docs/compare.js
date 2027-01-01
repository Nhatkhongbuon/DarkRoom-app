'use strict'
// Moves the line between the photo before and after. Without this script the line stays in the middle.
for (const box of document.querySelectorAll('.compare')) {
    const slider = box.querySelector('input')
    const show = () => box.style.setProperty('--at', `${slider.value}%`)
    const follow = (event) => {
        const { left, width } = box.getBoundingClientRect()
        slider.value = (event.clientX - left) / width * 100
        show()
    }
    box.addEventListener('pointerdown', (event) => {
        if (event.button !== 0) return
        box.setPointerCapture(event.pointerId)
        follow(event)
    })
    box.addEventListener('pointermove', (event) => {
        if (box.hasPointerCapture(event.pointerId)) follow(event)
    })
    // The keys move the slider itself, which is there but not seen. A browser may also remember where it was.
    slider.addEventListener('input', show)
    show()
}
