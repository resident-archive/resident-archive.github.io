/** Put the rendered parts into the built index.html. Function replacers: names like
 * "Money $$" must not be read as String.replace patterns. */
export function fillTemplate(template: string, parts: { head: string; app: string; data: string }): string {
  return template
    .replace('<!--head-->', () => parts.head)
    .replace('<!--app-->', () => parts.app)
    .replace('<!--data-->', () => parts.data)
}
