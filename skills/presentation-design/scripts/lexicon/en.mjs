export default [
  ['seamless(?:ly)?', 'Filler: say what works with what'], ['supercharge[sd]?|turbocharge[sd]?', 'Hype verb: say the result'],
  ['unlock(?:s|ing)? (?:the |your |new |growth|value|potential).{0,20}', 'Hype verb: say what the person can now do'],
  ['next[- ]gen(?:eration)?|cutting[- ]edge|state[- ]of[- ]the[- ]art|world[- ]class|best[- ]in[- ]class', 'Praise without proof'],
  ['game[- ]chang(?:er|ing)|revolutioni[sz](?:e|es|ing)|disrupt(?:s|ing|ive)?', 'Grandiose: let the evidence say it'],
  ['empower(?:s|ing)?|elevate(?:s)?|leverag(?:e|es|ing)|streamline(?:s|d)?', 'Hollow verb: use the plain one'],
  ['the future of', 'Empty title'], ["in today'?s .{0,25}(?:world|landscape|market)", 'Filler opening: start with the fact'],
  ["(?:it'?s |this is )?not just .{1,40}(?:, |\\. |; |: )?(?:it'?s|but)", 'Generated rhetoric'],
  ['delve|tapestry|testament to|at its core|look no further', 'Generated phrasing'],
  ['key takeaways?', 'Say them, without announcing them'], ['our journey|the journey ahead', 'Cliché: say what happened'],
  ['(?:thank you|thanks|questions)[!?]?(?= *$)', 'A last slide that says nothing: leave on screen what must be remembered'],
  ['synerg(?:y|ies)|holistic|robust|scalable solutions?|end-to-end solution', 'Jargon: say what it does'],
  ['trusted by thousands', 'Say how many and who'], ['innovative|innovation-driven', 'Show what is new'],
];
export const basics = [
  ['responsive design|works on any device|mobile[- ]friendly', 'Expected of any product'], ['dark mode', 'Expected, unless it is the news'],
  ['intuitive|user[- ]friendly|easy[- ]to[- ]use|modern (?:interface|design|ui)', 'Everybody says it: show it with one real task'],
  ['secure (?:login|platform|and reliable)|data encryption', 'Expected: name the certification or the control if this audience asked'],
  ['cloud[- ]based|real[- ]time (?:notifications|updates)|24/7 support', 'Expected: say it only with what it changes'],
  ['(?:login|sign[- ]?up|registration) (?:screen|page|system)|user profiles?|settings page', 'Part of any product, not a feature to present'],
];
