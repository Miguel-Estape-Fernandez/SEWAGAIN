<?php
/*
 * Clase GestorBaseDatos - Capa de Modelo y Persistencia (LaVuelta2026)
 * 
 * Gestiona la conexión con el servidor MySQL, la creación y mantenimiento de la
 * base de datos en Tercera Forma Normal (3FN), la importación de datos desde
 * ficheros heterogéneos (SQL, CSV, JSON y XML), la extracción web mediante scraping
 * y las consultas SQL necesarias para generar las clasificaciones oficiales de LaVuelta 2026.
 *
 * v1 - Jaime Solís Martínez 
 * v2 - B. Cristina Pelayo García-Bustelo
 */

declare(strict_types=1);
require_once 'scraper.php';

class GestorBaseDatos
{
    /* URL base que contiene las clasificaciones para usar en el scraper */
    private string $urlBaseEtapa = "https://www.lavuelta.es/es/clasificaciones/etapa-";

    private string $server;
    private string $username;
    private string $password;
    private string $database;

    public function __construct()
    {
        $this->server = "localhost";
        $this->username = "DBUSERSEW";
        $this->password = "DBPSWDSEW";
        $this->database = "lavuelta2026";
    }
    
    /* Establece una conexión con el servidor de bases de datos MySQL */
    private function conectarServidor(): mysqli
    {
        try {
            return new mysqli($this->server, $this->username, $this->password);
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con el servidor de base de datos: " . $e->getMessage());
        }
    }   

    /* Establece una conexión con la base de datos */
    private function conectarBaseDatos(): mysqli
    {
        try {
            $conexion = new mysqli($this->server, $this->username, $this->password, $this->database);
            $conexion->set_charset("utf8mb4"); /* Codificación de caracteres para nombres con tildes */
            return $conexion;
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con la base de datos '{$this->database}': " . $e->getMessage());
        }
    }

    /* Lee y valida el contenido de un archivo .sql ubicado en la carpeta scripts-SQL */
    private function leerScriptSQL(string $nombreScript): string
    {
        $ruta = __DIR__ . "/scripts-SQL/" . $nombreScript;

        if (!file_exists($ruta)) {
            throw new Exception("No se encuentra el archivo '$ruta'.");
        }

        $contenido = file_get_contents($ruta);
        if ($contenido === false) {
            throw new Exception("No se pudo leer el contenido de '$ruta'.");
        }

        return $contenido;
    }


    /* Requiere control de excepciones y finally */
    public function crearBaseDatos(): string
    {
        $conexion = null;

        try {

            $sql = $this->leerScriptSQL("crearBD-Lavuelta2026.sql");


            $conexion = $this->conectarServidor();


            if (!$conexion->multi_query($sql)) {
                throw new Exception(
                    "Error al ejecutar el script SQL: " . $conexion->error
                );
            }

            do {

                $resultado = $conexion->store_result();

                if ($resultado !== false) {
                    $resultado->free();
                }


                if (!$conexion->more_results()) {
                    break;
                }


                if (!$conexion->next_result()) {
                    throw new Exception(
                        "Error al ejecutar una consulta SQL: " . $conexion->error
                    );
                }

            } while (true);

            return "Base de datos lavuelta2026 creada correctamente.";

        } catch (Throwable $e) {

            return "Error al crear la base de datos: " . $e->getMessage();

        } finally {

      
            if ($conexion instanceof mysqli) {
                $conexion->close();
            }
        }
    }


    public function borrarBaseDatos(): string
    {
        $conexion = null;

        try {
            // Leer el script SQL de borrado.
            $sql = $this->leerScriptSQL("borrarBD-Lavuelta2026.sql");

            // Conectar al servidor MySQL.
            $conexion = $this->conectarServidor();

            // Ejecutar todas las instrucciones del script.
            if (!$conexion->multi_query($sql)) {
                throw new Exception(
                    "Error al borrar la base de datos: " . $conexion->error
                );
            }

            // Procesar los posibles resultados de las instrucciones.
            do {
                $resultado = $conexion->store_result();

                if ($resultado instanceof mysqli_result) {
                    $resultado->free();
                }

                if (!$conexion->more_results()) {
                    break;
                }

                if (!$conexion->next_result()) {
                    throw new Exception(
                        "Error al ejecutar el script de borrado: "
                        . $conexion->error
                    );
                }

            } while (true);

            return "La base de datos se ha borrado correctamente.";

        } catch (Throwable $e) {

            return "Error al borrar la base de datos: " . $e->getMessage();

        } finally {

            if ($conexion instanceof mysqli) {
                $conexion->close();
            }
        }
    }

    

