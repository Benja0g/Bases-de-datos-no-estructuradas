// Cargar usuarios al iniciar la página
window.onload = function () {
    cargarUsuarios();
};

/**
 * Carga los usuarios desde la API
 */
function cargarUsuarios() {
    const selectUsuario = document.getElementById('selectUsuario');
    
    fetch('http://localhost:3000/obtenerUsuarios')
        .then(async response => {
    const data = await response.json();

    console.log('Respuesta servidor:', data);

    if (!response.ok) {
        throw new Error(
            data.error ||
            data.mensaje ||
            JSON.stringify(data)
        );
    }

    return data;
})
        .then(data => {
            data.usuarios.forEach(usuario => {
                const option = document.createElement('option');
                option.value = usuario._id;
                option.textContent = `${usuario.nombre} (${usuario.rut}) - ${usuario.correo}`;
                selectUsuario.appendChild(option);
            });
        })
        
.catch(error => {
    console.error('ERROR COMPLETO:', error);
    mostrarMensajeSuscripcion('Error: ' + error.message, 'danger');

    boton.disabled = false;
    boton.textContent = textoOriginal;
});

}

/**
 * Valida y envía el formulario de suscripción
 */
function enviarSuscripcion() {
    const formulario = document.getElementById('formularioSuscripcion');
    
    // Obtener campos
    const usuarioId = document.getElementById('selectUsuario');
    const servicio = document.getElementById('inputServicio');
    const plan = document.getElementById('selectPlan');
    const costoMensual = document.getElementById('inputCostoMensual');
    const moneda = document.getElementById('selectMoneda');
    const fechaInicio = document.getElementById('inputFechaInicio');
    const fechaRenovacion = document.getElementById('inputFechaRenovacion');
    const metodoPago = document.getElementById('selectMetodoPago');
    const checkRenovacion = document.getElementById('checkRenovacion');
    
    let esValido = true;
    const errores = [];
    
    // Validar usuario
    if (!usuarioId.value) {
        errores.push('Debe seleccionar un usuario');
        esValido = false;
    }
    
    // Validar servicio
    if (!servicio.value || servicio.value.trim().length < 3) {
        errores.push('El servicio debe tener al menos 3 caracteres');
        esValido = false;
    }
    
    // Validar plan
    if (!plan.value) {
        errores.push('Debe seleccionar un plan');
        esValido = false;
    }
    
    // Validar costo
    if (!costoMensual.value || parseFloat(costoMensual.value) < 0) {
        errores.push('El costo debe ser un valor positivo');
        esValido = false;
    }
    
    // Validar fechas
    if (!fechaInicio.value) {
        errores.push('Debe especificar una fecha de inicio');
        esValido = false;
    }
    
    if (!fechaRenovacion.value) {
        errores.push('Debe especificar una fecha de renovación');
        esValido = false;
    }
    
    if (fechaInicio.value && fechaRenovacion.value) {
        const inicio = new Date(fechaInicio.value);
        const renovacion = new Date(fechaRenovacion.value);
        
        if (renovacion <= inicio) {
            errores.push('La fecha de renovación debe ser posterior a la de inicio');
            esValido = false;
        }
    }
    
    // Validar método de pago
    if (!metodoPago.value) {
        errores.push('Debe seleccionar un método de pago');
        esValido = false;
    }
    
    // Si hay errores, mostrar y no continuar
    if (!esValido) {
        const mensajeDiv = document.getElementById('mensajeSuscripcion');
        const textoMensaje = document.getElementById('textoMensajeSuscripcion');
        textoMensaje.innerHTML = '<strong>Errores encontrados:</strong><ul><li>' + 
                                errores.join('</li><li>') + '</li></ul>';
        mensajeDiv.className = 'alert alert-danger alert-dismissible fade show';
        mensajeDiv.style.display = 'block';
        return;
    }
    
    // Construir datos de la suscripción
    
const datosSuscripcion = {
    usuarioId: usuarioId.value,
    servicio: servicio.value.trim(),
    plan: plan.value,
    costoMensual: parseFloat(costoMensual.value),
    moneda: moneda.value,
    fechaInicio: fechaInicio.value,
    fechaRenovacion: fechaRenovacion.value,
    metodoPago: metodoPago.value,
    estado: document.getElementById('selectEstado').value,
    renovacionAutomatica: checkRenovacion.checked
};

    
    // Enviar datos al servidor
    guardarSuscripcion(datosSuscripcion);
}

/**
 * Envía los datos de la suscripción al servidor
 */
function guardarSuscripcion(datosSuscripcion) {
    // Mostrar indicador de carga
    const boton = document.querySelector('button[onclick="enviarSuscripcion()"]');
    const textoOriginal = boton.textContent;
    boton.disabled = true;
    boton.textContent = 'Registrando...';
    
    console.log("Datos enviados:", datosSuscripcion);
    
    fetch('http://localhost:3000/guardarSuscripcion', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(datosSuscripcion)
    })
    .then(async response => {
    const data = await response.json();

    console.log('Respuesta servidor:', data);

    if (!response.ok) {
        throw new Error(
            data.errores
                ? data.errores.join(', ')
                : data.mensaje
        );
    }

    return data;
})
    .then(data => {
        mostrarMensajeSuscripcion('¡Suscripción registrada correctamente!', 'success');
        // Limpiar formulario
        document.getElementById('formularioSuscripcion').reset();
        // Recargar seleccionador de usuarios
        document.getElementById('selectUsuario').innerHTML = '<option value="">Seleccione un usuario...</option>';
        cargarUsuarios();
        // Redirigir después de 2 segundos
        setTimeout(() => {
            window.location.href = './verSuscripciones.html';
        }, 2000);
    })
    .catch(error => {
        console.error('Error:', error.message);
        mostrarMensajeSuscripcion('Error: ' + error.message, 'danger');
        boton.disabled = false;
        boton.textContent = textoOriginal;
    });
}

/**
 * Muestra mensajes al usuario
 */
function mostrarMensajeSuscripcion(mensaje, tipo) {
    const mensajeDiv = document.getElementById('mensajeSuscripcion');
    const textoMensaje = document.getElementById('textoMensajeSuscripcion');
    
    textoMensaje.textContent = mensaje;
    mensajeDiv.className = `alert alert-${tipo} alert-dismissible fade show`;
    mensajeDiv.style.display = 'block';
    
    // Auto-ocultar después de 5 segundos
    setTimeout(() => {
        if (tipo === 'success') {
            mensajeDiv.style.display = 'none';
        }
    }, 5000);
}
