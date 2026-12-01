import { Component, OnInit, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BandejaViewModel, Filtros } from './bandeja.viewmodel';
import { ESTADOS_SOLICITUD, ETIQUETA_ESTADO, EstadoSolicitud } from '../../core/models/solicitud.model';
import { RAMOS, obtenerRamo, RamoId } from '../../core/models/ramo.model';
import { EstadoBadge } from '../../shared/ui/estado-badge';
import { FechaPipe, MonedaPipe } from '../../shared/formato.pipes';

/** VISTA — Bandeja operativa del asesor (escritorio). Solo enlaza con BandejaViewModel. */
@Component({
  selector: 'nx-bandeja-page',
  imports: [FormsModule, EstadoBadge, FechaPipe, MonedaPipe],
  providers: [BandejaViewModel],
  template: `
    <div class="fila-entre">
      <h1 class="h1">Bandeja del asesor</h1>
      <button type="button" class="btn btn--secundario" (click)="vm.cargar()">↻ Actualizar</button>
    </div>

    <ul class="kpis" aria-label="Solicitudes por estado">
      @for (e of estados; track e) {
        <li>
          <button type="button" class="kpi" [class.is-activo]="vm.filtros().estado === e" [attr.aria-pressed]="vm.filtros().estado === e"
                  (click)="vm.actualizarFiltro('estado', vm.filtros().estado === e ? 'todos' : e)">
            <span class="kpi__num">{{ vm.contadores()[e] }}</span>
            <span class="kpi__txt">{{ etiqueta[e] }}</span>
          </button>
        </li>
      }
    </ul>

    <div class="tarjeta filtros" role="search">
      <div class="campo">
        <label class="campo__etiqueta" for="f-texto">Buscar por código o nombre</label>
        <input class="control" id="f-texto" [ngModel]="vm.filtros().texto" (ngModelChange)="vm.actualizarFiltro('texto', $event)" />
      </div>
      <div class="campo">
        <label class="campo__etiqueta" for="f-ramo">Ramo</label>
        <select class="control" id="f-ramo" [ngModel]="vm.filtros().ramo" (ngModelChange)="filtrarRamo($event)">
          <option value="todos">Todos</option>
          @for (r of ramos; track r.id) { <option [value]="r.id">{{ r.nombre }}</option> }
        </select>
      </div>
      <div class="campo">
        <label class="campo__etiqueta" for="f-estado">Estado</label>
        <select class="control" id="f-estado" [ngModel]="vm.filtros().estado" (ngModelChange)="filtrarEstado($event)">
          <option value="todos">Todos</option>
          @for (e of estados; track e) { <option [value]="e">{{ etiqueta[e] }}</option> }
        </select>
      </div>
    </div>

    <div class="bandeja">
      <section class="tarjeta" aria-labelledby="t-lista">
        <h2 class="h2" id="t-lista">Solicitudes ({{ vm.filtradas().length }})</h2>
        @switch (vm.estadoLista().status) {
          @case ('loading') { <p class="cargando" role="status"><span class="spinner" aria-hidden="true"></span> Cargando bandeja…</p> }
          @case ('error') { <p class="alerta alerta--error" role="alert">⚠ No se pudo cargar la bandeja.</p> }
          @default {
            <div class="tabla-scroll">
              <table class="tabla">
                <thead><tr><th scope="col">Código</th><th scope="col">Ramo</th><th scope="col">Cliente</th><th scope="col">Fecha</th><th scope="col">Estado</th></tr></thead>
                <tbody>
                  @for (s of vm.filtradas(); track s.codigo) {
                    <tr [class.is-seleccionada]="s.codigo === vm.codigoSeleccionado()">
                      <td><button type="button" class="btn-enlace" (click)="vm.seleccionar(s.codigo)">{{ s.codigo }}</button></td>
                      <td>{{ nombreRamo(s.ramo) }}</td>
                      <td>{{ s.contacto.nombre }}</td>
                      <td>{{ s.fecha | fecha }}</td>
                      <td><nx-estado-badge [estado]="s.estado" /></td>
                    </tr>
                  } @empty {
                    <tr><td colspan="5" class="texto-suave">No hay solicitudes con esos filtros.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          }
        }
      </section>

      <section class="tarjeta" aria-labelledby="t-exp" aria-live="polite">
        @if (vm.seleccionada(); as s) {
          <div class="fila-entre">
            <h2 class="h2" id="t-exp">Expediente {{ s.codigo }}</h2>
            <button type="button" class="btn-enlace" (click)="vm.seleccionar(null)" aria-label="Cerrar expediente">✕</button>
          </div>
          <dl class="resumen">
            <div><dt>Cliente</dt><dd>{{ s.contacto.nombre }}</dd></div>
            <div><dt>Contacto</dt><dd>{{ s.contacto.correo }} · {{ s.contacto.telefono }}</dd></div>
            @for (r of s.resumenRiesgo; track r.etiqueta) { <div><dt>{{ r.etiqueta }}</dt><dd>{{ r.valor }}</dd></div> }
            <div><dt>Oferta</dt><dd>{{ s.oferta.aseguradora }} · {{ s.oferta.primaAnual | moneda }}/año</dd></div>
          </dl>
          <h3 class="h3">Historial</h3>
          <ol class="linea-tiempo">
            @for (o of s.observaciones; track $index) {
              <li><span class="texto-suave">{{ o.fecha | fecha }} — {{ o.autor }}</span><br />{{ o.texto }}</li>
            }
          </ol>
          <form class="gestion" (ngSubmit)="guardar()">
            <div class="campo">
              <label class="campo__etiqueta" for="g-estado">Cambiar estado</label>
              <select class="control" id="g-estado" name="estado" [(ngModel)]="nuevoEstado">
                @for (e of estados; track e) { <option [value]="e">{{ etiqueta[e] }}</option> }
              </select>
            </div>
            <div class="campo">
              <label class="campo__etiqueta" for="g-obs">Observación</label>
              <textarea class="control" id="g-obs" name="obs" rows="3" [(ngModel)]="observacion"></textarea>
            </div>
            @if (vm.mensaje(); as m) { <p class="alerta" role="status">{{ m }}</p> }
            <button class="btn btn--primario" type="submit" [disabled]="vm.guardando()">{{ vm.guardando() ? 'Guardando…' : 'Guardar gestión' }}</button>
          </form>
        } @else {
          <h2 class="h2" id="t-exp">Expediente</h2>
          <p class="texto-suave">Selecciona una solicitud de la lista para ver su expediente unificado.</p>
        }
      </section>
    </div>
  `,
})
export class BandejaPage implements OnInit {
  protected readonly vm = inject(BandejaViewModel);
  protected readonly estados = ESTADOS_SOLICITUD;
  protected readonly etiqueta = ETIQUETA_ESTADO;
  protected readonly ramos = RAMOS;
  // Estado local del formulario de gestión.
  protected readonly nuevoEstado = signal<EstadoSolicitud>('radicada');
  protected readonly observacion = signal('');
  private sincronizado: string | null = null;

  constructor() {
    // Cuando cambia el expediente seleccionado, el formulario local toma su estado actual.
    effect(() => {
      const s = this.vm.seleccionada();
      if (s && this.sincronizado !== s.codigo) {
        this.nuevoEstado.set(s.estado);
        this.observacion.set('');
        this.sincronizado = s.codigo;
      }
    });
  }

  ngOnInit(): void {
    void this.vm.cargar();
  }

  protected nombreRamo(id: RamoId): string {
    return obtenerRamo(id).nombre;
  }
  protected filtrarRamo(v: string): void {
    this.vm.actualizarFiltro('ramo', v as Filtros['ramo']);
  }
  protected filtrarEstado(v: string): void {
    this.vm.actualizarFiltro('estado', v as Filtros['estado']);
  }
  protected async guardar(): Promise<void> {
    await this.vm.guardarGestion(this.nuevoEstado(), this.observacion());
    if (this.vm.mensaje() === 'Gestión guardada correctamente.') this.observacion.set('');
  }
}
