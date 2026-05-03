# language: es

@regresion
Característica: Gestión de notas
  Como usuario autenticado
  Quiero gestionar mis notas personales
  Para mantener mis ideas organizadas

  Antecedentes:
    Dado existe un usuario registrado con email "user@correo.com" y password "M1Pass!segura"
    Y el usuario tiene un token de acceso válido
    Y el sistema de notas está listo

  # ===========================================================================
  # Crear notas
  # ===========================================================================

  @humo
  Ejemplo: Crear una nota exitosamente
    Cuando crea una nota con título "Mi primera nota" y contenido "Esto es una prueba"
    Entonces la nota es creada exitosamente
    Y la nota tiene el título "Mi primera nota"
    Y la nota tiene el contenido "Esto es una prueba"
    Y la nota pertenece al usuario autenticado

  Ejemplo: Crear nota sin título
    Cuando crea una nota con título "" y contenido "Sin título"
    Entonces recibe un error de validación

  @wip
  Ejemplo: Crear nota con título muy largo
    Cuando crea una nota con un título de 201 caracteres
    Entonces recibe un error de validación

  # ===========================================================================
  # Listar notas
  # ===========================================================================

  @humo
  Ejemplo: Listar notas del usuario
    Dado existen 3 notas creadas por el usuario
    Cuando solicita la lista de sus notas
    Entonces recibe una lista con 3 notas
    Y cada nota tiene título, contenido y fecha de creación

  Ejemplo: Listar notas vacío
    Dado el usuario no tiene notas creadas
    Cuando solicita la lista de sus notas
    Entonces recibe una lista vacía

  Ejemplo: No ver notas de otros usuarios
    Dado existen 3 notas creadas por el usuario
    Y existe otro usuario registrado con email "otro@correo.com"
    Cuando solicita la lista de notas como "otro@correo.com"
    Entonces recibe una lista vacía

  # ===========================================================================
  # Ver nota individual
  # ===========================================================================

  Ejemplo: Obtener una nota por ID
    Dado existe una nota con título "Nota de prueba" creada por el usuario
    Cuando solicita esa nota por su ID
    Entonces recibe la nota con título "Nota de prueba"

  Ejemplo: Obtener nota de otro usuario
    Dado existe una nota con título "Nota ajena" creada por otro usuario
    Cuando solicita esa nota por su ID
    Entonces recibe un error indicando que la nota no fue encontrada

  Ejemplo: Obtener nota con ID inexistente
    Cuando solicita una nota con ID "id-inexistente"
    Entonces recibe un error indicando que la nota no fue encontrada

  # ===========================================================================
  # Editar notas
  # ===========================================================================

  @humo
  Ejemplo: Editar una nota exitosamente
    Dado existe una nota con título "Original" y contenido "Original content" creada por el usuario
    Cuando edita esa nota cambiando el título a "Editada" y contenido a "Editado content"
    Entonces la nota tiene el título "Editada"
    Y la nota tiene el contenido "Editado content"
    Y la fecha de actualización es posterior a la fecha de creación

  Ejemplo: Editar nota de otro usuario
    Dado existe una nota con título "Nota ajena" creada por otro usuario
    Cuando edita esa nota cambiando el título a "Hacked"
    Entonces recibe un error indicando que la nota no fue encontrada

  # ===========================================================================
  # Eliminar notas
  # ===========================================================================

  @humo
  Ejemplo: Eliminar una nota exitosamente
    Dado existe una nota con título "Nota a eliminar" creada por el usuario
    Cuando elimina esa nota
    Entonces la nota es eliminada exitosamente
    Y al solicitar esa nota recibe un error de no encontrada

  Ejemplo: Eliminar nota de otro usuario
    Dado existe una nota con título "Nota ajena" creada por otro usuario
    Cuando elimina esa nota
    Entonces recibe un error indicando que la nota no fue encontrada
