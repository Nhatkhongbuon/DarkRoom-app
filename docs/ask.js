'use strict'
// Sends a question to the author. Where to is in the form, and so is what to tell in the language of the page.
for (const form of document.querySelectorAll('.ask form')) {
    const button = form.querySelector('button'), told = form.querySelector('[role=status]')
    const tell = (how) => {
        told.textContent = form.dataset[how]
        told.className = how === 'sent' ? 'good' : 'bad'
    }
    form.addEventListener('submit', async (event) => {
        event.preventDefault()
        const { email, text } = form.elements
        button.disabled = true
        told.textContent = ''
        // As plain text, which a browser sends to another server without asking it first.
        const answer = await fetch(form.action, {
            method: 'POST', body: JSON.stringify({ email: email.value, text: text.value, language: document.documentElement.lang }),
            credentials: 'omit', signal: AbortSignal.timeout(20000),
        }).catch(() => null)
        button.disabled = false
        // What was written stays there unless it has arrived.
        if (answer?.ok) text.value = ''
        tell(answer?.ok ? 'sent' : { 400: 'wrong', 429: 'often' }[answer?.status] ?? 'failed')
    })
}
