// Cargar datos al iniciar la página
window.onload = function () {
    obtenerDataSuscripciones();
};

/**
 * Obtiene todas las suscripciones de la API y las muestra en la tabla
 */
async function obtenerDataSuscripciones() {
    const divCargando = document.getElementById('cargando');
    const divSinDatos = document.getElementById('sinDatos');
    const divContenedor = document.getElementById('contenedorTabla');
    
    // Mostrar indicador de carga
    divCargando.style.display = 'block';
    divContenedor.style.display = 'none';
    divSinDatos.style.display = 'none';
    
    try {
        const respuesta = await fetch('http://localhost:3000/obtenerSuscripciones');
        
        if (!respuesta.ok) {
            throw new Error('Error al obtener las suscripciones');
        }
        
        const data = await respuesta.json();
        const suscripciones = data.suscripciones;
        
        // Ocultar indicador de carga
        divCargando.style.display = 'none';
        
        // Verificar si hay datos
        if (!suscripciones || suscripciones.length === 0) {
            divSinDatos.style.display = 'block';
            return;
        }
        
        // Mostrar tabla con datos
        divContenedor.style.display = 'block';
        
        // Llenar tabla con datos
        const tbody = document.getElementById('cuerpoTabla');
        tbody.innerHTML = '';
        
        suscripciones.forEach(suscripcion => {
            const fila = document.createElement('tr');
            
            // Obtener nombre del usuario
            const nombreUsuario = suscripcion.datosUsuario ? suscripcion.datosUsuario.nombre : 'N/A';
            const correoUsuario = suscripcion.datosUsuario ? suscripcion.datosUsuario.correo : 'N/A';
            
            // Formatear fechas
            const fechaInicio = new Date(suscripcion.fechaInicio).toLocaleDateString('es-ES');
            const fechaRenovacion = new Date(suscripcion.fechaRenovacion).toLocaleDateString('es-ES');
            
            // Determinar clase de estado
            let claseEstado = 'badge bg-secondary';
            if (suscripcion.estado === 'Activa') {
                claseEstado = 'badge bg-success';
            } else if (suscripcion.estado === 'Pausada') {
                claseEstado = 'badge bg-warning';
            } else if (suscripcion.estado === 'Cancelada' || suscripcion.estado === 'Vencida') {
                claseEstado = 'badge bg-danger';
            }
            
            // Renovación automática
            const renovacion = suscripcion.renovacionAutomatica ? 'Sí' : 'No';
            
            fila.innerHTML = `
                <td><strong>${nombreUsuario}</strong></td>
                <td>${correoUsuario}</td>
                <td>${suscripcion.servicio}</td>
                <td><span class="badge bg-info">${suscripcion.plan}</span></td>
                <td>$${parseFloat(suscripcion.costoMensual).toFixed(2)}</td>
                <td>${suscripcion.moneda}</td>
                <td>${fechaInicio}</td>
                <td>${fechaRenovacion}</td>
                <td>${suscripcion.metodoPago}</td>
                <td><span class="${claseEstado}">${suscripcion.estado}</span></td>
                <td>${renovacion}</td>
            `;
            
            tbody.appendChild(fila);
        });
        
        // Inicializar o reinicializar DataTable si existe jQuery
        if (typeof $ !== 'undefined' && typeof $.fn.dataTable !== 'undefined') {
            const tabla = $('#tablaSuscripciones');
            if ($.fn.dataTable.isDataTable(tabla)) {
                tabla.DataTable().destroy();
            }
            tabla.DataTable({
                language: {
                    url: 'https://cdn.datatables.net/plug-ins/1.13.7/i18n/es-ES.json'
                },
                paging: true,
                pageLength: 10,
                searching: true,
                ordering: true,
                info: true
            });
        }
        
    } catch (error) {
        console.error('Error al cargar los datos:', error);
        divCargando.style.display = 'none';
        divSinDatos.style.display = 'block';
        divSinDatos.innerHTML = `
            <h5>Error al cargar los datos</h5>
            <p>${error.message}</p>
            <p>Asegúrese de que el servidor esté ejecutándose en http://localhost:3000</p>
        `;
    }
}
