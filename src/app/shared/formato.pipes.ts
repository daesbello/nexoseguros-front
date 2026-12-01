import { Pipe, PipeTransform } from '@angular/core';

const MONEDA = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const FECHA = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short' });

@Pipe({ name: 'moneda' })
export class MonedaPipe implements PipeTransform {
  transform(valor: number | string | null | undefined): string {
    const n = Number(valor);
    return valor === null || valor === undefined || valor === '' || Number.isNaN(n) ? '' : MONEDA.format(n);
  }
}

@Pipe({ name: 'fecha' })
export class FechaPipe implements PipeTransform {
  transform(iso: string | null | undefined): string {
    return iso ? FECHA.format(new Date(iso)) : '';
  }
}

export function formatearMoneda(n: number): string {
  return MONEDA.format(n);
}
