# Deuda y riesgos conocidos

- La verificación de proveedores externos y generación por GPU requiere un servicio, modelo y credenciales disponibles; no se ejecutó en esta fase.
- El transporte SSE se comprobó con HTTP local, pero no con una clave y un proveedor externo reales.
- La API key se guarda en `localStorage` sin cifrar. Configuración IA lo advierte, pero no hay cifrado ni llavero del sistema; requeriría una decisión de diseño (y quizá `safeStorage` de Electron).
- Consola y Chat con personajes comparten propósito pero mantienen motores y almacenes distintos; se enlazan entre sí. Fusionarlos en un solo panel queda como decisión de producto.
