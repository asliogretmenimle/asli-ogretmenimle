/** Akış sırasında gelen yarım JSON'u çözme (saf; testlerde de kullanılır) */

/** Yarım kalmış JSON'u kapatıp çözer: açık dizgiyi, diziyi ve nesneleri tamamlar. Çözülemezse null. */
export function parsePartialJson(src: string): unknown {
  let s = src.trim()
  if (!s) return null
  const stack: string[] = []
  let inStr = false
  let esc = false
  let lastSafe = 0 // son "güvenli" kesme noktası (değer bitimi)
  let safeStack: string[] = [] // o noktadaki açık parantezler
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (inStr) {
      if (esc) esc = false
      else if (c === '\\') esc = true
      else if (c === '"') inStr = false
      continue
    }
    if (c === '"') inStr = true
    else if (c === '{' || c === '[') stack.push(c === '{' ? '}' : ']')
    else if (c === '}' || c === ']') {
      stack.pop()
      lastSafe = i + 1
      safeStack = stack.slice()
    } else if (c === ',') {
      lastSafe = i
      safeStack = stack.slice()
    }
  }
  if (inStr) {
    // Yarım kaçış dizisini at (\ ya da \u12)
    s = s.replace(/\\u[0-9a-fA-F]{0,3}$/, '').replace(/\\$/, '')
    s += '"'
  }
  const close = (t: string, st = stack) => t + st.slice().reverse().join('')
  const attempts = [
    close(s),
    close(s.replace(/,\s*$/, '')),
    // Yarım anahtar: {"te  ya da  , "text":
    close(s.replace(/([{,])\s*"[^"]*"?\s*:?\s*$/, '$1').replace(/,\s*$/, '')),
    close(s.slice(0, lastSafe).replace(/,\s*$/, ''), safeStack),
  ]
  for (const a of attempts) {
    try {
      return JSON.parse(a)
    } catch {
      /* sonraki deneme */
    }
  }
  return null
}
