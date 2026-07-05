# Dashboard Ambiental — Ánodos de Grafito

Prototipo de sistema informático para el seguimiento y control de variables críticas en el proceso de producción de ánodos de grafito para baterías de litio.

Desarrollado como proyecto final del ramo **Ingeniería Ambiental**, Universidad Tecnológica Metropolitana (UTEM), 2026.

## Integrantes

- Catalina Araniz Arancibia
- Rodrigo Donoso Cordero
- Christian Mulsow Portela
- Josue Oliveros Berrios

## Descripción

El sistema permite registrar lotes de producción y monitorear indicadores ambientales clave, comparándolos contra umbrales de referencia. Cada lote se clasifica automáticamente en tres niveles: **Adecuado**, **Advertencia** o **Crítico**.

## Variables monitoreadas

| Indicador | Unidad | Umbral de referencia |
|-----------|--------|----------------------|
| Consumo de ácido fluorhídrico | kg/t | ≤ 30 |
| Consumo energético | kWh/t | ≤ 2.800 |
| Efluentes generados | m³/t | ≤ 1.2 |
| Tasa de recuperación de grafito | % | ≥ 40 |
| Pureza final del producto | % | ≥ 99 |

## Funcionalidades

- **Resumen**: tarjetas con indicadores del último lote y gráfico de evolución
- **Registrar lote**: formulario de ingreso de datos de producción
- **Historial**: tabla con todos los lotes registrados y su clasificación
- **Alertas**: listado de variables que superan los umbrales
- **Antes / después**: comparación de indicadores antes y después de aplicar estrategias de circularidad

## Cómo usar

1. Clona o descarga el repositorio
2. Abre `index.html` directamente en el navegador (no requiere servidor)
3. Usa la pestaña **Registrar lote** para ingresar nuevos datos

## Tecnologías

- HTML5, CSS3, JavaScript (vanilla)
- [Chart.js 4.4.1](https://www.chartjs.org/) para los gráficos

## Estructura del proyecto

```
dashboard-grafito/
├── index.html   # estructura de la interfaz
├── style.css    # estilos del dashboard
├── app.js       # lógica e indicadores
└── README.md    # este archivo
```