    public function inicializarBaseDatos(): string
    {
        $conexion = null;

        try {
            // Leer el script SQL de inicialización.
            $sql = $this->leerScriptSQL("reinicializarBD-Lavuelta2026.sql");

            // Conectar al servidor MySQL.
            $conexion = $this->conectarServidor();

            // Ejecutar todas las instrucciones del script.
            if (!$conexion->multi_query($sql)) {
                throw new Exception(
                    "Error al inicializar la base de datos: " . $conexion->error
                );
            }

            // Procesar los posibles resultados de las instrucciones.
            do {
                $resultado = $conexion->store_result();

                if ($resultado instanceof mysqli_result) {
                    $resultado->free();
                }

                if (!$conexion->more_results()) {
                    break;
                }

                if (!$conexion->next_result()) {
                    throw new Exception(
                        "Error al ejecutar el script de inicialización: "
                        . $conexion->error
                    );
                }

            } while (true);

            return "La base de datos se ha inicializado correctamente.";

        } catch (Throwable $e) {

            return "Error al inicializar la base de datos: " . $e->getMessage();

        } finally {

            if ($conexion instanceof mysqli) {
                // Asegurar que se vuelven a activar las claves foráneas.
                $conexion->query("SET FOREIGN_KEY_CHECKS = 1");

                $conexion->close();
            }
        }
    }


    public function cargarCSV(): string
    {
        $conexion = null;
        $fichero = null;
        $pst = null;

        try {
            // Abrir el fichero CSV.
            $rutaCSV = __DIR__ . "/etapas.csv";
            $fichero = fopen($rutaCSV, "r");

            if ($fichero === false) {
                throw new Exception("No se pudo abrir el fichero etapas.csv.");
            }

            // Leer la primera fila, que contiene los nombres de las columnas.
            $cabecera = fgetcsv($fichero, 0, ";");

            if ($cabecera === false) {
                throw new Exception("El fichero CSV está vacío.");
            }

            // Preparar la conexión y la sentencia SQL.
            $conexion = $this->conectarBaseDatos();
            $sql = $this->leerScriptSQL("insertarEtapa.sql");

            $pst = $conexion->prepare($sql);

            if ($pst === false) {
                throw new Exception(
                    "No se pudo preparar la sentencia SQL: " . $conexion->error
                );
            }

            // Iniciar una transacción.
            $conexion->begin_transaction();

            $totalEtapas = 0;

            // Leer e insertar las etapas del fichero.
            while (($fila = fgetcsv($fichero, 0, ";")) !== false) {

                // Comprobar que la fila contiene los seis campos esperados.
                if (count($fila) !== 6) {
                    throw new Exception(
                        "La fila " . ($totalEtapas + 2)
                        . " no contiene los seis campos esperados."
                    );
                }

                $etapa = (int) $fila[0];
                $fecha = trim($fila[1]);
                $salida = trim($fila[2]);
                $llegada = trim($fila[3]);

                // Eliminar el sufijo "km" y convertir la distancia a número.
                $distancia = (float) str_replace(
                    ",",
                    ".",
                    trim(str_ireplace("km", "", $fila[4]))
                );


                // Asociar los valores a los parámetros de la sentencia.
                $pst->bind_param(
                    "isssd",
                    $etapa,
                    $fecha,
                    $salida,
                    $llegada,
                    $distancia
                );

                if (!$pst->execute()) {
                    throw new Exception(
                        "Error al insertar la etapa $etapa: "
                        . $pst->error
                    );
                }

                $totalEtapas++;
            }

            // Confirmar los cambios.
            $conexion->commit();

            return "Carga CSV realizada correctamente. "
                . "Etapas insertadas: $totalEtapas.";

        } catch (Throwable $e) {

            // Deshacer los cambios si se produjo algún error.
            if ($conexion instanceof mysqli) {
                $conexion->rollback();
            }

            return "Error al cargar las etapas desde el CSV: "
                . $e->getMessage();

        } finally {

            if ($pst instanceof mysqli_stmt) {
                $pst->close();
            }

            if (is_resource($fichero)) {
                fclose($fichero);
            }

            if ($conexion instanceof mysqli) {
                $conexion->close();
            }
        }
    }

