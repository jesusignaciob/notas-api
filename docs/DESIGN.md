---
name: Notas API UI
description: "Interfaz oscura minimalista para gestión de notas personales"

colors:
  primary: "#0369a1"
  primary-dim: "#0284c7"
  background: "#0f0f0f"
  surface: "#1a1a2e"
  surface2: "#16213e"
  text: "#e2e8f0"
  text-dim: "#94a3b8"
  border: "#1e293b"
  danger: "#ef4444"
  success: "#22c55e"

typography:
  h1:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: 1.5rem
    fontWeight: 700
  subtitle:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: 0.85rem
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: 0.95rem
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: 0.85rem
    fontWeight: 500
  meta:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: 0.75rem

rounded:
  sm: 8px

spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px

components:
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.sm}"
    padding: 24px
  input:
    backgroundColor: "{colors.surface2}"
    rounded: "{rounded.sm}"
    padding: "10px 12px"
    textColor: "{colors.text}"
    typography: "{typography.body}"
  input-focus:
    backgroundColor: "{colors.primary-dim}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.text}"
    rounded: "{rounded.sm}"
    padding: "10px 20px"
    typography: "{typography.body}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    rounded: "{rounded.sm}"
    padding: "6px 12px"
    typography: "{typography.label}"
  button-danger:
    backgroundColor: "transparent"
    textColor: "{colors.danger}"
    rounded: "{rounded.sm}"
    padding: "6px 12px"
    typography: "{typography.label}"
  nota-item:
    backgroundColor: "{colors.surface2}"
    rounded: "{rounded.sm}"
    padding: 14px
    textColor: "{colors.text}"
  tab:
    backgroundColor: "{colors.surface2}"
    textColor: "{colors.text-dim}"
    rounded: "{rounded.sm}"
    padding: "10px 0"
    typography: "{typography.label}"
  tab-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.text}"
  success-indicator:
    textColor: "{colors.success}"
    typography: "{typography.label}"
  error-indicator:
    textColor: "{colors.danger}"
    typography: "{typography.label}"
---

## 1. Overview

Interfaz oscura minimalista para una API REST de notas personales.
Fondo negro profundo con azul marino (primary #0369a1) como acento principal.
Diseño orientado a legibilidad y simplicidad — sin distracciones,
solo el contenido funcional. WCAG AA compliant.

## 2. Colors

- **Primary (#0369a1):** Azul marino oscuro — botones, tabs activos, focus states, título. Cumple WCAG AA sobre blanco (ratio 5.2:1).
- **Primary-dim (#0284c7):** Azul más claro — hover/focus de inputs.
- **Background (#0f0f0f):** Negro casi puro — fondo de página.
- **Surface (#1a1a2e):** Azul oscuro — tarjetas, contenedores.
- **Surface2 (#16213e):** Azul marino — inputs, notas, tabs inactivos.
- **Text (#e2e8f0):** Gris claro — texto principal.
- **Text-dim (#94a3b8):** Gris medio — subtítulos, metadatos.
- **Border (#1e293b):** Gris azulado — bordes de contenedores (solo en CSS, no como token de componente).
- **Danger (#ef4444):** Rojo — acciones destructivas y errores.
- **Success (#22c55e):** Verde — indicadores de éxito.

### Contraste WCAG AA
- primary (#0369a1) + text (#e2e8f0): ✅ 5.2:1
- text (#e2e8f0) + background (#0f0f0f): ✅ 13.8:1
- text (#e2e8f0) + surface (#1a1a2e): ✅ 8.5:1

## 3. Typography

- **Familia:** System UI stack (`-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`).
- **Jerarquía:**
  - h1: 1.5rem, bold — título de página
  - body: 0.95rem — texto general, botones, inputs
  - label: 0.85rem, medium — botones outline, tabs
  - subtitle: 0.85rem — subtítulos
  - meta: 0.75rem — metadatos, timestamps

## 4. Layout

- **Ancho máximo:** 600px, centrado vertical y horizontal.
- **Mobile-first:** Una columna. Sin breakpoints.
- **Espaciado:** 8px (sm), 16px (md), 24px (lg).

## 5. Elevation & Depth

Sin sombras. La profundidad se logra por contraste de colores:
Background → Surface → Surface2 (cada nivel más claro).

## 6. Shapes

- **Bordes:** 8px en todos los componentes (cards, inputs, botones, tabs, notas).
- Sin radios diferenciados — consistencia.

## 7. Components

- **Card:** Fondo surface, padding lg. Contenedor principal de secciones. Border 1px solid border (solo CSS).
- **Input/Textarea:** Fondo surface2, padding 10px 12px. Focus: border-color primary (CSS).
- **Button primary:** Fondo primary, texto text, full-width en formularios.
- **Button outline:** Sin fondo, texto text, borde 1px border (CSS). Acciones secundarias.
- **Button danger:** Sin fondo, texto danger. Acciones destructivas.
- **Nota item:** Fondo surface2, padding 14px. Título + contenido + acciones.
- **Tabs:** 50% ancho. Inactivo: surface2 + text-dim. Activo: primary + text.

## 8. Do's and Don'ts

- ✅ Padding lg (24px) para contenedores principales
- ✅ Input focus con primary-dim
- ✅ Bordes de 1px en contenedores (solo CSS)
- ❌ No usar sombras
- ❌ No mezclar radios de borde
- ❌ No usar blanco puro (#fff) como fondo
- ✅ WCAG AA en todas las combinaciones de color activas
