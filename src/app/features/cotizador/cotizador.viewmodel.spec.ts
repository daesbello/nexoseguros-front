import { TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { CotizadorViewModel } from './cotizador.viewmodel';
import { CotizacionesApi } from '../../core/api/cotizaciones-api.service';
import { SolicitudesApi } from '../../core/api/solicitudes-api.service';
import { Oferta } from '../../core/models/oferta.model';

/**
 * Prueba del ViewModel SIN renderizar la Vista: se reemplazan las APIs del Modelo por dobles.
 * Esta es la ventaja de testabilidad que aporta MVVM.
 */
const oferta: Oferta = {
  id: 'soat-ceiba', aseguradoraId: 'ceiba', aseguradora: 'Aseguradora Ceiba', primaAnual: 350_000, primaMensual: 29_167,
  deducible: 'Sin deducible', coberturas: [], exclusiones: [], recomendada: true,
};

describe('CotizadorViewModel', () => {
  let respuesta: () => Observable<Oferta[]>;

  beforeEach(() => {
    sessionStorage.clear();
    respuesta = () => of([oferta]);
    TestBed.configureTestingModule({
      providers: [
        CotizadorViewModel,
        { provide: CotizacionesApi, useValue: { cotizar: () => respuesta() } },
        { provide: SolicitudesApi, useValue: { radicar: () => of({ codigo: 'NX-2026-99999' }) } },
      ],
    });
  });

  it('recorre el flujo completo: riesgo → ofertas → radicación', async () => {
    const vm = TestBed.inject(CotizadorViewModel);
    vm.iniciar('soat');
    expect(vm.paso()).toBe(2);

    await vm.confirmarRiesgo({ tipoVehiculo: 'moto', placa: 'ABC12D', cilindraje: 125, modelo: 2020 });
    expect(vm.paso()).toBe(3);
    expect(vm.ofertas()).toEqual({ status: 'success', data: [oferta] });
    expect(vm.puedeContinuarAOfertas()).toBe(false);

    vm.seleccionarOferta(oferta);
    vm.continuarARadicacion();
    expect(vm.paso()).toBe(4);

    await vm.radicar({ nombre: 'Ana', correo: 'ana@ejemplo.com', telefono: '3001234567' });
    expect(vm.codigoRadicado()).toBe('NX-2026-99999');
    expect(vm.porcentaje()).toBe(100);
  });

  it('expone el estado de error cuando la API de aseguradoras falla', async () => {
    respuesta = () => throwError(() => new HttpErrorResponse({ status: 503, error: { mensaje: 'Sin respuesta' } }));
    const vm = TestBed.inject(CotizadorViewModel);
    vm.iniciar('autos');
    await vm.confirmarRiesgo({ modelo: 2020, valorComercial: 50_000_000, uso: 'particular' });
    expect(vm.ofertas()).toEqual({ status: 'error', error: 'Sin respuesta' });
  });

  it('no guarda datos personales en sessionStorage', async () => {
    const vm = TestBed.inject(CotizadorViewModel);
    vm.iniciar('soat');
    await vm.confirmarRiesgo({ tipoVehiculo: 'moto', placa: 'ABC12D', cilindraje: 125, modelo: 2020 });
    vm.seleccionarOferta(oferta);
    await vm.radicar({ nombre: 'Ana', correo: 'ana@ejemplo.com', telefono: '3001234567' });
    TestBed.tick();
    const guardado = sessionStorage.getItem('nx.cotizacion') ?? '';
    expect(guardado).not.toContain('ana@ejemplo.com');
    expect(guardado).not.toContain('3001234567');
  });
});
