# Registro de hechos

Repositorio: github.com/AgustinGil21/skill.email-design, versión `48b5d61`.

| ID | Afirmación | Fuente | Fecha | Estado | Por qué le importa a este público |
| --- | --- | --- | --- | --- | --- |
| F1 | El mismo email de pedido, original y con todos los colores invertidos | Generado con `scripts/simulate.mjs` desde `templates/emails/order-confirmation.html` | 2026-12-29 | verified | Es lo que ven sus clientes y casi nadie revisa |
| F2 | Las apps de correo cambian los colores de tres maneras: algunas los respetan, Outlook.com oscurece una parte y Gmail en iPhone los invierte todos | Encabezado de `scripts/simulate.mjs` y `knowledge/` de la skill (aproximación, no una captura de las apps) | 2026-12-29 | verified | Explica por qué un color de marca aprobado llega distinto |
| F3 | Antes de diseñar pide cinco cosas: marca, público, al menos 3 referencias, preguntas y una ficha | `SKILL.md`, sección 1, y `workflows/brand.md` | 2026-12-29 | verified | Es la diferencia con pedirle un email a una IA sin más |
| F4 | Mira cada email en 6 versiones | `VARIANTS` en `scripts/simulate.mjs` | 2026-12-29 | verified | Los errores aparecen antes del envío y no en la queja de un cliente |
| F5 | Una simulación encuentra errores, pero no prueba que una app esté bien | Encabezado de `scripts/simulate.mjs` | 2026-12-29 | verified | Evita que el equipo saltee la prueba real |
| F6 | Se instala con dos comandos en Claude Code, y también se puede usar en Codex | `README.md`, sección Install | 2026-12-29 | verified | Pueden probarla hoy mismo |
