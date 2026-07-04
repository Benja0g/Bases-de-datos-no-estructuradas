window.onload = function () {
    cargarPaises();
};

function validarFormulario() {
    const nombre = document.getElementById('inputNombre')
    const rut = document.getElementById('inputRut')
    const correo = document.getElementById('inputEmail')
    const Telefono = document.getElementById('Telefono')
    const fechaNac = document.getElementById('inputNacimiento')
    const nacionalidad = document.getElementById('selectNacionalidad')
    const contrasena = document.getElementById('inputContrasena')
    const repContrasena = document.getElementById('inputRepetirContrasena')
    const comuna = document.getElementById('inputComuna')
    const calle = document.getElementById('inputCalle')
    const foto = document.getElementById('inputFoto')

    let formularioValido = true

    if (!validarInput(nombre)) { formularioValido = false }
    if (!validarRut(rut)) { formularioValido = false }
    if (!validarEmail(correo)) { formularioValido = false }
    if (!validarInput(celular)) { formularioValido = false }
    if (!validarInput(fechaNac)) { formularioValido = false }
    if (!validarInput(nacionalidad)) { formularioValido = false }
    if (!validarContrasena(contrasena)) { formularioValido = false }
    if (!validarConfirmarContrasena(repContrasena, contrasena)) { formularioValido = false }
    if (!validarInput(comuna)) { formularioValido = false }
    if (!validarInput(calle)) { formularioValido = false }
    if (!validarInput(foto)) { formularioValido = false }

    if (formularioValido == true) {
        alert('Datos ingresados correctamente, enviando datos...')

        const formulario = document.getElementById('formularioRegistro');
        const inputsForm = new FormData(formulario);

        const direccion = {
            comuna: inputsForm.get('comuna'),
            calle: inputsForm.get('calle'),
            numero: inputsForm.get('numero'),
            departamento: inputsForm.get('departamento')
        };
        inputsForm.set('direccion', JSON.stringify(direccion));

        const datosUsuario = Object.fromEntries(inputsForm.entries());

        const enviarDatos = async () => {
            try {
                const respuesta = await fetch('http://localhost:3000/guardarUsuario', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(datosUsuario)
                })
                if (respuesta.ok) {
                    window.location.href = './datos.html';
                } else {
                    console.log(respuesta.json());
                }
            } catch (error) {
                console.log('Error al guardar los datos:', error)
            }
        }
        enviarDatos();
    }
}

function validarInput(elemento) {
    if (elemento.value === '') {
        elemento.classList.add('alerta', 'is-invalid')
        return false;
    } else {
        elemento.classList.remove('alerta', 'is-invalid')
        elemento.classList.add('correcto', 'is-valid')
        return true;
    }
}

function validarEmail(elemento) {
    const regexEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,5}$/
    if (validarInput(elemento)) {
        if (regexEmail.test(elemento.value)) {
            elemento.classList.remove('alerta', 'is-invalid')
            elemento.classList.add('correcto', 'is-valid')
            return true;
        } else {
            elemento.classList.add('alerta', 'is-invalid')
            return false;
        }
    }
}

function validarContrasena(elemento) {
    if (validarInput(elemento)) {
        const regexContrasena = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[$@$!%*?&])([A-Za-z\d$@$!%*?&]|[^ ]){8,15}$/;
        if (regexContrasena.test(elemento.value)) {
            elemento.classList.remove('alerta', 'is-invalid')
            elemento.classList.add('correcto', 'is-valid')
            return true;
        } else {
            elemento.classList.add('alerta', 'is-invalid')
            return false;
        }
    }
}

function validarRut(elemento) {
    if (validarInput(elemento)) {
        let rutCompleto = elemento.value
        rutCompleto = rutCompleto.replace(/\./g, '').replace('-', '');
        const cuerpo = rutCompleto.slice(0, -1);
        const dv = rutCompleto.slice(-1).toUpperCase();

        if (/^\d+$/.test(cuerpo)) {
            let suma = 0;
            let multiplo = 2;

            for (let i = cuerpo.length - 1; i >= 0; i--) {
                suma += parseInt(cuerpo.charAt(i)) * multiplo;
                multiplo = multiplo < 7 ? multiplo + 1 : 2;
            }

            const dvEsperado = 11 - (suma % 11);

            if (dvEsperado === 11) {
                return dv === '0';
            } else if (dvEsperado === 10) {
                return dv === 'K';
            }

            if (dv === dvEsperado.toString()) {
                elemento.classList.remove('alerta', 'is-invalid')
                elemento.classList.add('correcto', 'is-valid')
                return true;
            } else {
                elemento.classList.add('alerta', 'is-invalid')
                return false;
            }
        } else {
            elemento.classList.add('alerta', 'is-invalid')
            return false;
        }
    }
}

