# Especificación de requerimientos · InventarioPR

| | |
|---|---|
| **Producto** | InventarioPR: inventario y caja para tiendas de barrio |
| **Versión del documento** | 1.0 |
| **Autor** | Juan Sebastián Ortiz Quintero |
| **Estado** | Línea base. Corresponde al comportamiento implementado y verificado con pruebas automáticas |

## 1. Propósito y alcance

La tienda de barrio lleva el inventario en cuaderno o Excel y cuadra la caja al final del día "a ojo". Eso genera faltantes de mercancía que nadie detecta a tiempo, ventas que no cuadran con el dinero en caja y ninguna trazabilidad cuando se anula una venta.

InventarioPR resuelve tres necesidades:

1. Saber **qué hay en bodega** y qué se está agotando.
2. Registrar **ventas por unidad o por caja** sin vender lo que no existe.
3. **Cuadrar la caja del día** (base + ventas − gastos) y conocer la ganancia real.

**Fuera de alcance (v1):** facturación electrónica DIAN, varias sedes, proveedores y compras, y pagos integrados.

## 2. Actores y permisos

| Actor | Descripción | Puede |
|---|---|---|
| **Administrador** | Dueño o encargado de la tienda | Todo lo del vendedor, además de gestionar productos, usuarios y anulación de ventas |
| **Vendedor** (`usuario`) | Cajero o ayudante | Iniciar sesión, consultar productos, registrar ventas y gastos, y ver el resumen de caja |
| **Sistema** | API Laravel | Validar, calcular totales y mantener la integridad del stock |

## 3. Requerimientos funcionales

| ID | Requerimiento | Actor | Prioridad |
|---|---|---|---|
| RF-01 | Iniciar sesión con usuario y contraseña y recibir un token de acceso | Todos | Alta |
| RF-02 | Cerrar sesión, invalidando el token | Todos | Alta |
| RF-03 | Consultar productos con búsqueda por nombre y filtro por categoría | Todos | Alta |
| RF-04 | Crear, editar y eliminar productos (precio de compra, precio de venta, stock, unidades por caja) | Admin | Alta |
| RF-05 | Registrar una venta con uno o varios productos, cada uno por unidad o por caja | Todos | Alta |
| RF-06 | Anular una venta indicando el motivo, con devolución de stock y registro de auditoría | Admin | Alta |
| RF-07 | Registrar y eliminar gastos del día (concepto y monto) | Todos | Media |
| RF-08 | Definir la base de caja del día | Todos | Media |
| RF-09 | Ver el resumen de caja: ventas, gastos, caja actual y ganancia neta de una fecha | Todos | Alta |
| RF-10 | Ver alertas de productos con stock crítico | Admin | Media |
| RF-11 | Ver indicadores de inventario: total de productos, categorías, stock bajo y valor del inventario | Admin | Media |
| RF-12 | Gestionar usuarios (crear, editar, eliminar, asignar rol) | Admin | Alta |
| RF-13 | Consultar el historial de ventas anuladas | Admin | Media |

## 4. Reglas de negocio

| ID | Regla |
|---|---|
| RN-01 | Una venta **por caja** descuenta `cantidad × unidades_por_caja` unidades del stock, y su total es `precio_venta × cantidad × unidades_por_caja`. |
| RN-02 | No se puede vender más de lo que hay en stock. Si **un** producto de la venta no alcanza, **no se registra ninguno** (todo o nada). |
| RN-03 | La cantidad vendida debe ser un entero ≥ 1 y el tipo solo puede ser `unidad` o `caja`. |
| RN-04 | Anular una venta exige un motivo. Devuelve al stock las mismas unidades que descontó y guarda quién la anuló, cuándo y por qué. |
| RN-05 | Eliminar un producto es un **borrado lógico**: las ventas históricas siguen apuntando a él y conservan su nombre. |
| RN-06 | `caja_actual = base + total_ventas − total_gastos` para la fecha consultada. |
| RN-07 | `ganancia_neta = total_ventas − costo_de_lo_vendido − total_gastos`, donde el costo usa `precio_compra` por unidad real vendida (RN-01). |
| RN-08 | La base de caja no puede ser negativa. Los precios y montos deben ser ≥ 0. |
| RN-09 | Un producto está en **stock crítico** cuando tiene 5 unidades o menos. |
| RN-10 | La cédula y el nombre de usuario son únicos. La contraseña tiene mínimo 8 caracteres y se guarda cifrada. |

## 5. Historias de usuario y criterios de aceptación

### HU-01 · Vender por caja
**Como** vendedor **quiero** vender una caja completa de un producto **para** atender a clientes que compran al por mayor sin calcular unidades a mano.

```gherkin
Escenario: venta de 2 cajas
  Dado un producto con precio de venta $1.000, 12 unidades por caja y 30 unidades en stock
  Cuando registro una venta de 2 cajas de ese producto
  Entonces la venta queda con total $24.000
  Y el stock del producto queda en 6 unidades
```

### HU-02 · No vender lo que no hay
**Como** dueño **quiero** que el sistema rechace ventas sin stock suficiente **para** que el inventario siempre refleje la realidad.

```gherkin
Escenario: un producto del carrito no alcanza
  Dado un producto A con 10 unidades y un producto B con 1 unidad
  Cuando registro en una sola venta 5 unidades de A y 2 de B
  Entonces el sistema responde que el stock de B es insuficiente
  Y no se registra ninguna venta
  Y A conserva sus 10 unidades
```

