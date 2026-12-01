# Principios de StoryCreator

- El usuario decide alcance, diseño, dependencias y prioridades. Esta fase corrige, en el orden de la revisión del 18-11-2026, los fallos que pidió arreglar.
- Local first: los datos y el cómputo local funcionan sin servicios externos. Las llamadas a proveedores en la nube dependen de una configuración explícita.
- No hardcode, no stub y no fake: las funciones anunciadas deben realizar el trabajo descrito y comunicar sus errores.
- Las decisiones, pruebas y resultados se registran en `memory.md`.

## Definición de listo

Cada corrección requiere prueba de regresión cuando sea viable, build y lint verdes, revisión de calidad, y verificación del comportamiento real con evidencia. Los límites de la verificación se declaran en `spec/03-PENDIENTES.md`.
