document.addEventListener("DOMContentLoaded", () => {

    const servidor = "http://127.0.0.1:5000";

    document.addEventListener("submit", (event) => {
        event.preventDefault();
    });

    const botonAbrir = document.getElementById("ejecutar");
    const estado = document.getElementById("estado");

    const botonBuscar = document.getElementById("buscar");
    const usuario = document.getElementById("usuario");
    const estadoBusqueda = document.getElementById("estado-busqueda");

    const archivo = document.getElementById("archivo-publicacion");
    const descripcion = document.getElementById("descripcion");

    const botonPreparar = document.getElementById("preparar-publicacion");
    const confirmacion = document.getElementById("confirmacion-publicacion");
    const resumen = document.getElementById("resumen-publicacion");

    const botonConfirmar = document.getElementById("confirmar-publicacion");
    const botonCancelar = document.getElementById("cancelar-publicacion");
    const estadoPublicacion = document.getElementById("estado-publicacion");

    const botones = [
        botonAbrir,
        botonBuscar,
        botonPreparar,
        botonConfirmar,
        botonCancelar
    ];

    botones.forEach((boton) => {
        if (boton) boton.type = "button";
    });

    if (!botonAbrir || !botonBuscar || !archivo ||
        !descripcion || !botonPreparar || !confirmacion ||
        !resumen || !botonConfirmar || !botonCancelar) {
        console.error("Faltan elementos del HTML.");
        return;
    }

    botonAbrir.addEventListener("click", async (event) => {
        event.preventDefault();
        estado.textContent = "Abriendo Instagram...";

        try {
            const respuesta = await fetch(servidor + "/abrir-chrome", {
                method: "POST"
            });

            const datos = await respuesta.json();
            estado.textContent = datos.mensaje;
        } catch (error) {
            estado.textContent = "No se pudo conectar con Python.";
        }
    });

    botonBuscar.addEventListener("click", async (event) => {
        event.preventDefault();

        const nombre = usuario.value.trim();

        if (!nombre) {
            estadoBusqueda.textContent = "Escribe un usuario.";
            return;
        }

        estadoBusqueda.textContent = "Buscando perfil...";

        try {
            const respuesta = await fetch(servidor + "/buscar-perfil", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ usuario: nombre })
            });

            const datos = await respuesta.json();
            estadoBusqueda.textContent = datos.mensaje;
        } catch (error) {
            estadoBusqueda.textContent = "No se pudo conectar con Python.";
        }
    });

    archivo.addEventListener("change", () => {
        const contenido = archivo.files[0];

        if (contenido) {
            estadoPublicacion.textContent =
                "Archivo seleccionado: " + contenido.name;
        }
    });

    botonPreparar.addEventListener("click", (event) => {
        event.preventDefault();

        const contenido = archivo.files[0];

        if (!contenido) {
            estadoPublicacion.textContent = "Selecciona una foto o video.";
            return;
        }

        if (!contenido.type.startsWith("image/") &&
            !contenido.type.startsWith("video/")) {
            estadoPublicacion.textContent = "Archivo no válido.";
            return;
        }

        if (contenido.size > 50 * 1024 * 1024) {
            estadoPublicacion.textContent = "El archivo supera los 50 MB.";
            return;
        }

        resumen.textContent =
            "Archivo: " + contenido.name +
            " | Descripción: " +
            (descripcion.value.trim() || "Sin descripción");

        confirmacion.hidden = false;
        estadoPublicacion.textContent = "Archivo seleccionado correctamente.";
    });

    botonCancelar.addEventListener("click", (event) => {
        event.preventDefault();
        confirmacion.hidden = true;
        estadoPublicacion.textContent = "Operación cancelada.";
    });

    botonConfirmar.addEventListener("click", async (event) => {
        event.preventDefault();

        const contenido = archivo.files[0];

        if (!contenido) {
            estadoPublicacion.textContent = "Selecciona un archivo primero.";
            return;
        }

        const datos = new FormData();
        datos.append("archivo", contenido);
        datos.append("descripcion", descripcion.value.trim());

        botonConfirmar.disabled = true;
        botonPreparar.disabled = true;

        estadoPublicacion.textContent = "Preparando recorrido en Instagram...";

        try {
            const respuesta = await fetch(servidor + "/publicar", {
                method: "POST",
                body: datos
            });

            const resultado = await respuesta.json();
            estadoPublicacion.textContent = resultado.mensaje;

            if (respuesta.ok) {
                confirmacion.hidden = true;
            }
        } catch (error) {
            estadoPublicacion.textContent = "No se pudo conectar con Python.";
        } finally {
            botonConfirmar.disabled = false;
            botonPreparar.disabled = false;
        }
    });

});