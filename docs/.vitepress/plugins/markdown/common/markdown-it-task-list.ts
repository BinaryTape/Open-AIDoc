import { isDocusaurusDoc } from '../../../utils/doctype-utils'

/**
 * GitHub task lists in Koin pages, as Docusaurus renders them (P2-85):
 *
 *     - [ ] Update Kotlin to 2.3.20 or later
 *
 * becomes a disabled checkbox before the text, the item gets the class
 * `task-list-item` and its list `contains-task-list`, which the theme shows
 * without bullets. markdown-it has no task lists, so the page showed "[ ]".
 *
 * Only Koin's pages have task lists; Material for MkDocs and Writerside
 * would need their own markup.
 */
const TASK = /^\[([ xX])\][ \t]+/

export default function markdownItTaskList(md: any) {
  md.core.ruler.after('inline', 'task_list', (state: any) => {
    if (!isDocusaurusDoc(state.env)) return
    const tokens = state.tokens
    const lists: any[] = []
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i]
      if (t.type === 'bullet_list_open' || t.type === 'ordered_list_open') lists.push(t)
      else if (t.type === 'bullet_list_close' || t.type === 'ordered_list_close') lists.pop()
      else if (t.type === 'inline' && tokens[i - 1]?.type === 'paragraph_open' && tokens[i - 2]?.type === 'list_item_open') {
        const first = t.children?.[0]
        const m = first?.type === 'text' && TASK.exec(first.content)
        if (!m) continue
        first.content = first.content.slice(m[0].length)
        const box = new state.Token('html_inline', '', 0)
        box.content = `<input type="checkbox" disabled${m[1] === ' ' ? '' : ' checked'}> `
        t.children.unshift(box)
        tokens[i - 2].attrJoin('class', 'task-list-item')
        const list = lists[lists.length - 1]
        if (list && !(list.attrGet('class') || '').split(' ').includes('contains-task-list')) list.attrJoin('class', 'contains-task-list')
      }
    }
  })
}
