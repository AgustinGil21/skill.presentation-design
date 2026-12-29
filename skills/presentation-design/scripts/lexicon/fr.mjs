export default [
  ['r[eé]volutionn(?:er|e|aire)', 'Grandiloquent'], ['de pointe|de nouvelle g[eé]n[eé]ration|de classe mondiale', 'Éloge sans preuve'], ['solution (?:innovante|compl[eè]te|robuste|cl[eé] en main)', 'Catégorie vide : dire ce que ça fait'],
  ['innovant(?:e|s|es)?', 'Montrer ce qui est nouveau'], ["l'avenir d[eu]", 'Titre vide'], ["dans (?:le|un) monde (?:actuel|d'aujourd'hui|en constante).{0,20}", 'Remplissage'], ['passe[rz]? au niveau sup[eé]rieur', 'Formule toute faite'],
  ["(?:ce n'est|il ne s'agit) pas (?:seulement|que) .{1,45}, (?:c'est|mais)", 'Rhétorique générée'], ['merci[!.]?(?= *$)|(?:des )?questions ?[?](?= *$)', 'Une fin qui ne dit rien'], ['synergies?|holistique|disrupti(?:f|ve)', 'Jargon'],
];
export const basics = [['intuiti(?:f|ve|fs|ves)|facile [aà] utiliser|interface moderne', 'Tout le monde le dit : le montrer avec une vraie tâche'], ['mode sombre|sur tous les appareils', "Attendu de n'importe quel produit"], ['dans le cloud|support 24/7|plateforme s[eé]curis[eé]e', 'Attendu : le dire seulement avec ce que ça change']];
