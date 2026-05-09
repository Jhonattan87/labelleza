// ─── Roles y estados ───────────────────────────────────────
export type Rol = "administrador" | "vendedor" | "almacenista";

export type EstadoStock = "normal" | "bajo" | "critico" | "agotado";

export type MetodoPago = "efectivo" | "tarjeta" | "transferencia" | "nequi";

export type EstadoDevolucion = "pendiente" | "aprobada" | "rechazada";

export type EstadoOrden = "pendiente" | "recibida" | "cancelada";

// ─── Usuario ───────────────────────────────────────────────
export interface Usuario {
  uid: string;
  nombre: string;
  email: string;
  rol: Rol;
  activo: boolean;
  creadoEn?: Date;
}

// ─── Proveedor ─────────────────────────────────────────────
export interface Proveedor {
  id: string;
  nombre: string;
  nit?: string;
  contactoNombre?: string;
  contactoTelefono?: string;
  contactoEmail?: string;
  ciudad?: string;
  direccion?: string;
  activo: boolean;
  creadoEn?: Date;
}

// ─── Producto ──────────────────────────────────────────────
export interface Producto {
  id: string;
  sku: string;
  nombre: string;
  descripcion?: string;
  categoria: string;
  proveedorId?: string;
  proveedor?: string;
  precioCompra: number;
  precioVenta: number;
  stockActual: number;
  stockMinimo: number;
  stockMaximo: number;
  unidadMedida: string;
  imagenUrl?: string;
  activo: boolean;
  creadoEn?: Date;
  actualizadoEn?: Date;
  estadoStock?: EstadoStock;
  margen?: number;
}

export type ProductoForm = Omit<Producto, "id" | "estadoStock" | "margen" | "creadoEn" | "actualizadoEn">;

// ─── Venta ─────────────────────────────────────────────────
export interface ItemVenta {
  productoId: string;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
  precioCompra: number;
  descuento: number;
  subtotal: number;
}

export interface Venta {
  id: string;
  numeroVenta: string;
  usuarioId: string;
  vendedor?: string;
  clienteNombre?: string;
  clienteDocumento?: string;
  items: ItemVenta[];
  subtotal: number;
  descuento: number;
  total: number;
  margenTotal: number;
  metodoPago: MetodoPago;
  estado: "completada" | "anulada";
  notas?: string;
  creadoEn?: Date;
}

export type VentaForm = Omit<Venta, "id" | "numeroVenta" | "usuarioId" | "vendedor" | "margenTotal" | "creadoEn">;

// ─── Devolución ────────────────────────────────────────────
export interface ItemDevolucion {
  productoId: string;
  nombreProducto: string;
  cantidad: number;
  motivoProducto?: string;
  reingresoInventario: boolean;
}

export interface Devolucion {
  id: string;
  ventaId: string;
  numeroVenta?: string;
  usuarioId: string;
  motivo: string;
  descripcion?: string;
  items: ItemDevolucion[];
  estado: EstadoDevolucion;
  tipoResolucion?: "reembolso" | "cambio" | "credito";
  montoDevuelto: number;
  creadoEn?: Date;
}

export type DevolucionForm = Omit<Devolucion, "id" | "creadoEn">;

// ─── Orden de compra ───────────────────────────────────────
export interface ItemOrden {
  productoId: string;
  nombreProducto: string;
  cantidadSolicitada: number;
  cantidadRecibida: number;
  precioUnitario: number;
  subtotal: number;
}

export interface OrdenCompra {
  id: string;
  numeroOrden: string;
  proveedorId: string;
  proveedorNombre?: string;
  usuarioId: string;
  items: ItemOrden[];
  estado: EstadoOrden;
  total: number;
  fechaEsperada?: Date;
  notas?: string;
  creadoEn?: Date;
  recibidoEn?: Date;
}

export type OrdenCompraForm = Omit<OrdenCompra, "id" | "numeroOrden" | "creadoEn" | "recibidoEn">;

// ─── Dashboard ─────────────────────────────────────────────
export interface ResumenDashboard {
  ventasHoy: number;
  ingresosHoy: number;
  margenHoy: number;
  alertasCriticas: number;
  totalProductos: number;
}

export interface PuntoGrafica {
  fecha: string;
  ventas: number;
  margen: number;
}

export interface TopProducto {
  nombre: string;
  unidades: number;
  totalVentas: number;
}

// ─── Movimiento de inventario ──────────────────────────────
export interface MovimientoInventario {
  id: string;
  productoId: string;
  nombreProducto: string;
  usuarioId: string;
  tipo: "entrada" | "salida_venta" | "salida_ajuste" | "devolucion" | "entrada_compra";
  cantidad: number;
  stockAnterior: number;
  stockNuevo: number;
  referenciaId?: string;
  referenciaTipo?: string;
  notas?: string;
  creadoEn?: Date;
}