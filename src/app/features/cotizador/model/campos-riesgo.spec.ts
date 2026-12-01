import { FormControl, FormGroup } from '@angular/forms';
import { capacidadDePago, construirResumen, contenidosProporcionales, placaSegunTipo } from './campos-riesgo';

const grupo = (valores: Record<string, unknown>) =>
  new FormGroup(Object.fromEntries(Object.entries(valores).map(([k, v]) => [k, new FormControl(v)])));

describe('Reglas de negocio del formulario de riesgo', () => {
  it('rechaza un canon mayor al 40 % de los ingresos del inquilino', () => {
    expect(capacidadDePago(grupo({ rol: 'inquilino', canonMensual: 3_000_000, ingresosMensuales: 5_000_000 }))).toEqual({ capacidadPago: true });
    expect(capacidadDePago(grupo({ rol: 'inquilino', canonMensual: 1_500_000, ingresosMensuales: 5_000_000 }))).toBeNull();
    expect(capacidadDePago(grupo({ rol: 'propietario', canonMensual: 3_000_000, ingresosMensuales: null }))).toBeNull();
  });

  it('limita los contenidos al 50 % de la estructura', () => {
    expect(contenidosProporcionales(grupo({ incluirContenidos: 'si', valorReconstruccion: 100_000_000, valorContenidos: 60_000_000 }))).toEqual({ contenidosExcesivos: true });
    expect(contenidosProporcionales(grupo({ incluirContenidos: 'no', valorReconstruccion: 100_000_000, valorContenidos: 60_000_000 }))).toBeNull();
  });

  it('valida la placa según el tipo de vehículo', () => {
    expect(placaSegunTipo(grupo({ tipoVehiculo: 'moto', placa: 'abc12d' }))).toBeNull();
    expect(placaSegunTipo(grupo({ tipoVehiculo: 'moto', placa: 'ABC123' }))).toEqual({ placaTipo: true });
    expect(placaSegunTipo(grupo({ tipoVehiculo: 'automovil', placa: 'ABC123' }))).toBeNull();
  });

  it('construye un resumen legible omitiendo campos ocultos', () => {
    const resumen = construirResumen('hogar', { tipoInmueble: 'casa', ciudad: 'Cali', valorReconstruccion: 200_000_000, incluirContenidos: 'no', valorContenidos: 9 });
    expect(resumen.map((r) => r.etiqueta)).not.toContain('Valor de los contenidos (COP)');
    expect(resumen.find((r) => r.etiqueta === 'Tipo de inmueble')?.valor).toBe('Casa');
  });
});
