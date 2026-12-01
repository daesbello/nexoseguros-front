import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { BandejaViewModel } from './bandeja.viewmodel';
import { SolicitudesApi } from '../../core/api/solicitudes-api.service';
import { Solicitud } from '../../core/models/solicitud.model';

const base = (codigo: string, ramo: Solicitud['ramo'], estado: Solicitud['estado'], nombre: string): Solicitud => ({
  codigo, ramo, estado, fecha: '2026-11-30T10:00:00.000Z', resumenRiesgo: [], observaciones: [],
  contacto: { nombre, correo: 'x@ejemplo.com', telefono: '3000000000' },
  oferta: { id: 'o', aseguradoraId: 'a', aseguradora: 'A', primaAnual: 1, primaMensual: 1, deducible: '', coberturas: [], exclusiones: [], recomendada: false },
});

describe('BandejaViewModel', () => {
  const datos = [
    base('NX-1', 'hogar', 'radicada', 'Laura'),
    base('NX-2', 'autos', 'en_revision', 'Carlos'),
    base('NX-3', 'autos', 'radicada', 'Andrea'),
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        BandejaViewModel,
        {
          provide: SolicitudesApi,
          useValue: {
            listar: () => of(datos),
            actualizar: (codigo: string, c: { estado: Solicitud['estado'] }) => of({ ...datos.find((d) => d.codigo === codigo)!, estado: c.estado }),
          },
        },
      ],
    });
  });

  it('deriva contadores y filtros con computed()', async () => {
    const vm = TestBed.inject(BandejaViewModel);
    await vm.cargar();
    expect(vm.contadores().radicada).toBe(2);
    vm.actualizarFiltro('ramo', 'autos');
    expect(vm.filtradas().map((s) => s.codigo).sort()).toEqual(['NX-2', 'NX-3']);
    vm.actualizarFiltro('texto', 'andrea');
    expect(vm.filtradas().map((s) => s.codigo)).toEqual(['NX-3']);
  });

  it('actualiza el estado de una solicitud y recalcula los contadores', async () => {
    const vm = TestBed.inject(BandejaViewModel);
    await vm.cargar();
    vm.seleccionar('NX-1');
    await vm.guardarGestion('emitida', 'Póliza emitida');
    expect(vm.seleccionada()?.estado).toBe('emitida');
    expect(vm.contadores().radicada).toBe(1);
    expect(vm.contadores().emitida).toBe(1);
  });
});
