/**
 * AOS animates the cards of the home pages (DocCard's data-aos) as they come
 * into view; no documentation page has any, so none loads or starts it (P2-9).
 * aos.css stays in the theme: it hides those cards until AOS runs.
 */

/** The home pages (layout: HomeLayout) are the ones with AOS cards */
export function usesAos(frontmatter: Record<string, any> | undefined): boolean {
  return frontmatter?.layout === 'HomeLayout'
}

export function startAos() {
  import('aos').then((AOS) => {
    AOS.init({
      duration: 800,
      easing: 'ease-out-cubic',
      once: true
    })
  })
}