    public function cargarJSON(): string
    {
        $conexion = null;
        $pstEquipo = null;
        $pstCorredor = null;

        try {
            // Leer el fichero JSON
            $rutaJSON = __DIR__ . "/../js/lavuelta.json";
            $contenido = file_get_contents($rutaJSON);

            if ($contenido === false) {
                throw new Exception("No se pudo leer el fichero lavuelta.json.");
            }

            // Decodificar el JSON como array asociativo
            $datos = json_decode($contenido, true, 512, JSON_THROW_ON_ERROR);

            if (!isset($datos["equipos"]) || !is_array($datos["equipos"])) {
                throw new Exception("El fichero JSON no contiene un array de equipos válido.");
            }

            // Conectar con la base de datos
            $conexion = $this->conectarBaseDatos();

            // Iniciar una transacción
            $conexion->begin_transaction();

            // Leer las sentencias SQL
            $sqlEquipo = $this->leerScriptSQL("insertarEquipo.sql");
            $sqlCorredor = $this->leerScriptSQL("insertarCorredor.sql");

            // Preparar las sentencias
            $pstEquipo = $conexion->prepare($sqlEquipo);
            $pstCorredor = $conexion->prepare($sqlCorredor);

            if (!$pstEquipo || !$pstCorredor) {
                throw new Exception(
                    "No se pudieron preparar las sentencias SQL: " . $conexion->error
                );
            }

            $idEquipo = 1;
            $totalEquipos = 0;
            $totalCorredores = 0;

            // Recorrer los equipos del fichero JSON
            foreach ($datos["equipos"] as $equipo) {

                $codigoUCI = $equipo["codigo_uci"];
                $nombreEquipo = $equipo["nombre"];

                // Insertar el equipo
                $pstEquipo->bind_param(
                    "iss",
                    $idEquipo,
                    $codigoUCI,
                    $nombreEquipo
                );

                if (!$pstEquipo->execute()) {
                    throw new Exception(
                        "Error al insertar el equipo $nombreEquipo: "
                        . $pstEquipo->error
                    );
                }

                $totalEquipos++;

                // Comprobar que el equipo contiene corredores
                if (!isset($equipo["corredores"]) || !is_array($equipo["corredores"])) {
                    throw new Exception(
                        "El equipo $nombreEquipo no contiene un array válido de corredores."
                    );
                }

                // Recorrer e insertar los corredores del equipo
                foreach ($equipo["corredores"] as $corredor) {

                    $dorsal = (int) $corredor["dorsal"];
                    $nombreCorredor = trim(
                        $corredor["nombre"] . " " . $corredor["apellidos"]
                    );
                    $nacionalidad = $corredor["nacionalidad_codigo"];

                    $pstCorredor->bind_param(
                        "issi",
                        $dorsal,
                        $nombreCorredor,
                        $nacionalidad,
                        $idEquipo
                    );

                    if (!$pstCorredor->execute()) {
                        throw new Exception(
                            "Error al insertar el corredor con dorsal $dorsal: "
                            . $pstCorredor->error
                        );
                    }

                    $totalCorredores++;
                }

                // Pasar al siguiente identificador de equipo
                $idEquipo++;
            }

            // Confirmar todos los cambios
            $conexion->commit();

            return "Carga JSON realizada correctamente. "
                . "Equipos insertados: $totalEquipos. "
                . "Corredores insertados: $totalCorredores.";

        } catch (Throwable $e) {

            // Deshacer los cambios si se ha producido algún error
            if ($conexion instanceof mysqli) {
                $conexion->rollback();
            }

            return "Error al cargar los datos JSON: " . $e->getMessage();

        } finally {

            // Cerrar las sentencias
            if ($pstEquipo instanceof mysqli_stmt) {
                $pstEquipo->close();
            }

            if ($pstCorredor instanceof mysqli_stmt) {
                $pstCorredor->close();
            }

            // Cerrar la conexión
            if ($conexion instanceof mysqli) {
                $conexion->close();
            }
        }
    }


