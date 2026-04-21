import html2pdf from 'html2pdf.js'

/**
 * Convert an HTML string to a PDF and trigger a browser download.
 *
 * html2canvas cannot capture position:fixed elements reliably — it computes
 * coordinates relative to the document, not the viewport. So the container
 * MUST be position:static in normal document flow.
 *
 * Strategy: Save the user's scroll position, prepend a static container at the
 * very top of <body>, scroll to top so it's in full view, capture, then restore.
 */
export function downloadHtmlAsPdf(html, filename) {
  return new Promise((resolve) => {
    const parser = new DOMParser()
    const doc = parser.parseFromString(html, 'text/html')

    // Extract CSS from <style> tags and scope to #__pdf__
    let css = ''
    doc.querySelectorAll('style').forEach((s) => { css += s.textContent + '\n' })
    css = css.replace(/(^|[},;\s])\*\s*\{/gm, '$1#__pdf__ * {')
    css = css.replace(/(^|[},;\s])body\s*\{/gm, '$1#__pdf__ {')

    // Inject scoped styles
    const styleEl = document.createElement('style')
    styleEl.textContent = css
    document.head.appendChild(styleEl)

    // Build a STATIC container (no fixed/absolute — html2canvas needs this)
    const container = document.createElement('div')
    container.id = '__pdf__'
    container.innerHTML = doc.body.innerHTML
    container.style.cssText = 'width:794px;background:#fff;'

    // Save scroll position, prepend container at the top of body, scroll to it
    const savedScrollY = window.scrollY
    document.body.prepend(container)
    window.scrollTo(0, 0)

    setTimeout(() => {
      html2pdf()
        .set({
          margin: [10, 0, 10, 0],
          filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            logging: false,
            scrollX: 0,
            scrollY: 0,
            windowWidth: 794,
          },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
          pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
        })
        .from(container)
        .save()
        .then(() => cleanup())
        .catch(() => cleanup())
    }, 300)

    function cleanup() {
      try { document.body.removeChild(container) } catch (e) { /* */ }
      try { document.head.removeChild(styleEl) } catch (e) { /* */ }
      window.scrollTo(0, savedScrollY)
      resolve()
    }
  })
}

/**
 * Print an HTML string via the browser print dialog.
 */
export function printHtml(html) {
  const win = window.open('', '_blank', 'width=850,height=900')
  if (!win) return
  win.document.open()
  win.document.write(html)
  win.document.close()
  win.onload = () => { win.focus(); win.print() }
}
