const API_KEY = '47aa65e3566995eb0cf96d1a782eae66';

const inputCiudad = document.getElementById('input-ciudad');
const btnBuscar = document.getElementById('btn-buscar');
const btnUbicacion = document.getElementById('btn-ubicacion');
const panelClima = document.getElementById('panel-clima');
const mensajeEstado = document.getElementById('mensaje-estado');

const nombreLugar = document.getElementById('nombre-lugar');
const descripcionClima = document.getElementById('descripcion-clima');
const iconoClima = document.getElementById('icono-clima');
const tempActual = document.getElementById('temp-actual');
const humedad = document.getElementById('humedad');
const viento = document.getElementById('viento');
const presion = document.getElementById('presion');
const contenedorHoras = document.getElementById('contenedor-horas');
const contenedorSemana = document.getElementById('contenedor-semana');

btnBuscar.addEventListener('click', () => {
    const ciudad = inputCiudad.value.trim();
    if (ciudad) {
        buscarPorNombre(ciudad);
    }
});

inputCiudad.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const ciudad = inputCiudad.value.trim();
        if (ciudad) {
            buscarPorNombre(ciudad);
        }
    }
});

btnUbicacion.addEventListener('click', () => {
    if (navigator.geolocation) {
        mostrarMensaje('Obteniendo tu ubicación exacta...');
        navigator.geolocation.getCurrentPosition(
            (posicion) => {
                const lat = posicion.coords.latitude;
                const lon = posicion.coords.longitude;
                buscarPorCoordenadas(lat, lon);
            },
            () => {
                mostrarMensaje('No se pudo acceder a tu ubicación. Verifica los permisos.');
            }
        );
    } else {
        mostrarMensaje('Tu navegador no soporta geolocalización.');
    }
});

function mostrarMensaje(texto) {
    panelClima.classList.add('oculto');
    mensajeEstado.textContent = texto;
    mensajeEstado.classList.remove('oculto');
}

async function buscarPorNombre(ciudad) {
    mostrarMensaje('Buscando ciudad...');
    try {
        const urlGeo = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(ciudad)}&limit=1&appid=${API_KEY}`;
        const respuesta = await fetch(urlGeo);
        const datos = await respuesta.json();

        if (datos.length === 0) {
            mostrarMensaje('No se encontró esa ciudad. Intenta con otra.');
            return;
        }

        const { lat, lon, name, state, country } = datos[0];
        obtenerDatosClima(lat, lon, name, state, country);
    } catch (error) {
        mostrarMensaje('Error de conexión al buscar la ciudad.');
    }
}

async function buscarPorCoordenadas(lat, lon) {
    try {
        const urlClimaDirecto = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&lang=es&appid=${API_KEY}`;
        const respClima = await fetch(urlClimaDirecto);
        const datosClima = await respClima.json();

        const name = datosClima.name || 'Mi Ubicación';
        const country = datosClima.sys?.country || '';
        const state = ''; 

        obtenerDatosClima(lat, lon, name, state, country);
    } catch (error) {
        buscarPorNombre('Mexico');
    }
}

async function obtenerDatosClima(lat, lon, name, state, country) {
    mostrarMensaje('Cargando pronóstico...');
    try {
        const urlClima = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&lang=es&appid=${API_KEY}`;
        const respuesta = await fetch(urlClima);
        const datos = await respuesta.json();

        if (datos.cod !== '200') {
            mostrarMensaje('Error al obtener los datos del clima.');
            return;
        }

        mostrarInformacion(datos, name, state, country);
    } catch (error) {
        mostrarMensaje('Error de conexión con el servicio del clima.');
    }
}

function mostrarInformacion(datos, name, state, country) {
    const actual = datos.list[0];
    const ubicacionTexto = state ? `${name}, ${state}, ${country}` : `${name}, ${country}`;
    
    nombreLugar.textContent = ubicacionTexto;
    descripcionClima.textContent = actual.weather[0].description;
    tempActual.textContent = `${Math.round(actual.main.temp)}°C`;
    humedad.textContent = `${actual.main.humidity}%`;
    viento.textContent = `${Math.round(actual.wind.speed * 3.6)} km/h`;
    presion.textContent = `${actual.main.pressure} hPa`;

    let iconCode = actual.weather[0].icon;
    if (iconCode === '01n' && new Date().getHours() > 6 && new Date().getHours() < 20) {
        iconCode = '01d';
    }
    
    iconoClima.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

    actualizarEstiloClima(iconCode);

    contenedorHoras.innerHTML = '';
    for (let i = 0; i < 8; i++) {
        const item = datos.list[i];
        const horaTexto = new Date(item.dt * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const tarjeta = document.createElement('div');
        tarjeta.className = 'tarjeta-hora';
        tarjeta.innerHTML = `
            <span>${horaTexto}</span>
            <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png" alt="icono">
            <strong>${Math.round(item.main.temp)}°C</strong>
        `;
        contenedorHoras.appendChild(tarjeta);
    }

    contenedorSemana.innerHTML = '';
    const diasUnicos = {};
    datos.list.forEach(item => {
        const fecha = item.dt_txt.split(' ')[0];
        if (!diasUnicos[fecha]) {
            diasUnicos[fecha] = item;
        }
    });

    Object.values(diasUnicos).slice(0, 5).forEach(item => {
        const fechaObj = new Date(item.dt * 1000);
        const nombreDia = fechaObj.toLocaleDateString('es-ES', { weekday: 'long' });
        const fila = document.createElement('div');
        fila.className = 'fila-dia';
        fila.innerHTML = `
            <div class="fila-dia-info">
                <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png" alt="icono">
                <span style="text-transform: capitalize;">${nombreDia}</span>
            </div>
            <strong>${Math.round(item.main.temp)}°C</strong>
        `;
        contenedorSemana.appendChild(fila);
    });

    mensajeEstado.classList.add('oculto');
    panelClima.classList.remove('oculto');
}

function actualizarEstiloClima(iconCode) {
    document.body.className = '';
    if (iconCode.includes('n')) {
        document.body.classList.add('clima-noche');
    } else if (iconCode.startsWith('01') || iconCode.startsWith('02')) {
        document.body.classList.add('clima-soleado');
    } else if (iconCode.startsWith('03') || iconCode.startsWith('04')) {
        document.body.classList.add('clima-nublado');
    } else if (iconCode.startsWith('09') || iconCode.startsWith('10') || iconCode.startsWith('11')) {
        document.body.classList.add('clima-lluvia');
    }
}