    /* Requiere control de excepciones y finally */
    public function cargarXML(): string
    {
        $conexion = null;
        $pst = null;

        try {
            $rutaXML = __DIR__ . "/abandonos.xml";
            $contenido = file_get_contents($rutaXML);

            if ($contenido === false) {
                throw new Exception("No se pudo leer el fichero abandonos.xml.");
            }
            $xml = simplexml_load_string($contenido);

            if ($xml === false) {
                throw new Exception("No se pudo interpretar el fichero abandonos.xml.");
            }
            $sql = $this->leerScriptSQL("insertarAbandono.sql");

            $conexion = $this->conectarBaseDatos();
            $pst = $conexion->prepare($sql);

            if ($pst === false) {
                throw new Exception("No se pudo preparar la sentencia SQL: " . $conexion->error);
            }
            foreach ($xml->etapa as $etapa) {

                $numEtapa = (int) $etapa["numero"];

                foreach ($etapa->abandono as $abandono) {

                    $dorsal = (int) $abandono["dorsal"];
                    $motivo = trim((string) $abandono);
                    $pst->bind_param("iis", $dorsal, $numEtapa, $motivo);

                    if (!$pst->execute()) {
                        throw new Exception(
                            "Error al insertar el abandono del corredor $dorsal: "
                            . $pst->error
                        );
                    }
                }
            }

            return "Los abandonos se han cargado correctamente.";

        } catch (Throwable $e) {

            return "Error al cargar los abandonos: " . $e->getMessage();

        } finally {

            if ($pst instanceof mysqli_stmt) {
                $pst->close();
            }

            if ($conexion instanceof mysqli) {
                $conexion->close();
            }
        }
    }

 
    private function descargarDatosEtapa(int $numEtapa): array
    {
        // Comprobar que el número de etapa es válido.
        if ($numEtapa < 1 || $numEtapa > 21) {
            throw new InvalidArgumentException(
                "El número de etapa debe estar entre 1 y 21."
            );
        }

        // Caso especial: etapa 21, lectura desde CSV.
        if ($numEtapa === 21) {

            $fichero = null;

            try {
                $rutaCSV = __DIR__ . "/etapa21.csv";

                $fichero = fopen($rutaCSV, "r");

                if ($fichero === false) {
                    throw new Exception(
                        "No se pudo abrir el fichero etapa21.csv."
                    );
                }

                // Leer y descartar la cabecera.
                $cabecera = fgetcsv($fichero, 0, ";");

                if ($cabecera === false) {
                    throw new Exception(
                        "El fichero etapa21.csv está vacío."
                    );
                }

                $corredores = [];

                // Leer los datos de cada corredor.
                while (($fila = fgetcsv($fichero, 0, ";")) !== false) {

                    if (count($fila) < 8) {
                        throw new Exception(
                            "Una fila del fichero etapa21.csv no contiene los ocho campos esperados."
                        );
                    }

                    $corredores[] = array_slice($fila, 0, 8);
                }

                return $corredores;

            } catch (Throwable $e) {

                throw new Exception(
                    "Error al descargar los datos de la etapa 21: "
                    . $e->getMessage()
                );

            } finally {

                if (is_resource($fichero)) {
                    fclose($fichero);
                }
            }
        }

        // Etapas 1 a 20: obtener los datos mediante scraping.
        $url = $this->urlBaseEtapa . $numEtapa;

        $scraper = new ScraperVuelta($url);

        $datos = $scraper->procesar();

        // Convertir los objetos Corredor en arrays.
        $corredores = [];

        foreach ($datos as $corredor) {
            $corredores[] = $corredor->toArray();
        }

        return $corredores;
    }

    

