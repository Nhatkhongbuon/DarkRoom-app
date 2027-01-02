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
// The list of film looks. Without this script it opens and works as well, but stays open and its box does not tell the name.
for (const list of document.querySelectorAll('.looks')) {
    const box = list.querySelector('summary'), choices = list.querySelector('div')
    const show = () => { list.querySelector('.now').textContent = list.querySelector(':checked').parentElement.textContent }
    const close = () => {
        list.open = false
        box.focus({ preventScroll: true })
    }
    list.addEventListener('change', show)
    list.addEventListener('toggle', () => { if (list.open) choices.scrollIntoView({ block: 'nearest' }) })
    // The arrow keys click the choice itself and go through the list, so only a click on its words closes it.
    choices.addEventListener('click', (event) => { if (event.target.closest('label') && !event.target.matches('input')) list.open = false })
    list.addEventListener('keydown', (event) => {
        if (!list.open || event.key !== 'Escape' && !(event.target.matches('input') && ['Enter', ' '].includes(event.key))) return
        event.preventDefault()
        close()
    })
    document.addEventListener('pointerdown', (event) => { if (!list.contains(event.target)) list.open = false })
    // A browser may remember what was chosen.
    addEventListener('pageshow', show)
    show()
}
