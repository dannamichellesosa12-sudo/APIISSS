const inputBuscar = document.getElementById('input-buscar');
const btnBuscar = document.getElementById('btn-buscar');
const btnAleatoria = document.getElementById('btn-aleatoria');
const gridRecetas = document.getElementById('grid-recetas');
const estadoCarga = document.getElementById('estado-carga');
const modalReceta = document.getElementById('modal-receta');
const btnCerrarModal = document.getElementById('btn-cerrar-modal');
const detalleReceta = document.getElementById('detalle-receta');

async function buscarRecetas(termino = 'chicken') {
    estadoCarga.textContent = 'Buscando recetas...';
    gridRecetas.innerHTML = '';

    try {
        const res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(termino)}`);
        const data = await res.json();

        if (!data.meals) {
            estadoCarga.textContent = 'No se encontraron recetas. Prueba con otro término en inglés.';
            return;
        }

        estadoCarga.textContent = '';
        renderizarRecetas(data.meals);
    } catch (err) {
        estadoCarga.textContent = 'Error al conectar con la API de recetas.';
    }
}

async function recetaAleatoria() {
    estadoCarga.textContent = 'Obteniendo receta aleatoria...';
    gridRecetas.innerHTML = '';

    try {
        const res = await fetch('https://www.themealdb.com/api/json/v1/1/random.php');
        const data = await res.json();
        estadoCarga.textContent = '';
        if (data.meals) {
            renderizarRecetas(data.meals);
        }
    } catch (err) {
        estadoCarga.textContent = 'Error al obtener receta aleatoria.';
    }
}

function renderizarRecetas(meals) {
    gridRecetas.innerHTML = '';
    meals.forEach((meal) => {
        const tarjeta = document.createElement('div');
        tarjeta.className = 'tarjeta';
        tarjeta.innerHTML = `
            <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
            <div class="tarjeta-cuerpo">
                <div>
                    <h2>${meal.strMeal}</h2>
                    <p>Categoría: ${meal.strCategory || 'N/A'} | Origen: ${meal.strArea || 'N/A'}</p>
                </div>
                <button class="btn-ver" data-id="${meal.idMeal}">Ver receta</button>
            </div>
        `;
        tarjeta.querySelector('.btn-ver').addEventListener('click', () => abrirDetalle(meal.idMeal));
        gridRecetas.appendChild(tarjeta);
    });
}

async function abrirDetalle(id) {
    try {
        const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
        const data = await res.json();
        if (!data.meals || !data.meals[0]) return;

        const meal = data.meals[0];
        const ingredientes = [];
        for (let i = 1; i <= 20; i++) {
            const ing = meal[`strIngredient${i}`];
            const med = meal[`strMeasure${i}`];
            if (ing && ing.trim()) {
                ingredientes.push(`<li>${med ? med.trim() + ' ' : ''}${ing.trim()}</li>`);
            }
        }

        detalleReceta.innerHTML = `
            <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
            <h2>${meal.strMeal}</h2>
            <p><strong>Categoría:</strong> ${meal.strCategory} | <strong>Origen:</strong> ${meal.strArea}</p>
            <h3>Ingredientes</h3>
            <ul>${ingredientes.join('')}</ul>
            <h3>Instrucciones</h3>
            <p>${meal.strInstructions}</p>
        `;
        modalReceta.classList.remove('oculto');
    } catch (err) {
        estadoCarga.textContent = 'No se pudo cargar el detalle de la receta.';
    }
}

btnBuscar.addEventListener('click', () => {
    const q = inputBuscar.value.trim();
    buscarRecetas(q || 'chicken');
});

inputBuscar.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const q = inputBuscar.value.trim();
        buscarRecetas(q || 'chicken');
    }
});

btnAleatoria.addEventListener('click', recetaAleatoria);

btnCerrarModal.addEventListener('click', () => {
    modalReceta.classList.add('oculto');
});

modalReceta.addEventListener('click', (e) => {
    if (e.target === modalReceta) {
        modalReceta.classList.add('oculto');
    }
});

buscarRecetas('chicken');