    public function obtenerClasificacionEtapas(int $etapa): string
    {
        $conexion = null;
        $pst = null;

        try {
            if ($etapa < 1 || $etapa > 21) {
                throw new Exception("El número de etapa debe estar entre 1 y 21");
            }

            // Evitamos que PHP interrumpa la ejecución por tiempo.
            set_time_limit(0);

            // Conectamos con la base de datos.
            $conexion = $this->conectarBaseDatos();

            // Iniciamos una transacción para garantizar la integridad.
            $conexion->begin_transaction();

            // Eliminamos las clasificaciones anteriores.
            $sqlBorrar = "DELETE FROM clasificacion_etapa";

            if (!$conexion->query($sqlBorrar)) {
                throw new Exception("Error al borrar las clasificaciones anteriores");
            }

            // Preparamos la inserción de los resultados.
            $sqlInsertar = "
                INSERT INTO clasificacion_etapa
                    (etapa, dorsal, posicion, tiempo_segundos,
                    bonificacion_segundos, penalizacion_segundos)
                VALUES (?, ?, ?, ?, ?, ?)
            ";

            $pst = $conexion->prepare($sqlInsertar);

            if (!$pst) {
                throw new Exception("Error al preparar la inserción de clasificaciones");
            }

            // Variables que se enlazarán con los parámetros.
            $numEtapa = 0;
            $dorsal = 0;
            $posicion = 0;
            $tiempo = 0;
            $bonificacion = 0;
            $penalizacion = 0;

            $pst->bind_param(
                "iiiiii",
                $numEtapa,
                $dorsal,
                $posicion,
                $tiempo,
                $bonificacion,
                $penalizacion
            );

            // Recorremos las etapas hasta la indicada.
            for ($numEtapa = 1; $numEtapa <= $etapa; $numEtapa++) {

                // Descargamos los datos de la etapa.
                $datosEtapa = $this->descargarDatosEtapa($numEtapa);

                foreach ($datosEtapa as $corredor) {

                    /*
                    * Formato esperado:
                    * 0: puesto
                    * 1: corredor
                    * 2: dorsal
                    * 3: equipo
                    * 4: tiempo
                    * 5: diferencia
                    * 6: bonificación
                    * 7: penalización
                    */

                    if (count($corredor) < 8) {
                        throw new Exception(
                            "Datos incompletos en la etapa $numEtapa"
                        );
                    }

                    $posicion = (int) $corredor[0];
                    $dorsal = (int) $corredor[2];

                    // Ignoramos posibles filas sintéticas sin corredor.
                    if ($posicion <= 0 || $dorsal <= 0) {
                        continue;
                    }

                    // Convertimos los tiempos a segundos.
                    $tiempo = $this->tiempoEnSegundos(
                        (string) $corredor[4]
                    );

                    $bonificacion = $this->tiempoEnSegundos(
                        (string) $corredor[6]
                    );

                    $penalizacion = $this->tiempoEnSegundos(
                        (string) $corredor[7]
                    );

                    // Insertamos la clasificación del corredor.
                    if (!$pst->execute()) {
                        throw new Exception(
                            "Error al insertar un corredor de la etapa $numEtapa: "
                            . $pst->error
                        );
                    }
                }
            }

            // Confirmamos todos los cambios.
            $conexion->commit();

            return "Clasificaciones de las etapas 1 a $etapa almacenadas correctamente.";

        } catch (Throwable $e) {

            // Si algo falla, deshacemos todas las modificaciones.
            if ($conexion instanceof mysqli) {
                $conexion->rollback();
            }

            return "Error al obtener las clasificaciones: " . $e->getMessage();

        } finally {

            if ($pst instanceof mysqli_stmt) {
                $pst->close();
            }

            if ($conexion instanceof mysqli) {
                $conexion->close();
            }
        }
    }

