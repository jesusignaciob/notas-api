@regresion
Funcionalidad: Autenticación de usuarios
  Como usuario del sistema
  Quiero poder registrarme y autenticarme
  Para acceder a la API de notas

  Background:
    Given el sistema de autenticación está listo

  # ===========================================================================
  # Registro
  # ===========================================================================

  @humo
  Escenario: Registro exitoso
    Cuando se registra un nuevo usuario con email "test@correo.com", password "M1Pass!segura" y nombre "Test User"
    Entonces la cuenta es creada exitosamente
    Y el usuario puede iniciar sesión con esas credenciales

  Escenario: Registro con email duplicado
    Dado existe un usuario registrado con email "dup@correo.com"
    Cuando se registra un nuevo usuario con email "dup@correo.com", password "M1Pass!segura" y nombre "Otro"
    Entonces recibe un error indicando que el email ya está en uso

  Escenario: Registro con password débil
    Cuando se registra un nuevo usuario con email "test@correo.com", password "123" y nombre "Test"
    Entonces recibe un error de validación indicando que el password es muy débil

  Escenario: Registro con email inválido
    Cuando se registra un nuevo usuario con email "esto-no-es-un-email", password "M1Pass!segura" y nombre "Test"
    Entonces recibe un error de validación indicando que el email no es válido

  # ===========================================================================
  # Login
  # ===========================================================================

  @humo
  Escenario: Login exitoso
    Dado existe un usuario registrado con email "user@correo.com" y password "M1Pass!segura"
    Cuando solicita un token de acceso con email "user@correo.com" y password "M1Pass!segura"
    Entonces recibe un token de acceso válido
    Y recibe un refresh token

  Escenario: Login con password incorrecto
    Dado existe un usuario registrado con email "user@correo.com" y password "M1Pass!segura"
    Cuando solicita un token de acceso con email "user@correo.com" y password "WrongPass1"
    Entonces recibe un error de autenticación
    Y no recibe ningún token

  Escenario: Login de usuario inexistente
    Cuando solicita un token de acceso con email "no-existe@correo.com" y password "M1Pass!segura"
    Entonces recibe un error de autenticación
    Y no recibe ningún token

  # ===========================================================================
  # Refresh Token
  # ===========================================================================

  Escenario: Refrescar token exitosamente
    Dado existe un usuario registrado con email "user@correo.com" y password "M1Pass!segura"
    Y el usuario tiene un refresh token válido
    Cuando solicita renovar su token usando el refresh token
    Entonces recibe un nuevo token de acceso válido
    Y recibe un nuevo refresh token

  Escenario: Refrescar con token inválido
    Dado existe un usuario registrado con email "user@correo.com" y password "M1Pass!segura"
    Cuando solicita renovar su token usando el refresh token "token-invalido"
    Entonces recibe un error de autenticación

  # ===========================================================================
  # Acceso a recursos protegidos
  # ===========================================================================

  @humo
  Escenario: Acceder a recurso protegido con token válido
    Dado existe un usuario registrado con email "user@correo.com" y password "M1Pass!segura"
    Y el usuario tiene un token de acceso válido
    Cuando solicita acceder a un recurso protegido con ese token
    Entonces el acceso es concedido

  Escenario: Acceder a recurso protegido sin token
    Cuando solicita acceder a un recurso protegido sin token
    Entonces recibe un error de autenticación

  Escenario: Acceder a recurso protegido con token expirado
    Dado existe un usuario registrado con email "user@correo.com" y password "M1Pass!segura"
    Y el usuario tiene un token de acceso expirado
    Cuando solicita acceder a un recurso protegido con ese token
    Entonces recibe un error de autenticación
