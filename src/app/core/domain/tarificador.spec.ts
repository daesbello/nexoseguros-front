import { calcularPrimaBase, generarOfertas, tarifaSoat } from './tarificador';
import { ASEGURADORAS } from '../models/oferta.model';

describe('Tarificador (Modelo puro)', () => {
  it('calcula la prima base de hogar con y sin contenidos', () => {
    const sin = calcularPrimaBase('hogar', { tipoInmueble: 'apartamento', valorReconstruccion: 100_000_000, incluirContenidos: 'no' });
    const con = calcularPrimaBase('hogar', { tipoInmueble: 'apartamento', valorReconstruccion: 100_000_000, incluirContenidos: 'si', valorContenidos: 10_000_000 });
    expect(sin).toBe(160_000);
    expect(con).toBe(200_000);
  });

  it('recarga autos antiguos y de uso público', () => {
    const nuevo = calcularPrimaBase('autos', { modelo: 2025, valorComercial: 50_000_000, uso: 'particular' });
    const viejoPublico = calcularPrimaBase('autos', { modelo: 2010, valorComercial: 50_000_000, uso: 'publico' });
    expect(viejoPublico).toBeGreaterThan(nuevo * 1.5);
  });

  it('aplica la tabla de SOAT por tipo y cilindraje', () => {
    expect(tarifaSoat('moto', 99)).toBe(260_000);
    expect(tarifaSoat('moto', 150)).toBe(350_000);
    expect(tarifaSoat('automovil', 1600)).toBe(570_000);
  });

  it('genera una oferta por aseguradora, ordenadas y con la más barata recomendada', () => {
    const ofertas = generarOfertas('autos', { modelo: 2022, valorComercial: 80_000_000, uso: 'particular' }, ASEGURADORAS);
    expect(ofertas).toHaveLength(ASEGURADORAS.length);
    const primas = ofertas.map((o) => o.primaAnual);
    expect(primas).toEqual([...primas].sort((a, b) => a - b));
    expect(ofertas.filter((o) => o.recomendada)).toHaveLength(1);
    expect(ofertas[0].recomendada).toBe(true);
  });

  it('en SOAT todas las aseguradoras cobran la tarifa regulada', () => {
    const ofertas = generarOfertas('soat', { tipoVehiculo: 'moto', cilindraje: 125 }, ASEGURADORAS);
    expect(new Set(ofertas.map((o) => o.primaAnual)).size).toBe(1);
    expect(ofertas.every((o) => o.deducible === 'Sin deducible')).toBe(true);
  });
});
