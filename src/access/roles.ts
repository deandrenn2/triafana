import type { Access, FieldAccess, PayloadRequest } from 'payload'

// Los clientes (`customers`) y los administradores (`users`) inician sesión en
// colecciones distintas y sus ids se repiten (puede haber un cliente 1 y un
// administrador 1), así que siempre hay que mirar la colección, no solo el id
// ni si hay alguien con sesión.
const isAdminUser = (req: PayloadRequest): boolean => req.user?.collection === 'users'

export const isAdmin = ({ req }: { req: PayloadRequest }): boolean => isAdminUser(req)

export const isAdminField: FieldAccess = ({ req }) => isAdminUser(req)

// Para campos que solo debe escribir el código del servidor (API local).
export const nobodyField: FieldAccess = () => false

// El administrador accede a todo; el cliente, solo a los documentos cuyo campo
// `field` apunta a él; los demás, a nada.
export const isAdminOrOwner =
  (field: string): Access =>
  ({ req }) => {
    if (isAdminUser(req)) {
      return true
    }

    if (req.user?.collection === 'customers') {
      return { [field]: { equals: req.user.id } }
    }

    return false
  }
