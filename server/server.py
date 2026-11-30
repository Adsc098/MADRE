"""
Servidor Backend SICEP en Python
Conexión REST API a Base de Datos MySQL (sicep_escolar)
"""

import os
import sys
import json
import mimetypes
import urllib.parse
from http.server import HTTPServer, BaseHTTPRequestHandler
import pymysql
import datetime

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

try:
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass

# Cargar variables de entorno o valores por defecto
PORT = int(os.environ.get('PORT', 3000))
DB_HOST = os.environ.get('DB_HOST', '127.0.0.1')
DB_USER = os.environ.get('DB_USER', 'root')
DB_PASSWORD = os.environ.get('DB_PASSWORD', 'adsc098')
DB_NAME = os.environ.get('DB_NAME', 'sicep_escolar')
DB_PORT = int(os.environ.get('DB_PORT', 3306))

# Si existe archivo .env en la misma carpeta, leerlo
env_path = os.path.join(os.path.dirname(__file__), '.env')
if os.path.exists(env_path):
    with open(env_path, 'r', encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith('#') and '=' in line:
                k, v = line.split('=', 1)
                k = k.strip()
                v = v.strip()
                if k == 'PORT': PORT = int(v)
                elif k == 'DB_HOST': DB_HOST = v
                elif k == 'DB_USER': DB_USER = v
                elif k == 'DB_PASSWORD': DB_PASSWORD = v
                elif k == 'DB_NAME': DB_NAME = v
                elif k == 'DB_PORT': DB_PORT = int(v)

def get_db_connection():
    return pymysql.connect(
        host=DB_HOST,
        user=DB_USER,
        password=DB_PASSWORD,
        database=DB_NAME,
        port=DB_PORT,
        charset='utf8mb4',
        cursorclass=pymysql.cursors.DictCursor,
        autocommit=False
    )

class SicepHandler(BaseHTTPRequestHandler):
    def _send_cors_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With')
        self.send_header('Access-Control-Allow-Private-Network', 'true')

    def do_OPTIONS(self):
        self.send_response(200)
        self._send_cors_headers()
        self.end_headers()

    def _serve_static(self, raw_path):
        clean_path = urllib.parse.unquote(raw_path).lstrip('/')
        if not clean_path:
            clean_path = 'index.html'

        full_path = os.path.abspath(os.path.join(BASE_DIR, clean_path))
        if not full_path.startswith(BASE_DIR) or not os.path.exists(full_path):
            self._send_json(404, {"error": "Archivo no encontrado"})
            return

        if os.path.isdir(full_path):
            index_path = os.path.join(full_path, 'index.html')
            if os.path.exists(index_path):
                full_path = index_path
            else:
                self._send_json(404, {"error": "Archivo no encontrado"})
                return

        ctype, _ = mimetypes.guess_type(full_path)
        if not ctype:
            ctype = 'application/octet-stream'
        if ctype.startswith('text/') or ctype in ('application/javascript', 'application/json'):
            ctype += '; charset=utf-8'

        try:
            with open(full_path, 'rb') as f:
                content = f.read()
            self.send_response(200)
            self._send_cors_headers()
            self.send_header('Content-Type', ctype)
            self.send_header('Content-Length', str(len(content)))
            self.send_header('Cache-Control', 'no-cache')
            self.end_headers()
            self.wfile.write(content)
        except Exception as e:
            self._send_json(500, {"error": f"Error leyendo archivo: {e}"})

    def do_GET(self):
        parsed_url = urllib.parse.urlparse(self.path)
        raw_path = parsed_url.path
        parsed_path = raw_path.rstrip('/')
        query_params = urllib.parse.parse_qs(parsed_url.query)

        if not parsed_path.startswith('/api'):
            self._serve_static(raw_path)
            return
        
        if parsed_path == '/api/health':
            try:
                conn = get_db_connection()
                with conn.cursor() as cur:
                    cur.execute("SELECT 1 AS ok")
                conn.close()
                self._send_json(200, {
                    "status": "ok",
                    "servidor": "Conectado a MySQL (Python)",
                    "baseDeDatos": DB_NAME
                })
            except Exception as e:
                self._send_json(500, {
                    "status": "error",
                    "mensaje": f"Sin conexión a MySQL: {e}"
                })
        elif parsed_path == '/api/docentes':
            try:
                conn = get_db_connection()
                with conn.cursor() as cur:
                    cur.execute("""
                        SELECT d.id_docente, d.nombre_completo, d.usuario, d.password_pin, d.rol, d.activo,
                               g.id_grupo, g.grado, g.seccion, g.ciclo_escolar,
                               COALESCE((SELECT COUNT(*) FROM alumnos a WHERE a.id_grupo = g.id_grupo), 0) as total_alumnos
                        FROM docentes d
                        LEFT JOIN grupos g ON d.id_docente = g.id_docente
                        ORDER BY d.rol DESC, d.id_docente ASC
                    """)
                    docentes = cur.fetchall()
                conn.close()
                self._send_json(200, {"success": True, "docentes": docentes})
            except Exception as e:
                self._send_json(500, {"error": str(e)})

        elif parsed_path == '/api/asistencias':
            try:
                fecha_str = query_params.get('fecha', [datetime.date.today().strftime('%Y-%m-%d')])[0]
                id_grupo_str = query_params.get('id_grupo', [None])[0]

                conn = get_db_connection()
                try:
                    with conn.cursor() as cur:
                        if not id_grupo_str:
                            cur.execute("SELECT id_grupo FROM grupos ORDER BY id_grupo ASC LIMIT 1")
                            first_grp = cur.fetchone()
                            id_grupo = first_grp['id_grupo'] if first_grp else 1
                        else:
                            id_grupo = int(id_grupo_str)

                        # Traer todos los alumnos del grupo y su asistencia del día especificado
                        cur.execute("""
                            SELECT a.id_alumno, a.numero_lista, a.nombre_completo, a.genero,
                                   asi.id_asistencia, asi.fecha, COALESCE(asi.estado, 'PRESENTE') AS estado,
                                   asi.motivo_justificante, asi.registrado_por, asi.actualizado_en
                            FROM alumnos a
                            LEFT JOIN asistencias asi ON a.id_alumno = asi.id_alumno AND asi.fecha = %s
                            WHERE a.id_grupo = %s
                            ORDER BY a.numero_lista ASC
                        """, (fecha_str, id_grupo))
                        asistencias = cur.fetchall()

                        # Estadísticas acumuladas del grupo
                        cur.execute("""
                            SELECT asi.id_alumno,
                                   COUNT(CASE WHEN asi.estado = 'PRESENTE' THEN 1 END) as total_presentes,
                                   COUNT(CASE WHEN asi.estado = 'FALTA' THEN 1 END) as total_faltas,
                                   COUNT(CASE WHEN asi.estado = 'RETARDO' THEN 1 END) as total_retardos,
                                   COUNT(CASE WHEN asi.estado = 'JUSTIFICADO' THEN 1 END) as total_justificados,
                                   COUNT(*) as total_dias
                            FROM asistencias asi
                            JOIN alumnos a ON a.id_alumno = asi.id_alumno
                            WHERE a.id_grupo = %s
                            GROUP BY asi.id_alumno
                        """, (id_grupo,))
                        stats_map = {row['id_alumno']: row for row in cur.fetchall()}

                        for item in asistencias:
                            item['acumulado'] = stats_map.get(item['id_alumno'], {
                                'total_presentes': 0, 'total_faltas': 0,
                                'total_retardos': 0, 'total_justificados': 0, 'total_dias': 0
                            })

                        # Resumen global de la fecha
                        presentes = sum(1 for a in asistencias if a['estado'] == 'PRESENTE')
                        faltas = sum(1 for a in asistencias if a['estado'] == 'FALTA')
                        retardos = sum(1 for a in asistencias if a['estado'] == 'RETARDO')
                        justificados = sum(1 for a in asistencias if a['estado'] == 'JUSTIFICADO')
                        total = len(asistencias)
                        porcentaje = round((presentes / total * 100), 1) if total > 0 else 100.0

                    self._send_json(200, {
                        "success": True,
                        "fecha": fecha_str,
                        "id_grupo": id_grupo,
                        "resumen": {
                            "total": total,
                            "presentes": presentes,
                            "faltas": faltas,
                            "retardos": retardos,
                            "justificados": justificados,
                            "porcentaje": porcentaje
                        },
                        "asistencias": asistencias
                    })
                finally:
                    conn.close()
            except Exception as e:
                self._send_json(500, {"error": str(e)})

        elif parsed_path == '/api/estado':
            try:
                req_grupo = query_params.get('id_grupo', [None])[0]
                req_docente = query_params.get('id_docente', [None])[0]

                conn = get_db_connection()
                with conn.cursor() as cur:
                    # 1. Catálogo completo de docentes y grupos para el Director
                    cur.execute("""
                        SELECT d.id_docente, d.nombre_completo, d.usuario, d.rol, d.activo,
                               g.id_grupo, g.grado, g.seccion, g.ciclo_escolar,
                               COALESCE((SELECT COUNT(*) FROM alumnos a WHERE a.id_grupo = g.id_grupo), 0) as total_alumnos
                        FROM docentes d
                        LEFT JOIN grupos g ON d.id_docente = g.id_docente
                        ORDER BY d.rol DESC, d.id_docente ASC
                    """)
                    all_docentes = cur.fetchall()

                    cur.execute("SELECT * FROM grupos ORDER BY grado ASC, seccion ASC")
                    all_grupos = cur.fetchall()

                    # Determinar grupo activo
                    target_grupo_id = None
                    if req_grupo:
                        try:
                            target_grupo_id = int(req_grupo)
                        except ValueError:
                            pass
                    elif req_docente:
                        try:
                            cur.execute("SELECT id_grupo FROM grupos WHERE id_docente = %s LIMIT 1", (int(req_docente),))
                            row_g = cur.fetchone()
                            if row_g:
                                target_grupo_id = row_g['id_grupo']
                        except ValueError:
                            pass

                    if not target_grupo_id:
                        target_grupo_id = all_grupos[0]['id_grupo'] if all_grupos else 1

                    # 2. Escuela y grupo seleccionado
                    cur.execute("SELECT * FROM escuelas LIMIT 1")
                    esc = cur.fetchone() or {}

                    cur.execute("""
                        SELECT g.*, d.nombre_completo as docente_nombre, d.usuario, d.password_pin 
                        FROM grupos g 
                        LEFT JOIN docentes d ON g.id_docente = d.id_docente 
                        WHERE g.id_grupo = %s
                        LIMIT 1
                    """, (target_grupo_id,))
                    grp = cur.fetchone() or {}

                    school_config = {
                        "schoolType": esc.get('tipo_institucion', 'ESCUELA PRIMARIA FEDERAL'),
                        "schoolName": esc.get('nombre_oficial', 'SALVADOR ZUBIRAN ANCHONDO T. M.'),
                        "cct": esc.get('cct', '19DPR1719T'),
                        "zone": esc.get('zona_escolar', 'No. 114'),
                        "region": esc.get('region', 'No. 6'),
                        "phone": esc.get('telefono', '81 81 48 58 08'),
                        "address": esc.get('direccion_oficial', 'CIRCUITO DE LOS LLANOS S/N COL. EX HDA SANTA ROSA, APODACA N. L.'),
                        "teacher": grp.get('docente_nombre', 'CLAUDIA CHAVARRÍA RAMÍREZ'),
                        "cycle": grp.get('ciclo_escolar', '2026 - 2027'),
                        "group": f"{grp.get('grado', '6')}° {grp.get('seccion', 'A')}" if grp.get('grado') else '6° A',
                        "id_grupo": target_grupo_id,
                        "id_docente": grp.get('id_docente', 1)
                    }

                    # 3. Alumnos del grupo seleccionado
                    cur.execute("SELECT * FROM alumnos WHERE id_grupo = %s ORDER BY numero_lista ASC", (target_grupo_id,))
                    alumnos = cur.fetchall()

                    # 4. Calificaciones y Ponderaciones
                    periods = ['DIAGNOSTICO', 'TRIMESTRE_1', 'TRIMESTRE_2', 'TRIMESTRE_3']
                    students = []

                    for a in alumnos:
                        aid = a['id_alumno']
                        cur.execute("SELECT * FROM calificaciones_periodo WHERE id_alumno = %s", (aid,))
                        califs = {c['periodo']: c for c in cur.fetchall()}

                        cur.execute("SELECT * FROM ponderaciones_periodo WHERE id_alumno = %s", (aid,))
                        ponds = {p['periodo']: p for p in cur.fetchall()}

                        grades_by_period = {}
                        weighted_by_period = {}

                        for p in periods:
                            c = califs.get(p)
                            grades_by_period[p] = {
                                "lenguajes": float(c['lenguajes']) if c and c['lenguajes'] is not None else None,
                                "saberes": float(c['saberes_pensamiento']) if c and c['saberes_pensamiento'] is not None else None,
                                "etica": float(c['etica_naturaleza']) if c and c['etica_naturaleza'] is not None else None,
                                "humano": float(c['de_lo_humano']) if c and c['de_lo_humano'] is not None else None
                            }

                            w = ponds.get(p)
                            weighted_by_period[p] = {
                                "examen": float(w['examen']) if w and w['examen'] is not None else None,
                                "tareas": float(w['tareas']) if w and w['tareas'] is not None else None,
                                "trabajos": float(w['trabajos']) if w and w['trabajos'] is not None else None,
                                "muestreos": float(w['muestreos']) if w and w['muestreos'] is not None else None,
                                "proyectos": float(w['proyectos']) if w and w['proyectos'] is not None else None,
                                "participacion": float(w['participacion']) if w and w['participacion'] is not None else None,
                                "disciplina": float(w['disciplina']) if w and w['disciplina'] is not None else None
                            }

                        cur.execute("""
                            SELECT id_incidencia, id_alumno, DATE_FORMAT(fecha_hora, '%%Y-%%m-%%d %%H:%%i') as fecha_hora, 
                                   tipo, materia_momento, descripcion, compromiso_acuerdo, registrado_por
                            FROM incidencias_alumno 
                            WHERE id_alumno = %s 
                            ORDER BY fecha_hora DESC
                        """, (aid,))
                        incidents = cur.fetchall()

                        students.append({
                            "id": f"stu_{a['numero_lista']}",
                            "id_bd": aid,
                            "no": a['numero_lista'],
                            "name": a['nombre_completo'],
                            "gender": a['genero'],
                            "group": school_config['group'],
                            "notes": a.get('notas_observaciones', '') or '',
                            "grades": grades_by_period,
                            "weighted": weighted_by_period,
                            "incidents": incidents
                        })

                conn.close()
                self._send_json(200, {
                    "currentView": "inicio",
                    "currentPeriod": "DIAGNOSTICO",
                    "searchQuery": "",
                    "schoolConfig": school_config,
                    "security": {
                        "username": grp.get('usuario', 'cchavarria'),
                        "password": grp.get('password_pin', '2026')
                    },
                    "students": students,
                    "allDocentes": all_docentes,
                    "allGrupos": all_grupos
                })
            except Exception as e:
                self._send_json(500, {"error": str(e)})
        else:
            self._send_json(404, {"error": "Ruta no encontrada"})

    def do_POST(self):
        parsed_path = self.path.split('?')[0].rstrip('/')
        if parsed_path == '/api/auth/login':
            try:
                content_len = int(self.headers.get('Content-Length', 0))
                body = self.rfile.read(content_len)
                data = json.loads(body.decode('utf-8'))
                user = data.get('username', '').strip()
                pwd = data.get('password', '').strip()

                conn = get_db_connection()
                try:
                    with conn.cursor() as cur:
                        cur.execute("SELECT * FROM docentes WHERE LOWER(usuario) = LOWER(%s) AND activo = 1", (user,))
                        docente = cur.fetchone()
                        if not docente and user.lower() in ('admin', 'administrador', 'director'):
                            cur.execute("SELECT * FROM docentes WHERE rol IN ('admin', 'director') AND activo = 1 LIMIT 1")
                            docente = cur.fetchone()

                        if docente and str(docente.get('password_pin')) == pwd:
                            cur.execute("SELECT * FROM grupos WHERE id_docente = %s LIMIT 1", (docente['id_docente'],))
                            grp = cur.fetchone()
                            self._send_json(200, {
                                "success": True,
                                "docente": {
                                    "id": docente['id_docente'],
                                    "nombre": docente['nombre_completo'],
                                    "usuario": docente['usuario'],
                                    "rol": docente['rol'],
                                    "group": f"{grp['grado']}° {grp['seccion']}" if grp else None,
                                    "id_grupo": grp['id_grupo'] if grp else None
                                }
                            })
                        else:
                            self._send_json(401, {"success": False, "error": "Usuario o contraseña incorrectos"})
                finally:
                    conn.close()
            except Exception as e:
                self._send_json(500, {"error": str(e)})

        elif parsed_path == '/api/docentes/crear':
            try:
                content_len = int(self.headers.get('Content-Length', 0))
                body = self.rfile.read(content_len)
                data = json.loads(body.decode('utf-8'))
                nombre = data.get('nombre_completo', '').strip()
                usuario = data.get('usuario', '').strip()
                password = data.get('password_pin', '123').strip()
                rol = data.get('rol', 'docente').strip()
                grado = str(data.get('grado', '1')).strip()
                seccion = str(data.get('seccion', 'A')).strip().upper()
                ciclo = data.get('ciclo_escolar', '2026 - 2027').strip()

                if not nombre or not usuario:
                    self._send_json(400, {"error": "El nombre completo y el usuario son obligatorios"})
                    return

                conn = get_db_connection()
                try:
                    with conn.cursor() as cur:
                        cur.execute("SELECT id_docente FROM docentes WHERE LOWER(usuario) = LOWER(%s)", (usuario,))
                        if cur.fetchone():
                            self._send_json(400, {"error": f"El usuario '{usuario}' ya está en uso. Elige otro."})
                            return

                        cur.execute("""
                            INSERT INTO docentes (nombre_completo, usuario, password_pin, rol, activo)
                            VALUES (%s, %s, %s, %s, 1)
                        """, (nombre, usuario, password, rol))
                        new_id = cur.lastrowid

                        if rol == 'docente' and grado and seccion:
                            cur.execute("""
                                INSERT INTO grupos (id_escuela, id_docente, grado, seccion, ciclo_escolar)
                                VALUES (1, %s, %s, %s, %s)
                            """, (new_id, grado, seccion, ciclo))

                    conn.commit()
                    self._send_json(200, {
                        "success": True,
                        "mensaje": "Docente registrado exitosamente",
                        "id_docente": new_id
                    })
                finally:
                    conn.close()
            except Exception as e:
                self._send_json(500, {"error": str(e)})

        elif parsed_path == '/api/docentes/asignar-grupo':
            try:
                content_len = int(self.headers.get('Content-Length', 0))
                body = self.rfile.read(content_len)
                data = json.loads(body.decode('utf-8'))
                id_docente = data.get('id_docente')
                grado = str(data.get('grado', '1')).strip()
                seccion = str(data.get('seccion', 'A')).strip().upper()
                ciclo = data.get('ciclo_escolar', '').strip()

                if not id_docente:
                    self._send_json(400, {"error": "Falta el ID del docente"})
                    return

                conn = get_db_connection()
                try:
                    with conn.cursor() as cur:
                        cur.execute("SELECT id_grupo, ciclo_escolar FROM grupos WHERE id_docente = %s LIMIT 1", (id_docente,))
                        grp = cur.fetchone()
                        if not ciclo:
                            ciclo = grp['ciclo_escolar'] if grp else '2026 - 2027'

                        if grp:
                            cur.execute("""
                                UPDATE grupos SET grado = %s, seccion = %s, ciclo_escolar = %s
                                WHERE id_grupo = %s
                            """, (grado, seccion, ciclo, grp['id_grupo']))
                        else:
                            cur.execute("""
                                INSERT INTO grupos (id_escuela, id_docente, grado, seccion, ciclo_escolar)
                                VALUES (1, %s, %s, %s, %s)
                            """, (id_docente, grado, seccion, ciclo))
                    conn.commit()
                    self._send_json(200, {"success": True, "mensaje": "Grado y grupo asignados exitosamente"})
                finally:
                    conn.close()
            except Exception as e:
                self._send_json(500, {"error": str(e)})

        elif parsed_path == '/api/docentes/eliminar':
            try:
                content_len = int(self.headers.get('Content-Length', 0))
                body = self.rfile.read(content_len)
                data = json.loads(body.decode('utf-8'))
                id_docente = data.get('id_docente')

                if not id_docente or int(id_docente) in (1, 2):
                    self._send_json(400, {"error": "No se pueden eliminar las cuentas principales"})
                    return

                conn = get_db_connection()
                try:
                    with conn.cursor() as cur:
                        cur.execute("UPDATE docentes SET activo = 0 WHERE id_docente = %s", (id_docente,))
                    conn.commit()
                    self._send_json(200, {"success": True, "mensaje": "Docente desactivado"})
                finally:
                    conn.close()
            except Exception as e:
                self._send_json(500, {"error": str(e)})
        elif parsed_path == '/api/incidencias/crear':
            try:
                content_len = int(self.headers.get('Content-Length', 0))
                body = self.rfile.read(content_len)
                data = json.loads(body.decode('utf-8'))
                aid = data.get('id_alumno')
                fecha_hora = data.get('fecha_hora')
                tipo = data.get('tipo', 'observacion')
                materia = data.get('materia_momento', '')
                desc = data.get('descripcion', '')
                acuerdo = data.get('compromiso_acuerdo', '')
                registrado = data.get('registrado_por', 'Profra. Claudia Chavarría')

                conn = get_db_connection()
                try:
                    with conn.cursor() as cur:
                        cur.execute("""
                            INSERT INTO incidencias_alumno (id_alumno, fecha_hora, tipo, materia_momento, descripcion, compromiso_acuerdo, registrado_por)
                            VALUES (%s, %s, %s, %s, %s, %s, %s)
                        """, (aid, fecha_hora, tipo, materia, desc, acuerdo, registrado))
                        new_id = cur.lastrowid
                    conn.commit()
                    self._send_json(200, {
                        "success": True,
                        "incidencia": {
                            "id_incidencia": new_id,
                            "id_alumno": aid,
                            "fecha_hora": fecha_hora,
                            "tipo": tipo,
                            "materia_momento": materia,
                            "descripcion": desc,
                            "compromiso_acuerdo": acuerdo,
                            "registrado_por": registrado
                        }
                    })
                finally:
                    conn.close()
            except Exception as e:
                self._send_json(500, {"error": str(e)})

        elif parsed_path == '/api/incidencias/eliminar':
            try:
                content_len = int(self.headers.get('Content-Length', 0))
                body = self.rfile.read(content_len)
                data = json.loads(body.decode('utf-8'))
                iid = data.get('id_incidencia')

                conn = get_db_connection()
                try:
                    with conn.cursor() as cur:
                        cur.execute("DELETE FROM incidencias_alumno WHERE id_incidencia = %s", (iid,))
                    conn.commit()
                    self._send_json(200, {"success": True})
                finally:
                    conn.close()
            except Exception as e:
                self._send_json(500, {"error": str(e)})

        elif parsed_path == '/api/asistencias/guardar':
            try:
                content_len = int(self.headers.get('Content-Length', 0))
                body = self.rfile.read(content_len)
                data = json.loads(body.decode('utf-8'))
                fecha = data.get('fecha')
                registrado_por = data.get('registrado_por', 'Docente')
                items = data.get('asistencias', [])

                if not fecha:
                    self._send_json(400, {"error": "La fecha es obligatoria"})
                    return

                conn = get_db_connection()
                try:
                    with conn.cursor() as cur:
                        for it in items:
                            aid = it.get('id_alumno')
                            estado = it.get('estado', 'PRESENTE')
                            motivo = it.get('motivo_justificante', None)
                            if not aid:
                                continue
                            cur.execute("""
                                INSERT INTO asistencias (id_alumno, fecha, estado, motivo_justificante, registrado_por)
                                VALUES (%s, %s, %s, %s, %s)
                                ON DUPLICATE KEY UPDATE
                                    estado = VALUES(estado),
                                    motivo_justificante = VALUES(motivo_justificante),
                                    registrado_por = VALUES(registrado_por)
                            """, (aid, fecha, estado, motivo, registrado_por))
                    conn.commit()
                    self._send_json(200, {"success": True, "mensaje": "Asistencias guardadas exitosamente"})
                finally:
                    conn.close()
            except Exception as e:
                self._send_json(500, {"error": str(e)})

        elif parsed_path == '/api/asistencias/justificante':
            try:
                content_len = int(self.headers.get('Content-Length', 0))
                body = self.rfile.read(content_len)
                data = json.loads(body.decode('utf-8'))
                aid = data.get('id_alumno')
                fecha = data.get('fecha')
                motivo = data.get('motivo_justificante', '').strip()
                registrado_por = data.get('registrado_por', 'Docente')

                if not aid or not fecha or not motivo:
                    self._send_json(400, {"error": "Se requiere alumno, fecha y motivo del justificante"})
                    return

                conn = get_db_connection()
                try:
                    with conn.cursor() as cur:
                        cur.execute("""
                            INSERT INTO asistencias (id_alumno, fecha, estado, motivo_justificante, registrado_por)
                            VALUES (%s, %s, 'JUSTIFICADO', %s, %s)
                            ON DUPLICATE KEY UPDATE
                                estado = 'JUSTIFICADO',
                                motivo_justificante = VALUES(motivo_justificante),
                                registrado_por = VALUES(registrado_por)
                        """, (aid, fecha, motivo, registrado_por))
                    conn.commit()
                    self._send_json(200, {
                        "success": True,
                        "mensaje": "Justificante registrado con éxito",
                        "id_alumno": aid,
                        "fecha": fecha,
                        "estado": "JUSTIFICADO",
                        "motivo_justificante": motivo
                    })
                finally:
                    conn.close()
            except Exception as e:
                self._send_json(500, {"error": str(e)})

        elif parsed_path == '/api/guardar':
            try:
                content_len = int(self.headers.get('Content-Length', 0))
                body = self.rfile.read(content_len)
                data = json.loads(body.decode('utf-8'))

                conn = get_db_connection()
                try:
                    with conn.cursor() as cur:
                        school = data.get('schoolConfig', {})
                        target_grupo_id = 1
                        if school and school.get('id_grupo'):
                            try:
                                target_grupo_id = int(school.get('id_grupo'))
                            except ValueError:
                                target_grupo_id = 1

                        if school:
                            cur.execute("""
                                UPDATE escuelas SET 
                                  nombre_oficial = %s, tipo_institucion = %s, cct = %s, 
                                  zona_escolar = %s, region = %s, telefono = %s, direccion_oficial = %s 
                                WHERE id_escuela = 1
                            """, (
                                school.get('schoolName'), school.get('schoolType'), school.get('cct'),
                                school.get('zone'), school.get('region'), school.get('phone'), school.get('address')
                            ))

                            id_docente_target = school.get('id_docente')
                            if school.get('teacher') and id_docente_target:
                                cur.execute("UPDATE docentes SET nombre_completo = %s WHERE id_docente = %s", (school.get('teacher'), id_docente_target))

                            grp_str = school.get('group', '6° A')
                            grado, seccion = '6', 'A'
                            if '°' in grp_str:
                                p = grp_str.split('°', 1)
                                grado, seccion = p[0].strip(), p[1].strip()
                            elif len(grp_str) >= 2:
                                grado, seccion = grp_str[0], grp_str[1:].strip()

                            cur.execute("""
                                UPDATE grupos SET grado = %s, seccion = %s, ciclo_escolar = %s 
                                WHERE id_grupo = %s
                            """, (grado, seccion, school.get('cycle', '2026 - 2027'), target_grupo_id))

                        security = data.get('security')
                        if security and security.get('username'):
                            docente_id = school.get('id_docente', 1)
                            cur.execute("""
                                UPDATE docentes SET usuario = %s, password_pin = %s 
                                WHERE id_docente = %s
                            """, (security.get('username'), security.get('password', '2026'), docente_id))

                        students = data.get('students', [])
                        if students:
                            current_nos = [s['no'] for s in students]
                            format_strings = ','.join(['%s'] * len(current_nos))
                            cur.execute(f"DELETE FROM alumnos WHERE id_grupo = %s AND numero_lista NOT IN ({format_strings})", (target_grupo_id, *current_nos))
                        for s in students:
                            cur.execute("SELECT id_alumno FROM alumnos WHERE id_grupo = %s AND numero_lista = %s", (target_grupo_id, s['no']))
                            row = cur.fetchone()
                            if row:
                                aid = row['id_alumno']
                                cur.execute("UPDATE alumnos SET nombre_completo = %s, genero = %s, notas_observaciones = %s WHERE id_alumno = %s",
                                            (s['name'], s['gender'], s.get('notes', ''), aid))
                            else:
                                cur.execute("INSERT INTO alumnos (id_grupo, numero_lista, nombre_completo, genero, notas_observaciones) VALUES (%s, %s, %s, %s, %s)",
                                            (target_grupo_id, s['no'], s['name'], s['gender'], s.get('notes', '')))
                                aid = cur.lastrowid

                            grades = s.get('grades', {})
                            for period, g in grades.items():
                                vals = [g.get('lenguajes'), g.get('saberes'), g.get('etica'), g.get('humano')]
                                num_vals = [v for v in vals if v is not None]
                                prom = round(sum(num_vals) / len(num_vals), 1) if num_vals else None

                                cur.execute("""
                                    INSERT INTO calificaciones_periodo 
                                      (id_alumno, periodo, lenguajes, saberes_pensamiento, etica_naturaleza, de_lo_humano, promedio_periodo)
                                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                                    ON DUPLICATE KEY UPDATE 
                                      lenguajes = VALUES(lenguajes),
                                      saberes_pensamiento = VALUES(saberes_pensamiento),
                                      etica_naturaleza = VALUES(etica_naturaleza),
                                      de_lo_humano = VALUES(de_lo_humano),
                                      promedio_periodo = VALUES(promedio_periodo)
                                """, (aid, period, g.get('lenguajes'), g.get('saberes'), g.get('etica'), g.get('humano'), prom))

                            weighted = s.get('weighted', {})
                            for period, w in weighted.items():
                                cur.execute("""
                                    INSERT INTO ponderaciones_periodo 
                                      (id_alumno, periodo, examen, tareas, trabajos, muestreos, proyectos, participacion, disciplina)
                                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                                    ON DUPLICATE KEY UPDATE 
                                      examen = VALUES(examen),
                                      tareas = VALUES(tareas),
                                      trabajos = VALUES(trabajos),
                                      muestreos = VALUES(muestreos),
                                      proyectos = VALUES(proyectos),
                                      participacion = VALUES(participacion),
                                      disciplina = VALUES(disciplina)
                                """, (aid, period, w.get('examen'), w.get('tareas'), w.get('trabajos'), w.get('muestreos'),
                                      w.get('proyectos'), w.get('participacion'), w.get('disciplina')))

                    conn.commit()
                    self._send_json(200, {"success": True, "mensaje": "Guardado correctamente en MySQL"})
                except Exception as e:
                    conn.rollback()
                    self._send_json(500, {"error": str(e)})
                finally:
                    conn.close()
            except Exception as e:
                self._send_json(500, {"error": str(e)})
        else:
            self._send_json(404, {"error": "Ruta no encontrada"})

    def _send_json(self, code, data):
        self.send_response(code)
        self._send_cors_headers()
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        self.end_headers()
        self.wfile.write(json.dumps(data, ensure_ascii=False, default=str).encode('utf-8'))

    def log_message(self, format, *args):
        # Silenciar logs para que no saturen la consola
        pass

def run():
    server_address = ('', PORT)
    httpd = HTTPServer(server_address, SicepHandler)
    print(f">> Servidor Python SICEP activo en http://localhost:{PORT}")
    print(f">> Conectado a MySQL ({DB_HOST}:{DB_PORT}) - Base de datos: {DB_NAME}")
    httpd.serve_forever()

if __name__ == '__main__':
    run()
