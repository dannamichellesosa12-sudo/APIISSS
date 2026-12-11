const selectRaza = document.getElementById('select-raza');
const selectCantidad = document.getElementById('select-cantidad');
const btnCargar = document.getElementById('btn-cargar');
const gridPerros = document.getElementById('grid-perros');
const estadoCarga = document.getElementById('estado-carga');

async function cargarRazas() {
    try {
        const res = await fetch('https://dog.ceo/api/breeds/list/all');
        const data = await res.json();
        if (data.status === 'success') {
            Object.keys(data.message).forEach((raza) => {
                const option = document.createElement('option');
                option.value = raza;
                option.textContent = raza;
                selectRaza.appendChild(option);
            });
        }
    } catch (err) {
        estadoCarga.textContent = 'No se pudo cargar la lista de razas.';
    }
}

async function cargarPerros() {
    const raza = selectRaza.value;
    const cantidad = selectCantidad.value;
    estadoCarga.textContent = 'Cargando perritos...';
    gridPerros.innerHTML = '';

    const url = raza
        ? `https://dog.ceo/api/breed/${encodeURIComponent(raza)}/images/random/${cantidad}`
        : `https://dog.ceo/api/breeds/image/random/${cantidad}`;

    try {
        const res = await fetch(url);
        const data = await res.json();

        if (data.status !== 'success' || !Array.isArray(data.message)) {
            estadoCarga.textContent = 'No se pudieron obtener imágenes.';
            return;
        }

        estadoCarga.textContent = '';
        data.message.forEach((imgUrl) => {
            const partes = imgUrl.split('/');
            const indiceBreeds = partes.indexOf('breeds');
            const etiquetaRaza = indiceBreeds !== -1 && partes[indiceBreeds + 1]
                ? partes[indiceBreeds + 1].replace('-', ' ')
                : (raza || 'Perro');

            const tarjeta = document.createElement('div');
            tarjeta.className = 'tarjeta';
            tarjeta.innerHTML = `
                <img src="${imgUrl}" alt="${etiquetaRaza}">
                <div class="tarjeta-pie">${etiquetaRaza}</div>
            `;
            gridPerros.appendChild(tarjeta);
        });
    } catch (err) {
        estadoCarga.textContent = 'Error al conectar con DogAPI.';
    }
}

btnCargar.addEventListener('click', cargarPerros);
selectRaza.addEventListener('change', cargarPerros);

cargarRazas().then(cargarPerros);