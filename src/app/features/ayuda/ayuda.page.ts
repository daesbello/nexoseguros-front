import { Component } from '@angular/core';

/** VISTA — Preguntas frecuentes (contenido estático). */
@Component({
  selector: 'nx-ayuda-page',
  template: `
    <h1 class="h1">Ayuda</h1>
    <div class="tarjeta faq">
      <details><summary>¿NexoSeguros expide la póliza?</summary>
        <p>No. NexoSeguros es una agencia intermediaria: te ayuda a comparar y radica tu solicitud ante la aseguradora elegida, que es quien emite la póliza.</p></details>
      <details><summary>¿Los precios son definitivos?</summary>
        <p>Son cotizaciones orientativas. El valor final depende de la inspección y del estudio de la aseguradora.</p></details>
      <details><summary>¿Por qué el SOAT cuesta igual en todas las aseguradoras?</summary>
        <p>Porque su tarifa es regulada. Las aseguradoras solo se diferencian en servicios adicionales.</p></details>
      <details><summary>¿Qué pasa con mis datos?</summary>
        <p>Los datos de contacto solo se usan para gestionar tu solicitud y no se guardan en el navegador durante la cotización.</p></details>
    </div>
    <p class="campo__ayuda">Prototipo académico — NexoSeguros S. A. S. y las aseguradoras mostradas son ficticias.</p>
  `,
})
export class AyudaPage {}
