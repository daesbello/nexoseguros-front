/**
 * Estado remoto explícito (idle / loading / success / error).
 * Un tipo unión discriminado obliga a la Vista a contemplar cada caso
 * y evita combinaciones imposibles como "cargando y con error a la vez".
 */
export type RemoteState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string };

export const IDLE = { status: 'idle' } as const;
export const LOADING = { status: 'loading' } as const;

export function exito<T>(data: T): RemoteState<T> {
  return { status: 'success', data };
}

export function fallo(error: string): RemoteState<never> {
  return { status: 'error', error };
}
