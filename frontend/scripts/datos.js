window.onload = function () {
    obtenerDataUsuarios();
};

async function obtenerDataUsuarios() {
    try {
        const respuesta = await fetch('http://localhost:3000/obtenerUsuarios');
        if (respuesta.ok) {
            const usuarios = await respuesta.json();

            console.log(usuarios);
            console.log(usuarios.usuarios);
            console.log(usuarios.usuarios[0]);

            
            new DataTable('#tablaUsuarios', {
    data: usuarios.usuarios,
    columns: [
        { data: 'nombre' },
        { data: 'rut' },
        { data: 'correo' },
        { data: 'telefono' },

        {
            data: 'genero',
            render: function(data){
                return data === 'M' ? 'Masculino' : 'Femenino';
            }
        },

        { data: 'fechaNacimiento' },

        {
            data: 'paisOrigen.nombre',
            defaultContent: ''
        },

        {
            data: 'direccion',
            render: function(data){
                if(!data) return '';

                return `${data.calle} ${data.numero}, ${data.comuna}`;
            }
        },

        { data: 'fechaRegistro' },

        {
            data: 'activo',
            render: function(data){
                return data ? 'Activo' : 'Inactivo';
            }
        }
    ]
});
        }
    } catch (error) {
        console.log('Error al cargar los datos: ', error)
    }
};