function validarConfirmarContrasena(elemento1, elemento2) {
    if (validarInput(elemento1)) {
        if (elemento1.value === elemento2.value) {
            elemento1.classList.remove('alerta', 'is-invalid')
            elemento1.classList.add('correcto', 'is-valid')
            return true;
        } else {
            elemento1.classList.add('alerta', 'is-invalid')
            return false;
        }

    }
};

async function cargarPaises() {
    try {
        const respuesta = await fetch('http://localhost:3000/obtenerPaises');
        if (respuesta.ok) {
            const datos = await respuesta.json();
            const paisesArray = datos.paises || datos;

            const select = document.getElementById('selectNacionalidad');

            paisesArray.forEach(pais => {
                const option = document.createElement('option');
                option.value = pais.iso2;
                option.textContent = pais.nombre;
                select.appendChild(option);
            });
        }
    } catch (error) { console.log('Error al cargar la data de paises:', error) }
}

/**
 * Envía el formulario de registro de usuarios
 */
async function enviarFormulario() {
    const nombre = document.getElementById('inputNombre').value.trim();
    const rut = document.getElementById('inputRut').value.trim();
    const correo = document.getElementById('inputCorreo').value.trim().toLowerCase();
    const telefono = document.getElementById('inputTelefono').value.trim();
    const fechaNacimiento = document.getElementById('inputNacimiento').value;
    const nacionalidad = document.getElementById('selectNacionalidad').value;
    const genero = document.getElementById('selectGenero').value;
    const contrasena = document.getElementById('inputContrasena').value;
    const confirmarContrasena = document.getElementById('inputConfirmContrasena').value;
    const comuna = document.getElementById('inputComuna').value.trim();
    const calle = document.getElementById('inputCalle').value.trim();
    const numero = document.getElementById('inputNumero').value.trim();
    const departamento = document.getElementById('inputDepartamento').value.trim();

    // Validaciones básicas
    if (!nombre || nombre.length < 3) {
        mostrarMensaje('El nombre debe tener mínimo 3 caracteres', 'danger');
        return;
    }
    if (!rut || !/^\d{1,2}\.\d{3}\.\d{3}-[\dkK]$/.test(rut)) {
        mostrarMensaje('El RUT debe tener formato XX.XXX.XXX-X o similar', 'danger');
        return;
    }
    if (!correo || !correo.includes('@')) {
        mostrarMensaje('El correo electrónico es inválido', 'danger');
        return;
    }
    if (!fechaNacimiento) {
        mostrarMensaje('La fecha de nacimiento es requerida', 'danger');
        return;
    }
    if (!nacionalidad) {
        mostrarMensaje('La nacionalidad es requerida', 'danger');
        return;
    }
    if (!genero) {
        mostrarMensaje('El género es requerido', 'danger');
        return;
    }
    if (!contrasena || contrasena.length < 6) {
        mostrarMensaje('La contraseña debe tener mínimo 6 caracteres', 'danger');
        return;
    }
    if (contrasena !== confirmarContrasena) {
        mostrarMensaje('Las contraseñas no coinciden', 'danger');
        return;
    }
    if (!comuna || !calle || !numero) {
        mostrarMensaje('Los campos de dirección son requeridos', 'danger');
        return;
    }

    // Construir objeto usuario
    const datosUsuario = {
        nombre,
        rut,
        correo,
        telefono: telefono || undefined,  // Si está vacío, no enviar
        fechaNacimiento,
        nacionalidad,
        genero,
        contrasena,
        direccion: {
            comuna,
            calle,
            numero,
            departamento: departamento || ''
        }
    };

    try {
        const respuesta = await fetch('http://localhost:3000/guardarUsuario', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datosUsuario)
        });

        const resultado = await respuesta.json();

        if (respuesta.ok) {
            mostrarMensaje('✓ Usuario registrado exitosamente', 'success');
            // Limpiar formulario
            document.getElementById('formularioRegistro').reset();
            // Redirigir a datos después de 2 segundos
            setTimeout(() => {
                window.location.href = './datos.html';
            }, 2000);
        } else {
            mostrarMensaje('Error: ' + (resultado.mensaje || 'No se pudo registrar el usuario'), 'danger');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('Error de conexión con el servidor', 'danger');
    }
}

/**
 * Muestra un mensaje de confirmación o error
 */
function mostrarMensaje(mensaje, tipo) {
    const divMensaje = document.getElementById('mensajeFormulario');
    const textoMensaje = document.getElementById('textoMensaje');

    divMensaje.className = `alert alert-${tipo} alert-dismissible fade show`;
    textoMensaje.textContent = mensaje;
    divMensaje.style.display = 'block';

    // Auto-hide después de 5 segundos si es success
    if (tipo === 'success') {
        setTimeout(() => {
            divMensaje.style.display = 'none';
        }, 5000);
    }
}