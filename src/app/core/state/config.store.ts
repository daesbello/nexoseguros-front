import { Injectable, computed, effect, signal } from '@angular/core';
import { ASEGURADORAS } from '../models/oferta.model';

interface ConfigPlataforma {
  aseguradorasHabilitadas: string[];
  simularFalla: boolean;
  latenciaMs: number;
}

const CLAVE = 'nx.config';
const POR_DEFECTO: ConfigPlataforma = {
  aseguradorasHabilitadas: ASEGURADORAS.map((a) => a.id),
  simularFalla: false,
  latenciaMs: 900,
};

/**
 * ESTADO GLOBAL — Parámetros de la plataforma que edita el Administrador.
 * Una única fuente de verdad (signal) con persistencia en localStorage.
 */
@Injectable({ providedIn: 'root' })
export class ConfigStore {
  private readonly estado = signal<ConfigPlataforma>(this.leer());

  readonly aseguradorasHabilitadas = computed(() => this.estado().aseguradorasHabilitadas);
  readonly simularFalla = computed(() => this.estado().simularFalla);
  readonly latenciaMs = computed(() => this.estado().latenciaMs);
  readonly aseguradorasActivas = computed(() =>
    ASEGURADORAS.filter((a) => this.estado().aseguradorasHabilitadas.includes(a.id)),
  );

  constructor() {
    effect(() => localStorage.setItem(CLAVE, JSON.stringify(this.estado())));
  }

  alternarAseguradora(id: string): void {
    this.estado.update((s) => ({
      ...s,
      aseguradorasHabilitadas: s.aseguradorasHabilitadas.includes(id)
        ? s.aseguradorasHabilitadas.filter((x) => x !== id)
        : [...s.aseguradorasHabilitadas, id],
    }));
  }

  definirSimularFalla(valor: boolean): void {
    this.estado.update((s) => ({ ...s, simularFalla: valor }));
  }

  definirLatencia(ms: number): void {
    this.estado.update((s) => ({ ...s, latenciaMs: ms }));
  }

  restablecer(): void {
    this.estado.set(POR_DEFECTO);
  }

  private leer(): ConfigPlataforma {
    try {
      const raw = localStorage.getItem(CLAVE);
      return raw ? { ...POR_DEFECTO, ...JSON.parse(raw) } : POR_DEFECTO;
    } catch {
      return POR_DEFECTO;
    }
  }
}
