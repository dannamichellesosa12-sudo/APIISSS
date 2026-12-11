from flask import Flask, request, jsonify
from flask_cors import CORS
from playwright.sync_api import sync_playwright
import os
import re
import uuid

app = Flask(__name__)
CORS(app)

app.config["MAX_CONTENT_LENGTH"] = 50 * 1024 * 1024

contexto_chrome = None
playwright_control = None

CARPETA = os.path.dirname(os.path.abspath(__file__))
PERFIL = os.path.join(CARPETA, "perfil_chrome_bot")
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
TEMPORAL = os.path.join(CARPETA, "publicaciones_temporales")


def obtener_pagina():
    global contexto_chrome, playwright_control

    if contexto_chrome is not None:
        try:
            for pagina in contexto_chrome.pages:
                if not pagina.is_closed():
                    return pagina

            return contexto_chrome.new_page()
        except Exception:
            contexto_chrome = None

    if playwright_control is None:
        playwright_control = sync_playwright().start()

    contexto_chrome = playwright_control.chromium.launch_persistent_context(
        user_data_dir=PERFIL,
        executable_path=CHROME,
        headless=False
    )

    if contexto_chrome.pages:
        return contexto_chrome.pages[0]

    return contexto_chrome.new_page()


def pulsar_opcion(pagina, nombre, timeout=12000):
    opciones = [
        pagina.get_by_role(
            "button",
            name=re.compile(nombre, re.IGNORECASE)
        ),
        pagina.get_by_role(
            "link",
            name=re.compile(nombre, re.IGNORECASE)
        ),
        pagina.get_by_text(
            re.compile(nombre, re.IGNORECASE),
            exact=True
        )
    ]

    for opcion in opciones:
        try:
            elemento = opcion.first
            elemento.wait_for(state="visible", timeout=timeout)
            elemento.click(timeout=timeout)
            return True
        except Exception:
            pass

    return False


@app.route("/abrir-chrome", methods=["POST"])
def abrir_chrome():
    try:
        pagina = obtener_pagina()

        pagina.goto(
            "https://www.instagram.com/",
            wait_until="domcontentloaded",
            timeout=60000
        )

        return jsonify({"mensaje": "Instagram está abierto."})

    except Exception as error:
        return jsonify({"mensaje": str(error)}), 500


@app.route("/buscar-perfil", methods=["POST"])
def buscar_perfil():
    datos = request.get_json(silent=True) or {}
    usuario = datos.get("usuario", "").strip().lstrip("@")

    if not re.fullmatch(r"[A-Za-z0-9._]+", usuario):
        return jsonify({"mensaje": "Nombre de usuario no válido."}), 400

    try:
        pagina = obtener_pagina()

        pagina.goto(
            f"https://www.instagram.com/{usuario}/",
            wait_until="domcontentloaded",
            timeout=60000
        )

        return jsonify({
            "mensaje": f"Perfil de @{usuario} abierto."
        })

    except Exception as error:
        return jsonify({"mensaje": str(error)}), 500


@app.route("/publicar", methods=["POST"])
def publicar():
    archivo = request.files.get("archivo")
    descripcion = request.form.get("descripcion", "").strip()

    if not archivo or not archivo.filename:
        return jsonify({"mensaje": "Selecciona una foto o video."}), 400

    tipo = archivo.mimetype or ""

    if not (tipo.startswith("image/") or tipo.startswith("video/")):
        return jsonify({"mensaje": "Archivo no válido."}), 400

    os.makedirs(TEMPORAL, exist_ok=True)

    extension = os.path.splitext(archivo.filename)[1]
    ruta = os.path.join(TEMPORAL, str(uuid.uuid4()) + extension)

    try:
        archivo.save(ruta)

        pagina = obtener_pagina()

        if "instagram.com" not in pagina.url:
            pagina.goto(
                "https://www.instagram.com/",
                wait_until="domcontentloaded",
                timeout=60000
            )

        pagina.bring_to_front()
        pagina.wait_for_timeout(2000)

        if "login" in pagina.url:
            return jsonify({
                "mensaje": "Inicia sesión en Instagram y vuelve a intentarlo."
            }), 401

        if not pulsar_opcion(pagina, "Crear"):
            return jsonify({
                "mensaje": "No encontré Crear. Revisa que estés en el inicio de Instagram."
            }), 500

        pagina.wait_for_timeout(1500)

        if not pulsar_opcion(pagina, "Seleccionar del ordenador"):
            return jsonify({
                "mensaje": "No encontré Seleccionar del ordenador."
            }), 500

        pagina.wait_for_timeout(1000)

        selectores = pagina.locator('input[type="file"]')

        if selectores.count() == 0:
            return jsonify({
                "mensaje": "No apareció el selector de archivos."
            }), 500

        selectores.first.set_input_files(ruta)

        pagina.wait_for_timeout(3500)

        if not pulsar_opcion(pagina, "Siguiente"):
            return jsonify({
                "mensaje": "No encontré Siguiente en la pantalla de recorte."
            }), 500

        pagina.wait_for_timeout(2500)

        if not pulsar_opcion(pagina, "Siguiente"):
            return jsonify({
                "mensaje": "No encontré Siguiente en la pantalla de edición."
            }), 500

        pagina.wait_for_timeout(3000)

        campo = pagina.locator(
            'textarea[placeholder*="descripción" i]'
        )

        if campo.count() == 0:
            campo = pagina.get_by_role(
                "textbox",
                name=re.compile("descripción", re.IGNORECASE)
            )

        if campo.count() == 0:
            campo = pagina.locator('[contenteditable="true"]').first

        campo.first.fill(descripcion, timeout=15000)

        pagina.wait_for_timeout(1500)

        pagina.screenshot(
            path=os.path.join(CARPETA, "vista_previa_publicacion.png")
        )

        return jsonify({
            "mensaje": "¡Listo! Chrome llegó a la pantalla final. Revisa tu publicación. No se ha compartido nada."
        })

    except Exception as error:
        try:
            pagina.screenshot(
                path=os.path.join(CARPETA, "error_instagram.png")
            )
        except Exception:
            pass

        return jsonify({
            "mensaje": "Error durante el recorrido: " + str(error)
        }), 500

    finally:
        if os.path.exists(ruta):
            try:
                os.remove(ruta)
            except Exception:
                pass


@app.errorhandler(413)
def archivo_grande(error):
    return jsonify({"mensaje": "El archivo supera los 50 MB."}), 413


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False,
        use_reloader=False,
        threaded=False
    )