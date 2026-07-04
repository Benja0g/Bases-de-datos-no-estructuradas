// Importamos las dependencias necesarias
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

// Importamos los modelos
const Usuario = require('./models/usuarioSchema');
const Pais = require('./models/paisSchema');
const Suscripcion = require('./models/suscripcionSchema');

// Inicializamos la aplicación Express
const aplicacion = express();
const puerto = 3000;

// Configuramos las dependencias de la aplicación
aplicacion.use(cors());
aplicacion.use(express.json());
aplicacion.use(express.static(path.join(__dirname, '../frontend')));

// Conectamos a MongoDB
mongoose.connect('mongodb://localhost:27017/AP-N3-C2')
    .then(() => console.log('✓ Conexión exitosa a MongoDB'))
    .catch((error) => {
        console.error('✗ Error en la conexión:', error.message);
        process.exit(1);
    });

// Iniciamos el servidor
aplicacion.listen(puerto, 'localhost', () => {
    console.log(`✓ Servidor corriendo en http://localhost:${puerto}`);
});

// ============================================
// RUTAS DE USUARIO
// ============================================

/**
 * POST /guardarUsuario
 * Registra un nuevo usuario en la base de datos
 */
aplicacion.post('/guardarUsuario', async (req, res) => {
    try {
        const { nombre, rut, correo, telefono, fechaNacimiento, nacionalidad, genero, direccion, contrasena } = req.body;

        // Validaciones básicas
        if (!nombre || !rut || !correo || !fechaNacimiento || !nacionalidad || !genero || !direccion || !contrasena) {
            return res.status(400).json({ 
                mensaje: 'Faltan campos obligatorios',
                campos_requeridos: ['nombre', 'rut', 'correo', 'fechaNacimiento', 'nacionalidad', 'genero', 'direccion', 'contrasena']
            });
        }

        // Verificar si el usuario ya existe
        const usuarioExistente = await Usuario.findOne({ 
            $or: [{ rut }, { correo }] 
        });

        if (usuarioExistente) {
            return res.status(409).json({ 
                mensaje: 'El RUT o correo ya están registrados en el sistema' 
            });
        }

        // Crear nuevo usuario
        const nuevoUsuario = new Usuario({
            nombre: nombre.trim(),
            rut,
            correo: correo.toLowerCase(),
            telefono,
            fechaNacimiento: new Date(fechaNacimiento),
            nacionalidad: nacionalidad.toUpperCase(),
            genero: genero.toUpperCase(),
            direccion: {
                comuna: direccion.comuna.trim(),
                calle: direccion.calle.trim(),
                numero: direccion.numero.trim(),
                departamento: direccion.departamento?.trim() || ''
            },
            contrasena
        });

        // Guardar el usuario
        await nuevoUsuario.save();

        res.status(201).json({ 
            mensaje: 'Usuario registrado correctamente',
            usuario: nuevoUsuario.toJSON()
        });
    }
    catch (error) {
        console.error('Error al guardar usuario:', error.message);
        
        if (error.name === 'ValidationError') {
            const mensajesError = Object.entries(error.errors).map(([campo, err]) => {
                return `${campo}: ${err.message}`;
            });
            return res.status(400).json({ 
                mensaje: 'Error de validación',
                errores: mensajesError
            });
        }

        console.error('Error completo:', error);
        res.status(500).json({ 
            mensaje: 'No se pudieron guardar los datos del usuario',
            error: error.message,
            tipo: error.name
        });
    }
});

/**
 * GET /obtenerUsuarios
 * Obtiene todos los usuarios con información del país asociado
 */
aplicacion.get('/obtenerUsuarios', async (req, res) => {
    try {
        const usuarios = await Usuario.aggregate([
            {
                $lookup: {
                    from: 'paises',
                    localField: 'nacionalidad',
                    foreignField: 'iso2',
                    as: 'paisOrigen'
                }
            },
            {
                $unwind: {
                    path: '$paisOrigen',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    contrasena: 0
                }
            },
            {
                $sort: { fechaRegistro: -1 }
            }
        ]);

        res.status(200).json({
            total: usuarios.length,
            usuarios: usuarios
        });
    } catch (error) {
        console.error('Error al obtener usuarios:', error.message);
        res.status(500).json({ 
            mensaje: 'No se pudieron obtener los usuarios',
            error: error.message 
        });
    }
});