    public function obtenerDatosClasificaciones(): array
    {
        $conexion = null;

        try {
            $conexion = $this->conectarBaseDatos();

            //etapa asignada.
            $etapaActual = 10;

            return [
                'etapaActual' => $etapaActual,
                'infoEtapa' => $this->obtenerInfoEtapa(
                    $conexion,
                    $etapaActual
                ),
                'etapa' => $this->obtenerClasificacionEtapaIndividual(
                    $conexion,
                    $etapaActual
                ),
                'general' => $this->obtenerClasificacionGeneral(
                    $conexion,
                    $etapaActual
                ),
                'equipos' => $this->obtenerClasificacionEquipos(
                    $conexion,
                    $etapaActual
                )
            ];

        } finally {
            if ($conexion instanceof mysqli) {
                $conexion->close();
            }
        }
    }

    private function obtenerInfoEtapa(mysqli $conexion, int $etapa): string
    {
        $pst = null;

        try {
            $sql = $this->leerScriptSQL("consultarInfoEtapa.sql");
            $pst = $conexion->prepare($sql);

            if (!$pst) {
                throw new Exception(
                    "Error al preparar la consulta: " . $conexion->error
                );
            }

            $pst->bind_param("i", $etapa);

            if (!$pst->execute()) {
                throw new Exception(
                    "Error al consultar la información de la etapa: "
                    . $pst->error
                );
            }

            $resultado = $pst->get_result();
            $fila = $resultado->fetch_assoc();

            if (!$fila) {
                throw new Exception(
                    "No se encontró información para la etapa $etapa."
                );
            }

            $fecha = date("d/m/Y", strtotime($fila['fecha']));

            return $fila['salida'] . " > "
                . $fila['llegada'] . " – " . $fecha;

        } finally {

            if ($pst instanceof mysqli_stmt) {
                $pst->close();
            }
        }
    }

    private function obtenerClasificacionEtapaIndividual(mysqli $conexion, int $etapa): array
    {
        $pst = null;
        $clasificacion = [];

        try {
            $sql = $this->leerScriptSQL("consultarClasificacionEtapa.sql");
            $pst = $conexion->prepare($sql);

            if (!$pst) {
                throw new Exception("Error al preparar la consulta de clasificación individual: " . $conexion->error);
            }

            $pst->bind_param("i", $etapa);

            if (!$pst->execute()) {
                throw new Exception("Error al consultar la clasificación individual: " . $pst->error);
            }

            $resultado = $pst->get_result();

            while ($fila = $resultado->fetch_assoc()) {
                $clasificacion[] = [
                    'posicion'     => $fila['posicion'],
                    'dorsal'       => $fila['dorsal'],
                    'ciclista'     => $fila['ciclista'],
                    'nacionalidad' => $fila['nacionalidad'],
                    'equipo'       => $fila['equipo'],
                    'tiempo'       => $fila['tiempo']
                ];
            }

            return $clasificacion;

        } finally {
            if ($pst instanceof mysqli_stmt) {
                $pst->close();
            }
        }
    }


    private function obtenerClasificacionGeneral(
        mysqli $conexion,
        int $hastaEtapa
    ): array {
        $pst = null;
        $clasificacion = [];
        $posicion = 1;

        try {
            $sql = $this->leerScriptSQL("consultarClasificacionGeneral.sql");
            $pst = $conexion->prepare($sql);

            if (!$pst) {
                throw new Exception("Error al preparar la consulta de clasificación general");
            }

            $pst->bind_param("ii", $hastaEtapa, $hastaEtapa);

            if (!$pst->execute()) {
                throw new Exception("Error al consultar la clasificación general");
            }

            $resultado = $pst->get_result();

            while ($fila = $resultado->fetch_assoc()) {
                $clasificacion[] = [
                    'posicion' => $posicion,
                    'dorsal' => $fila['dorsal'],
                    'ciclista' => $fila['ciclista'],
                    'nacionalidad' => $fila['nacionalidad'],
                    'equipo' => $fila['equipo'],
                    'tiempo' => $fila['tiempo_total']
                ];

                $posicion++;
            }

            return $clasificacion;

        } finally {
            if ($pst instanceof mysqli_stmt) {
                $pst->close();
            }
        }
    }

