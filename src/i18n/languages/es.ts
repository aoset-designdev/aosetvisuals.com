// src/i18n/languages/es.ts

/**
 * Spanish translation source.
 *
 * This file implements the canonical schema defined by en.ts.
 * Its structure should remain synchronized with the English file.
 * Register: usted, calm and objective (see the voice notes in en.ts).
 */

import type { TranslationSchema } from "./en";

export const es: TranslationSchema = {
  meta: {
    homeTitle: "AOSET Visuals | Dirección visual, captura espacial y web",
    homeDescription:
      "Dirección visual, captura espacial y web a medida para activos físicos complejos. Con sede en Miami.",
    studiesTitle: "Estudios | AOSET Visuals",
    studiesDescription:
      "Estudios espaciales y de materiales iniciados por AOSET Visuals, en producción.",
    sectorsTitle: "Sectores | AOSET Visuals",
    sectorsDescription:
      "Cómo un mismo sistema de captura y web sirve a clientes del sector náutico, la aviación, la arquitectura, el inmobiliario comercial y el arte en el sur de Florida.",
    contactTitle: "Reunión privada | AOSET Visuals",
  },

  nav: {
    studies: "Estudios",
    sectors: "Sectores",
    about: "Acerca de",
    briefing: "Reunión privada",
    label: "Navegación principal",
    mobileLabel: "Navegación móvil",
  },

  hero: {
    statement: {
      line1: "Elevando",
      line2: "la capa visible.",
    },
    subtitle:
      "Dirección visual, captura espacial y web a medida para activos físicos complejos.",
    location: "Miami, Florida",
    primaryCta: "Solicitar una reunión privada",
    secondaryCta: "Ver estudios",
  },

  studies: {
    heading: "Estudios",
    intro:
      "Cada estudio aplica el sistema completo, de la captura a la página terminada, a un solo tema.",
    note: "Los estudios que se muestran aquí fueron iniciados y producidos por AOSET Visuals para mostrar cómo funciona el sistema. No son encargos de clientes. Los trabajos por encargo son confidenciales y solo se muestran con el permiso del cliente.",
    label: "Estudio propio",
    status: {
      inProduction: "En producción",
      published: "Publicado",
    },
    viewAll: "Todos los estudios",
    items: {
      helmSalon: {
        title: "Estudio de refit: puente y salón",
        sector: "Náutica",
        summary:
          "Un asiento de timón y un sofá de salón retapizados: piel, costuras, teca y herrajes, con su estado antes y después.",
      },
      stoneMillwork: {
        title: "Estudio de materiales: piedra y carpintería",
        sector: "Arquitectura y oficios",
        summary:
          "Mármol, carpintería lacada y vidrio registrados con sus reflejos intactos, con dos ángulos de luz.",
      },
      cabinHangar: {
        title: "Dossier de cabina y hangar",
        sector: "Aviación y colecciones",
        summary:
          "Un recorrido privado con detalle de la carpintería, compartido por enlace en lugar de un PDF estático.",
      },
    },
  },

  sectors: {
    heading: "Sectores",
    intro:
      "Un mismo método de captura, curaduría y entrega, aplicado a cinco tipos de activos físicos en el sur de Florida.",
    more: "Leer sobre este sector",
    viewAll: "Todos los sectores",
    capturedLabel: "Qué se captura",
    deliveredLabel: "Qué se entrega",
    studyLabel: "Estudio relacionado",
    cta: "Hablar de un encargo",
    items: {
      marine: {
        title: "Náutica, superyates y astilleros",
        summary:
          "Puente, salón y carpintería que armadores y capitanes pueden inspeccionar antes de viajar.",
        context:
          "Astilleros de refit, talleres de tapicería y teca, marinas de almacenaje en seco y constructores a medida en Miami y Fort Lauderdale, que presentan su trabajo a armadores y capitanes que rara vez están presentes.",
        captured: [
          "Interiores de puente, salón y bañera",
          "Piel, costuras, teca y herrajes de cerca",
          "Estados antes y después del refit",
          "Orientación del amarre y la marina",
        ],
        delivered: [
          "Vistas 3D interactivas con notas de materiales",
          "Comparaciones antes y después",
          "Una página bilingüe en el dominio del cliente",
        ],
      },
      aviation: {
        title: "Aviación privada, FBO y hangares",
        summary:
          "Recorridos de cabina y hangar compartidos en privado, en lugar de PDF estáticos.",
        context:
          "Talleres de restauración de cabinas, operadores FBO, nuevos desarrollos de hangares y depósitos climatizados para colecciones, que presentan a compradores y socios a distancia.",
        captured: [
          "Interiores de cabina, carpintería y acabados",
          "Distribución de hangares e instalaciones",
          "Vehículos de colección en depósito",
        ],
        delivered: [
          "Páginas de recorrido privadas y no listadas",
          "Vistas de detalle de carpintería y acabados",
          "Dossiers de instalaciones que sustituyen a los PDF estáticos",
        ],
      },
      architecture: {
        title: "Arquitectura, fabricación y oficios",
        summary:
          "Piedra, carpintería y vidrio registrados tal como se ven con luz real, y registros de muros antes de cerrarlos.",
        context:
          "Importadores de piedra, carpintería arquitectónica, fabricantes de vidrio y metal, y constructores de piscinas y paisajismo, además de obras residenciales que necesitan un registro visual antes de cerrar muros.",
        captured: [
          "Mármol, laca, vidrio y metal con sus reflejos",
          "Carpintería y fabricación instaladas",
          "Estructura e instalaciones antes de cerrar muros",
        ],
        delivered: [
          "Estudios de materiales que se pueden girar en el navegador",
          "Fichas de acabados con medidas cuando se aportan",
          "Registros visuales fechados de cada etapa",
        ],
      },
      commercial: {
        title: "Inmobiliario comercial, industrial y espacios para eventos",
        summary:
          "Alturas libres, flujo de muelles y distribución de espacios en un visor en su propia web.",
        context:
          "Corredores industriales de Doral, Medley y Airport West, instalaciones logísticas y de frío, y espacios boutique de hostelería y eventos que presentan a compradores e inquilinos de fuera del estado.",
        captured: [
          "Interiores de naves e instalaciones",
          "Muelles, patios y circulación",
          "Salones y distribuciones para eventos",
        ],
        delivered: [
          "Vistas de planta y recorrido",
          "Zonas rotuladas, con alturas solo donde se midieron en sitio",
          "Un visor en el dominio del cliente, sin integraciones de terceros",
        ],
      },
      restoration: {
        title: "Restauración, seguros y arte",
        summary:
          "Registros visuales fechados de propiedades antes de la temporada de huracanes y recorridos permanentes de exposiciones.",
        context:
          "Propiedades frente al mar y family offices que quieren un registro visual antes de la temporada de huracanes, y showrooms del Design District, galerías de Wynwood y artistas que quieren que una exposición dure más que su temporada.",
        captured: [
          "Interiores y exteriores de la propiedad, antes de la temporada de huracanes",
          "Exposiciones montadas y obras individuales",
        ],
        delivered: [
          "Registros visuales fechados, con fecha de captura y equipo anotados",
          "Recorridos permanentes de exposiciones",
        ],
      },
    },
  },

  about: {
    heading: "Acerca de",
    intro:
      "AOSET Visuals es una práctica de dirección visual, captura espacial y web a medida con sede en Miami, dirigida por Abel T. Oset. Cada proyecto sigue un mismo método, de la captura a la página que ve el comprador.",
    capabilitiesLabel: "Capacidades",
    capabilities: {
      direction: {
        title: "Marca y dirección visual",
        description:
          "Identidad, dirección de arte y fotografía a la altura del propio activo.",
      },
      capture: {
        title: "Captura espacial y de materiales",
        description:
          "Captura 3D a mano (Gaussian splatting) que conserva los reflejos en laca, piedra y vidrio. Captura aérea y FPV tras la certificación FAA Part 107.",
      },
      delivery: {
        title: "Web y entrega interactiva",
        description:
          "Webs rápidas y visores privados en su propio dominio, sin integraciones de terceros.",
      },
    },
    methodLabel: "Método",
    method: [
      {
        title: "Captura",
        description:
          "Fotografía y captura 3D a mano en el lugar, con luz estable y permiso por escrito.",
      },
      {
        title: "Curaduría",
        description:
          "Limpieza, color fiel al material y textos en inglés y español.",
      },
      {
        title: "Entrega",
        description:
          "Una página rápida o un visor privado en su dominio. Las vistas 3D solo cargan cuando se piden.",
      },
    ],
  },

  closing: {
    title: "Cada proyecto empieza con una reunión privada.",
    description:
      "Las reuniones se realizan en persona en Miami o por videollamada, en inglés o español.",
    cta: "Solicitar una reunión privada",
  },

  contact: {
    heading: "Solicitar una reunión privada",
    intro:
      "Describa el activo y lo que necesita. Las reuniones se realizan en persona en Miami o por videollamada, en inglés o español.",
    form: {
      firstName: "Nombre",
      lastName: "Apellido",
      email: "Email",
      phone: "Teléfono (opcional)",
      sector: "Sector (opcional)",
      sectorPlaceholder: "Seleccione un sector",
      sectorOther: "Otro",
      subject: "Asunto",
      message: "Mensaje",
      submit: "Enviar solicitud",
      sending: "Enviando…",
      success: "Gracias. Su solicitud se ha enviado.",
      error: "No se pudo enviar la solicitud. Inténtelo de nuevo.",
      invalidEmail: "Introduzca un email válido.",
      invalidEmailSubmit: "Introduzca un email válido antes de enviar.",
      ariaLabel: "Solicitar una reunión privada con AOSET Visuals",
    },
  },

  connect: {
    slogan: "Elevando la capa visible",
    descriptor: {
      line1: "Dirección visual, captura espacial",
      line2: "y web a medida. Miami.",
    },
    actions: {
      saveContact: "Guardar Contacto",
      whatsapp: "WhatsApp",
      website: "Sitio Web",
      call: "Llamar",
      message: "Mensaje",
    },
    form: {
      heading: "Enviar un Mensaje",
      name: "Nombre",
      email: "Email",
      phone: "Teléfono (opcional)",
      message: "Mensaje",
      send: "Enviar",
      sending: "Enviando...",
      success: "Mensaje enviado correctamente.",
      error: "No fue posible enviar el mensaje. Inténtelo de nuevo.",
    },
    accessibility: {
      languageSelector: "Selector de idioma",
      saveContact: "Guardar contacto de AOSET Visuals",
      whatsapp: "Contactar a AOSET Visuals por WhatsApp",
      website: "Visitar el sitio web de AOSET Visuals",
      call: "Llamar a AOSET Visuals",
      message: "Enviar un mensaje",
      closeMessage: "Cerrar formulario de mensaje",
    },
  },

  footer: {
    rights: "Todos los derechos reservados.",
    location: "Miami, Florida",
    navLabel: "Navegación del pie de página",
    socialLabel: "Redes sociales",
  },

  /**
   * Página 404 (src/pages/404.astro).
   */
  notFound: {
    title: "Página no encontrada",
    description:
      "Esta dirección no corresponde a ninguna página del sitio. Puede que la página se haya movido o que el enlace tenga un error.",
    home: "Ir al inicio",
    work: "Ver estudios",
    contact: "Reunión privada",
  },
};

export default es;
