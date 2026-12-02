Contexto y Directrices del Proyecto (AI System Rules)

Este documento define el stack tecnológico, las limitaciones estrictas y la dirección de diseño para el desarrollo de esta plataforma web. Como asistente de IA, debes seguir estas reglas al pie de la letra al generar, modificar o refactorizar código.

1. Stack Tecnológico Obligatorio

Framework Principal: Next.js (App Router /app, React Server Components por defecto).

Lenguaje: TypeScript estricto (strict: true). Prohibido el uso de any; utiliza unknown, interfaces o tipos explícitos.

Componentes UI: shadcn/ui (basado en Radix UI).

Estilos: Tailwind CSS (utilizando variables CSS semánticas de shadcn como bg-background, text-foreground, border-border, bg-muted, etc.).

Iconografía: lucide-react (trazos limpios, consistentes, tamaño estándar w-4 h-4 o w-5 h-5).

Gestión de Formularios y Validación: react-hook-form + zod.

Animaciones y Transiciones: framer-motion (solo para micro-interacciones sutiles y transiciones de estado fluidas).

2. Dirección de Diseño (Estética Modern SaaS)

La interfaz debe fusionar la limpieza de Google (Material You / Workspace), la claridad funcional de Microsoft (Fluent Design) y la densidad organizativa de ClickUp:

Principios Visuales

Superficies y Elevación: Uso sutil de bordes (1px solid con border-border) en lugar de sombras pesadas. Fondos en capas: lienzo base (bg-background), paneles laterales (bg-muted/30 o bg-zinc-50/50 en modo claro / bg-zinc-950 en modo oscuro) y tarjetas elevadas (bg-card).

Tipografía: Sans-serif geométrica y legible (Inter o Geist Sans). Jerarquía clara: títulos con tracking-tight, etiquetas secundarias con text-muted-foreground y datos numéricos/tabulares con tabular-nums.

Bordes y Radios: Esquinas redondeadas modernas y consistentes (rounded-lg para tarjetas/contenedores, rounded-md para botones e inputs, rounded-full para badges y avatares).

Color y Acentos: Paleta neutra predominante (escala de grises/zinc/slate). El color primario de marca es rojo (`--primary` / `oklch(0.55 0.22 25)` en claro; tono equivalente en oscuro) para CTAs, estados activos, badges de marca y acentos de sidebar (`--sidebar-primary`). Prohibido azul/índigo/violeta como acento de marca. Uso semántico estricto para estados (verde para éxito, ámbar para advertencia; el destructivo puede compartir la familia roja sin confundirse con el primario de marca).

Patrones de Interfaz (Estilo ClickUp / Workspace)

Layout Principal: Sidebar colapsable a la izquierda para navegación global, barra superior (Topbar) limpia con breadcrumbs, búsqueda rápida (Cmd+K) y perfil de usuario.

Densidad de Información: Espaciado equilibrado. Evita interfaces excesivamente vacías; agrupa acciones relacionadas en barras de herramientas compactas (h-8 o h-9).

Micro-interacciones: Estados :hover y :focus-visible bien definidos, feedback inmediato con sonner (toasts minimalistas) y Skeleton loaders en lugar de spinners genéricos.

3. Limitaciones y Reglas Estrictas para la IA

NO Inventar Componentes Base: Antes de crear un botón, modal, dropdown, tabla o input desde cero, utiliza siempre los componentes de @/components/ui/* (shadcn/ui).A

NO Usar CSS Tradicional: Prohibido crear archivos .css o .module.css adicionales (salvo globals.css). Todo el estilizado debe resolverse con clases utilitarias de Tailwind CSS.

Separación Client vs. Server:

Mantén los componentes como Server Components por defecto.

Agrega 'use client' únicamente en los componentes hoja que requieran hooks (useState, useEffect), eventos del navegador (onClick, onChange) o librerías interactivas.

Prohibido Hardcodear Colores: No utilices colores hexadecimales arbitrarios (ej. #3b82f6) ni clases de color fijas (ej. bg-white, text-black) que rompan el soporte nativo para Dark Mode. Usa siempre tokens semánticos (bg-card, text-primary, etc.).

Responsive y Accesibilidad: Todo componente debe adaptarse a dispositivos móviles y escritorio (sm:, md:, lg:) y mantener atributos aria-* y navegación por teclado intactos.

Código Completo y Funcional: Nunca dejes comentarios como // TODO: implementar lógica aquí o // ... resto del código. Entrega siempre el código completo y listo para compilar.

Módulo CP: Consulta de códigos postales de México (origen/destino), resolución de localidad, kilometraje vial y tiempo de viaje estimado para transporte de carga (solo tránsito en ruta a ritmo de unidad de carga; sin patio, maniobras ni pausas), con mapa interactivo de la trayectoria. No usar tiempos de auto particular.

Módulo Cotización: Precio = km de ruta × factor del formato cotizador Joel (`public/FORMATO COTIZADOR JOEL .xlsx`): Rabón $50/km (solo sencillo); Portacontenedor 20'/40' y Plataforma 40' $75/km sencillo o $110/km full.

Módulo Clientes: Alta y consulta de clientes en cards (nombre, contacto, RFC, correo, teléfono, ciudad/estado, notas). Tabla `clients` en Supabase (`003_clients.sql`). Eliminar solo admin.

4. Estructura de Carpetas Esperada

src/
├── app/                  # Rutas, layouts, loading.tsx y error.tsx (Next.js App Router)
├── components/
│   ├── ui/               # Componentes base de shadcn/ui (no modificar sin necesidad)
│   ├── layout/           # Sidebar, Navbar, Breadcrumbs, CommandMenu
│   └── [feature]/        # Componentes específicos de cada módulo de negocio
├── hooks/                # Custom hooks reutilizables
├── lib/                  # Utilidades (cn.ts), clientes de API, validaciones Zod
└── types/                # Definiciones de tipos e interfaces globales de TypeScript
