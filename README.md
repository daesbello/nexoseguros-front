# NexoSeguros — Portal de Cotización (prototipo)

Prototipo funcional de la **Actividad Sumativa – Unidad 3 (Arquitectura Front-End)**.
Evoluciona el diseño base de la Actividad 1 incorporando el patrón **MVVM** con **Angular 22 + Signals**.

> NexoSeguros S. A. S. y las aseguradoras que aparecen son **ficticias**. Las tarifas son orientativas y solo tienen fines académicos.

## Requisitos

- Node.js 22 o superior (probado con Node 26.14 LTS)
- npm

## Cómo ejecutar

```bash
npm install
npm start          # abre http://localhost:4200
npm test -- --watch=false   # 16 pruebas unitarias (Vitest)
npm run build      # compilación de producción en dist/
```

## Qué se puede probar

| Pantalla | Ruta | Qué demuestra |
|---|---|---|
| Inicio | `/` | Paso 1: cuatro ramos (Ley de Hick) |
| Cotizador | `/cotizar/:ramo` | Pasos 2-4: formulario dinámico por ramo, validaciones cruzadas, comparador (loading/success/error), radicación |
| Mis solicitudes | `/mis-solicitudes` | Consulta pública con código + correo (demo: `NX-2026-10458` / `laura@ejemplo.com`) |
| Bandeja del asesor | `/asesor` | Ruta protegida por rol; filtros, contadores y gestión del expediente |
| Administración | `/admin` | Estado global: aseguradoras habilitadas, simular caída de la API (HTTP 503), latencia |

El ingreso (`/ingresar`) es simulado: se elige el rol, sin contraseñas.

## Arquitectura (MVVM)

```
src/app/
├── core/                      MODELO compartido
│   ├── models/                Entidades y tipos (Ramo, Oferta, Solicitud, RemoteState)
│   ├── domain/tarificador.ts  Reglas de negocio puras (sin Angular)
│   ├── api/                   Servicios HTTP (contrato /api/v1) + backend simulado (interceptor)
│   ├── state/                 Stores con signals: Sesion (global), Config (global), Cotizacion (flujo)
│   └── guards/                Guardia de ruta por rol (RBAC)
├── shared/                    VISTAS presentacionales reutilizables (stepper, tarjeta de oferta, badge) y pipes
└── features/                  Un dominio por carpeta, cargado de forma diferida (lazy)
    ├── cotizador/
    │   ├── model/             Definición declarativa de formularios + validadores de negocio
    │   ├── cotizador.viewmodel.ts   VIEWMODEL
    │   ├── cotizador.page.ts        VISTA contenedora (solo binding)
    │   └── views/                   VISTAS de cada paso
    ├── asesor/                bandeja.viewmodel.ts (VIEWMODEL) + bandeja.page.ts (VISTA)
    ├── admin/, solicitudes/, inicio/, ingresar/, ayuda/
```

- **Vista**: plantillas y componentes; solo leen signals y llaman comandos del ViewModel.
- **ViewModel**: `@Injectable()` provisto por la página; expone `signal`/`computed` de solo lectura y métodos (comandos). Se prueba sin renderizar.
- **Modelo**: entidades, reglas puras, stores y servicios HTTP.

Gestión de estado en tres niveles: **local** (`signal()` dentro del componente), **flujo** (`CotizacionStore`, respaldado en `sessionStorage` sin datos personales) y **global/remoto** (`SesionStore`, `ConfigStore` y `RemoteState<T>` en los ViewModels).

El interceptor `apiSimuladaInterceptor` hace de backend: para conectar un BFF real basta con retirarlo de `app.config.ts`.