/**
 * GET /obtenerUsuario/:id
 * Obtiene un usuario específico por ID
 */
aplicacion.get('/obtenerUsuario/:id', async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ mensaje: 'ID de usuario inválido' });
        }

        const usuario = await Usuario.aggregate([
            { $match: { _id: new mongoose.Types.ObjectId(req.params.id) } },
            {
                $lookup: {
                    from: 'paises',
                    localField: 'nacionalidad',
                    foreignField: 'iso2',
                    as: 'paisOrigen'
                }
            },
            {
                $unwind: {
                    path: '$paisOrigen',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    contrasena: 0
                }
            }
        ]);

        if (!usuario || usuario.length === 0) {
            return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        }

        res.status(200).json(usuario[0]);
    } catch (error) {
        console.error('Error al obtener usuario:', error.message);
        res.status(500).json({ 
            mensaje: 'No se pudo obtener el usuario',
            error: error.message 
        });
    }
});

// ============================================
// RUTAS DE PAÍS
// ============================================

/**
 * GET /obtenerPaises
 * Obtiene todos los países disponibles
 */
aplicacion.get('/obtenerPaises', async (req, res) => {
    try {
        const paises = await Pais.find().sort({ nombre: 1 });
        res.status(200).json({
            total: paises.length,
            paises: paises
        });
    } catch (error) {
        console.error('Error al obtener países:', error.message);
        res.status(500).json({ 
            mensaje: 'No se pudieron obtener los países',
            error: error.message 
        });
    }
});

/**
 * GET /obtenerPais/:iso2
 * Obtiene un país específico por su código ISO2
 */
aplicacion.get('/obtenerPais/:iso2', async (req, res) => {
    try {
        const pais = await Pais.findOne({ iso2: req.params.iso2.toUpperCase() });

        if (!pais) {
            return res.status(404).json({ mensaje: 'País no encontrado' });
        }

        res.status(200).json(pais);
    } catch (error) {
        console.error('Error al obtener país:', error.message);
        res.status(500).json({ 
            mensaje: 'No se pudo obtener el país',
            error: error.message 
        });
    }
});

// ============================================
// RUTAS DE SUSCRIPCIÓN
// ============================================

/**
 * POST /guardarSuscripcion
 * Registra una nueva suscripción para un usuario
 */
aplicacion.post('/guardarSuscripcion', async (req, res) => {
    try {
        const { usuarioId, servicio, plan, costoMensual, fechaInicio, fechaRenovacion, estado, metodoPago, moneda, renovacionAutomatica } = req.body;

        // Validaciones básicas
        if (!usuarioId || !servicio || !plan || costoMensual === undefined || !fechaInicio || !fechaRenovacion || !metodoPago) {
            return res.status(400).json({ 
                mensaje: 'Faltan campos obligatorios',
                campos_requeridos: ['usuarioId', 'servicio', 'plan', 'costoMensual', 'fechaInicio', 'fechaRenovacion', 'metodoPago']
            });
        }

        // Verificar que el usuario existe
        if (!mongoose.Types.ObjectId.isValid(usuarioId)) {
            return res.status(400).json({ mensaje: 'ID de usuario inválido' });
        }

        const usuarioExistente = await Usuario.findById(usuarioId);
        if (!usuarioExistente) {
            return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        }

        // Validar fechas
        const inicio = new Date(fechaInicio);
        const renovacion = new Date(fechaRenovacion);
        if (renovacion <= inicio) {
            return res.status(400).json({ mensaje: 'La fecha de renovación debe ser posterior a la de inicio' });
        }

        // Crear nueva suscripción
        const nuevaSuscripcion = new Suscripcion({
        usuario: usuarioId,
        servicio: servicio.trim(),
        plan: plan,
        costoMensual: parseFloat(costoMensual),
        fechaInicio: inicio,
        fechaRenovacion: renovacion,
        estado: estado || 'Activa',
        metodoPago: metodoPago,
        moneda: moneda || 'CLP',
        renovacionAutomatica: renovacionAutomatica !== false
    });

        // Guardar la suscripción
        await nuevaSuscripcion.save();

        res.status(201).json({ 
            mensaje: 'Suscripción registrada correctamente',
            suscripcion: nuevaSuscripcion
        });
    }
    catch (error) {
    console.error('ERROR COMPLETO:', error);

    if (error.name === 'ValidationError') {
        const mensajesError = Object.values(error.errors).map(err => err.message);

        console.log('Errores de validación:', mensajesError);

        return res.status(400).json({
            mensaje: 'Error de validación',
            errores: mensajesError
        });
    }

    return res.status(500).json({
        mensaje: error.message
    });
}

        res.status(500).json({ 
            mensaje: 'No se pudieron guardar los datos de la suscripción',
            error: error.message 
        });
    }
);