### HU-03 · Anular una venta con trazabilidad
**Como** administrador **quiero** anular una venta mal registrada indicando el motivo **para** corregir errores sin perder el rastro de lo que pasó.

```gherkin
Escenario: anular una venta por caja
  Dado una venta de 1 caja de 12 unidades
  Cuando el administrador la anula con el motivo "Error del cajero"
  Entonces el stock recupera 12 unidades
  Y la venta desaparece del registro de ventas
  Y queda un registro de auditoría con la venta original, el motivo y el administrador

Escenario: anular sin motivo
  Cuando el administrador intenta anular una venta sin motivo
  Entonces el sistema rechaza la solicitud indicando que el motivo es obligatorio
```

### HU-04 · Cuadrar la caja del día
**Como** dueño **quiero** ver cuánto dinero debe haber en caja y cuánto gané hoy **para** detectar faltantes al cierre.

```gherkin
Escenario: cuadre con ventas y gastos
  Dado una base de caja de $100.000
  Y una venta de 10 unidades a $3.000 cuyo costo es $2.000 por unidad
  Y un gasto de $5.000
  Cuando consulto el resumen de caja de hoy
  Entonces el total de ventas es $30.000 y el de gastos $5.000
  Y la caja actual es $125.000
  Y la ganancia neta es $5.000
```

### HU-05 · Permisos por rol
**Como** dueño **quiero** que solo el administrador cambie precios, productos y usuarios **para** evitar manipulaciones desde la caja.

```gherkin
Escenario: vendedor intenta modificar un producto
  Dado un usuario con rol "usuario"
  Cuando intenta crear, editar o eliminar un producto, o ver la lista de usuarios
  Entonces el sistema responde "No autorizado" (403)

Escenario: acceso sin sesión
  Cuando alguien sin token consulta productos o registra una venta
  Entonces el sistema responde 401
```

## 6. Requerimientos no funcionales

| ID | Categoría | Requerimiento |
|---|---|---|
| RNF-01 | Seguridad | Autenticación por token (Laravel Sanctum). Rutas de administración protegidas por rol. |
| RNF-02 | Seguridad | Solo se asignan campos validados (sin asignación masiva). Los errores 500 no exponen detalles internos al cliente. |
| RNF-03 | Integridad | Las ventas se procesan en una transacción con bloqueo de fila (`lockForUpdate`) para evitar sobreventa con dos cajeros simultáneos. |
| RNF-04 | Usabilidad | Interfaz en español e inglés, modo oscuro y uso desde el celular. |
| RNF-05 | Disponibilidad | Modo demo sin backend, con datos en el navegador, para mostrar el sistema sin servidor. |
| RNF-06 | Calidad | Pruebas automáticas del backend y build del frontend en cada push (GitHub Actions). |

## 7. Trazabilidad requerimiento → prueba

| Requerimiento / regla | Prueba automática (`back/tests/Feature`) |
|---|---|
| RF-01, RF-02 | `AuthTest`: login válido, contraseña incorrecta, logout revoca el token |
| RNF-01, HU-05 | `AuthTest::rutas_protegidas_exigen_token`, `PermisosTest` |
| RF-04, RN-05 | `PermisosTest::admin_crea_producto_con_validacion`, `eliminar_producto_es_borrado_logico` |
| RF-05, RN-01 | `VentasTest::venta_por_unidad…`, `venta_por_caja_multiplica…` |
| RN-02, RNF-03 | `VentasTest::stock_insuficiente_revierte_toda_la_transaccion` |
| RN-03 | `VentasTest::validaciones_de_la_venta` |
| RF-06, RN-04 | `VentasTest::eliminar_venta_devuelve_stock…`, `eliminar_venta_exige_motivo` |
| RF-09, RN-06, RN-07 | `CajaTest::resumen_de_caja_calcula…` |
| RN-08 | `CajaTest::base_de_caja_no_acepta_negativos` |

## 8. Hallazgos y backlog priorizado

Estos hallazgos salieron de levantar los requerimientos contra el código actual:

| # | Hallazgo | Impacto | Propuesta | Prioridad |
|---|---|---|---|---|
| 1 | La base de caja se guarda **por usuario y fecha**, pero el resumen toma la primera caja del día. Con dos cajeros, uno puede ver la base del otro. | Cuadre incorrecto | Definir con el negocio si hay una caja por tienda o una por cajero, y ajustar el modelo | Alta |
| 2 | La apertura y el cierre de caja están implementados pero desactivados (código comentado). | No hay registro formal del cierre ni del dinero retirado | Historia: "Cerrar caja con monto contado y retiro", con diferencia sobrante/faltante | Alta |
| 3 | El umbral de stock crítico está fijo en 5 unidades para todos los productos. | Falsas alarmas en productos de alta rotación y alertas tardías en los demás | Campo `stock_minimo` por producto | Media |
| 4 | El precio de la venta se calcula con el precio actual del producto, pero el costo del día se recalcula con el precio de compra vigente al consultar. | Si cambia el costo, cambia la ganancia de días pasados | Guardar `costo_unitario` en cada venta | Media |
| 5 | Si se elimina (lógicamente) un producto que ya tenía ventas, el resumen de caja deja de encontrarlo y toma su costo como $0. | La ganancia del día queda inflada | Incluir productos borrados al calcular el costo (`withTrashed`) o resolverlo con el punto 4 | Media |
| 6 | Los gastos no tienen categoría ni responsable. | Difícil analizar en qué se va el dinero | Agregar `categoria` y `user_id` | Baja |
