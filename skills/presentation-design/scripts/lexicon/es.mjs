export default [
  ['potenci(?:a|á|ar|amos|e)(?: tu| su| el| la)?', 'Verbo inflado: decir el resultado'], ['revolucion(?:a|ar|ario|aria|amos)', 'Grandilocuente: que lo digan los hechos'],
  ['sin fisuras|sin fricci[oó]n', 'Relleno: decir qué paso desaparece'], ['de vanguardia|de [uú]ltima generaci[oó]n|de clase mundial|de primer nivel', 'Elogio sin prueba'],
  ['soluci[oó]n (?:integral|innovadora|robusta|escalable|de punta a punta)', 'Categoría vacía: decir qué hace'], ['innovador(?:a|es|as)?', 'Mostrar qué es nuevo'],
  ['el futuro de', 'Título vacío'], ['en (?:el|un) mundo (?:actual|cada vez m[aá]s|en constante).{0,20}|hoy en d[ií]a', 'Relleno de apertura: empezar por el hecho'],
  ['llev(?:a|á|ar|e) .{1,30} al siguiente nivel', 'Frase hecha'], ['no (?:es|se trata) (?:solo|s[oó]lo|solamente|de) .{1,45}(?:, |\\. |; |: )(?:es|sino|se trata)', 'Retórica generada'],
  ['desbloque(?:a|á|ar) (?:el|tu|su|todo)', 'Verbo de moda: decir qué puede hacer ahora la persona'], ['marca(?:r|mos)? la diferencia|un antes y un despu[eé]s', 'Frase hecha'],
  ['nuestro (?:viaje|recorrido|camino)', 'Cliché: contar qué pasó'], ['conclusiones clave|puntos clave', 'Decirlos, sin anunciarlos'],
  ['(?:muchas )?gracias[!.]?(?= *$)|[¿]?preguntas[?](?= *$)', 'Cierre que no dice nada: dejar en pantalla lo que hay que recordar'],
  ['exitosamente|con [eé]xito', 'Relleno: si ocurrió, salió bien'], ['sinergias?|hol[ií]stic[oa]|disruptiv[oa]s?', 'Jerga'], ['miles de (?:clientes|empresas|usuarios)', 'Decir cuántos y quiénes'],
  ['bienvenid[oa]s', 'Supone un género, y no dice nada: empezar por la idea'],
];
export const basics = [
  ['dise[nñ]o (?:responsivo|responsive|adaptable)|desde cualquier dispositivo', 'Se da por hecho en cualquier producto'], ['modo oscuro', 'Se da por hecho, salvo que sea la novedad'],
  ['intuitiv[oa]s?|f[aá]cil de usar|amigable|interfaz moderna|dise[nñ]o moderno', 'Lo dicen todos: mostrarlo con una tarea real'],
  ['(?:plataforma|sistema|acceso|inicio de sesi[oó]n) segur[oa]|datos (?:encriptados|cifrados)', 'Se da por hecho: nombrar la certificación o el control si este público lo preguntó'],
  ['en la nube|notificaciones en tiempo real|soporte 24/7', 'Se da por hecho: decirlo solo con lo que cambia'],
  ['pantalla de (?:inicio de sesi[oó]n|login|registro)|perfil(?:es)? de usuario|registro de usuarios', 'Parte de cualquier producto, no algo para presentar'],
];