/**
 * GET /obtenerSuscripciones
 * Obtiene todas las suscripciones con información del usuario
 */
aplicacion.get('/obtenerSuscripciones', async (req, res) => {
    try {
        const suscripciones = await Suscripcion.aggregate([
            {
                $lookup: {
                    from: 'usuarios',
                    localField: 'usuario',
                    foreignField: '_id',
                    as: 'datosUsuario'
                }
            },
            {
                $unwind: {
                    path: '$datosUsuario',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    'datosUsuario.contrasena': 0
                }
            },
            {
                $sort: { fechaCreacion: -1 }
            }
        ]);

        res.status(200).json({
            total: suscripciones.length,
            suscripciones: suscripciones
        });
    } catch (error) {
        console.error('Error al obtener suscripciones:', error.message);
        res.status(500).json({ 
            mensaje: 'No se pudieron obtener las suscripciones',
            error: error.message 
        });
    }
});

/**
 * GET /obtenerSuscripciones/:usuarioId
 * Obtiene todas las suscripciones de un usuario específico
 */
aplicacion.get('/obtenerSuscripciones/:usuarioId', async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.usuarioId)) {
            return res.status(400).json({ mensaje: 'ID de usuario inválido' });
        }

        const suscripciones = await Suscripcion.aggregate([
            { 
                $match: { usuario: new mongoose.Types.ObjectId(req.params.usuarioId) } 
            },
            {
                $lookup: {
                    from: 'usuarios',
                    localField: 'usuario',
                    foreignField: '_id',
                    as: 'datosUsuario'
                }
            },
            {
                $unwind: {
                    path: '$datosUsuario',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    'datosUsuario.contrasena': 0
                }
            },
            {
                $sort: { fechaCreacion: -1 }
            }
        ]);

        res.status(200).json({
            total: suscripciones.length,
            suscripciones: suscripciones
        });
    } catch (error) {
        console.error('Error al obtener suscripciones:', error.message);
        res.status(500).json({ 
            mensaje: 'No se pudieron obtener las suscripciones',
            error: error.message 
        });
    }
});

/**
 * GET /obtenerSuscripcion/:id
 * Obtiene una suscripción específica por ID
 */
aplicacion.get('/obtenerSuscripcion/:id', async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ mensaje: 'ID de suscripción inválido' });
        }

        const suscripcion = await Suscripcion.aggregate([
            { $match: { _id: new mongoose.Types.ObjectId(req.params.id) } },
            {
                $lookup: {
                    from: 'usuarios',
                    localField: 'usuario',
                    foreignField: '_id',
                    as: 'datosUsuario'
                }
            },
            {
                $unwind: {
                    path: '$datosUsuario',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    'datosUsuario.contrasena': 0
                }
            }
        ]);

        if (!suscripcion || suscripcion.length === 0) {
            return res.status(404).json({ mensaje: 'Suscripción no encontrada' });
        }

        res.status(200).json(suscripcion[0]);
    } catch (error) {
        console.error('Error al obtener suscripción:', error.message);
        res.status(500).json({ 
            mensaje: 'No se pudo obtener la suscripción',
            error: error.message 
        });
    }
});

// ============================================
// RUTAS DE MANEJO DE ERRORES
// ============================================

/**
 * Ruta por defecto para URLs no encontradas
 */
aplicacion.use((req, res) => {
    res.status(404).json({ 
        mensaje: 'Ruta no encontrada',
        ruta: req.url 
    });
});