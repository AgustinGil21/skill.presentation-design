export default [
  ['potencializ(?:a|ar|e)|alavanc(?:a|ar|agem)', 'Verbo inflado: dizer o resultado'], ['revolucion(?:a|ar|[aá]ri[oa])', 'Grandiloquente'], ['de ponta|de última gera[cç][aã]o|de classe mundial', 'Elogio sem prova'],
  ['solu[cç][aã]o (?:completa|inovadora|robusta|integrada)', 'Categoria vazia: dizer o que faz'], ['inovador(?:a|es|as)?', 'Mostrar o que é novo'], ['o futuro d[aeo]', 'Título vazio'],
  ['no mundo (?:atual|de hoje)|nos dias de hoje', 'Enchimento'], ['lev(?:a|e|ar) .{1,30} (?:para o|ao) pr[oó]ximo n[ií]vel', 'Frase feita'], ['n[aã]o [eé] (?:só|apenas) .{1,45}, [eé]', 'Retórica gerada'],
  ['(?:muito )?obrigad[oa][!.]?(?= *$)|(?:perguntas|d[uú]vidas)[?](?= *$)', 'Fechamento que não diz nada'], ['com sucesso', 'Enchimento'], ['sinergias?|hol[ií]stic[oa]|disruptiv[oa]s?', 'Jargão'],
];
export const basics = [
  ['intuitiv[oa]s?|f[aá]cil de usar|interface moderna', 'Todos dizem: mostrar com uma tarefa real'], ['modo escuro|design responsivo|em qualquer dispositivo', 'Esperado em qualquer produto'], ['na nuvem|suporte 24/7|plataforma segura', 'Esperado: dizer só com o que muda'],
];