    private function obtenerClasificacionEquipos(
        mysqli $conexion,
        int $hastaEtapa
    ): array {
        $pst = null;
        $clasificacion = [];

        try {
            $sql = $this->leerScriptSQL("consultarClasificacionEquipos.sql");
            $pst = $conexion->prepare($sql);

            if (!$pst) {
                throw new Exception("Error al preparar la consulta de clasificación por equipos");
            }

            $pst->bind_param("i", $hastaEtapa);

            if (!$pst->execute()) {
                throw new Exception("Error al consultar la clasificación por equipos");
            }

            $resultado = $pst->get_result();

            /*
            * Almacenaremos los datos de cada equipo:
            * id_equipo, codigo_uci, nombre y tiempo acumulado.
            */
            $equipos = [];

            $etapaActual = null;
            $equipoActual = null;
            $corredoresContabilizados = 0;
            $tiempoEtapa = 0;

            while ($fila = $resultado->fetch_assoc()) {

                $etapa = (int) $fila['etapa'];
                $idEquipo = (int) $fila['id_equipo'];

                // Detectamos un cambio de etapa o de equipo.
                if (
                    $etapaActual !== $etapa ||
                    $equipoActual !== $idEquipo
                ) {
                    // Guardamos el tiempo de la agrupación anterior.
                    if ($equipoActual !== null && $corredoresContabilizados > 0) {
                        $equipos[$equipoActual]['tiempo'] += $tiempoEtapa;
                    }

                    $etapaActual = $etapa;
                    $equipoActual = $idEquipo;
                    $corredoresContabilizados = 0;
                    $tiempoEtapa = 0;

                    // Inicializamos el equipo si todavía no existe.
                    if (!isset($equipos[$idEquipo])) {
                        $equipos[$idEquipo] = [
                            'codigo_uci' => $fila['codigo_uci'],
                            'equipo' => $fila['equipo'],
                            'tiempo' => 0
                        ];
                    }
                }

                // Solo contabilizamos los tres mejores tiempos.
                if ($corredoresContabilizados < 3) {
                    $tiempoEtapa += (int) $fila['tiempo_segundos'];
                    $corredoresContabilizados++;
                }
            }

            // Guardamos la última agrupación, que no se procesa dentro del bucle.
            if ($equipoActual !== null && $corredoresContabilizados > 0) {
                $equipos[$equipoActual]['tiempo'] += $tiempoEtapa;
            }

            // Ordenamos los equipos por tiempo acumulado ascendente.
            uasort($equipos, function ($a, $b) {
                return $a['tiempo'] <=> $b['tiempo'];
            });

            // Construimos el array final.
            $posicion = 1;

            foreach ($equipos as $equipo) {

                $horas = intdiv($equipo['tiempo'], 3600);
                $minutos = intdiv($equipo['tiempo'] % 3600, 60);
                $segundos = $equipo['tiempo'] % 60;

                $tiempoFormateado = sprintf(
                    "%02d:%02d:%02d",
                    $horas,
                    $minutos,
                    $segundos
                );

                $clasificacion[] = [
                    'posicion' => $posicion,
                    'codigo_uci' => $equipo['codigo_uci'],
                    'equipo' => $equipo['equipo'],
                    'tiempo' => $tiempoFormateado
                ];

                $posicion++;
            }

            return $clasificacion;

        } finally {
            if ($pst instanceof mysqli_stmt) {
                $pst->close();
            }
        }
    }


    /* Convierte cadenas de tiempo ("04h 58' 01''", "B : 10''") a segundos enteros */
    private function tiempoEnSegundos(string $tiempo): int
    {
        $limpio = trim(str_replace(['B :', 'P :', '+', 'h', "''", "'"], ' ', $tiempo));

        if ($limpio === '' || $limpio === '-') {
            return 0;
        }

        $partes = array_map('intval', preg_split('/\s+/', $limpio));

        if (count($partes) === 3) {
            return ($partes[0] * 3600) + ($partes[1] * 60) + $partes[2];
        }
        if (count($partes) === 2) {
            return ($partes[0] * 60) + $partes[1];
        }

        return $partes[0] ?? 0;
    }

} // Fin de la clase GestorBaseDatos
