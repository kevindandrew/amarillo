# Corrección de errores – API de Electrodomésticos

## Descripción del proyecto

Proyecto desarrollado con **NestJS, TypeScript, Prisma ORM y PostgreSQL**. El objetivo fue identificar y corregir errores de seguridad, validación, manejo de datos y control de inventario en una API REST.

## Errores encontrados y soluciones

| # | Error encontrado | Solución aplicada |
|---|---|---|
| 1 | El correo electrónico de los usuarios no era único. | Se agregó la restricción `@unique` en el modelo User de Prisma. |
| 2 | El secreto JWT estaba escrito directamente en el código. | Se configuró el uso de variables de entorno para proteger el secreto. |
| 3 | Los tokens JWT se decodificaban sin verificar correctamente su autenticidad. | Se corrigió la validación de los tokens mediante verificación de firma. |
| 4 | El registro permitía asignar el rol ADMIN. | Se estableció que los nuevos usuarios se registren siempre con el rol USER. |
| 5 | El endpoint `/users/me` exponía información privada, incluido el hash de contraseña. | Se limitaron los datos devueltos mediante selección de campos seguros. |
| 6 | Cualquier usuario autenticado podía modificar pedidos. | Se implementaron guards y validación del rol ADMIN. |
| 7 | Se podían confirmar pedidos sin comprobar el stock disponible. | Se agregó una validación de inventario antes de confirmar. |
| 8 | Un pedido podía confirmarse varias veces y descontar stock repetidamente. | Se restringieron las transiciones de estado para evitar confirmaciones duplicadas. |
| 9 | La eliminación de productos ocultaba los errores y podía responder como si hubiera sido exitosa. | Se corrigió el manejo de excepciones y respuestas HTTP. |
| 10 | Existían riesgos de inconsistencias en el inventario por operaciones simultáneas. | Se implementaron transacciones y actualizaciones condicionales de stock. |

## Configuración y correcciones adicionales

- Se adaptó la configuración del proyecto a Prisma 7.
- Se configuró la conexión con PostgreSQL mediante el adaptador correspondiente.
- Se generó y aplicó la migración inicial de la base de datos.
- Se corrigieron importaciones del cliente Prisma y de bcryptjs.
- Se verificó la compilación del proyecto sin errores.

## Pruebas realizadas

Se utilizaron **Postman y Prisma Studio** para comprobar:

- Registro e inicio de sesión.
- Autenticación mediante JWT.
- Protección de rutas según el rol del usuario.
- Restricción de operaciones administrativas.
- Consulta y modificación de pedidos.
- Validación de stock.
- Prevención de descuentos duplicados.
- Manejo correcto de errores HTTP.

## Resultado final

Se corrigieron los problemas identificados en la API, mejorando la seguridad, la integridad de los datos y el control de inventario.

La aplicación compila correctamente y las pruebas funcionales realizadas hasta el momento fueron satisfactorias.