// Estado global de la aplicación
let state = {
    metasActivas: [],
    metasCompletadas: [],
    comprasPendientes: [],
    comprasCompletadas: []
};

// Cargar estado inicial desde localStorage
function loadState() {
    const savedState = localStorage.getItem('schopenhauer_state');
    if (savedState) {
        try {
            state = JSON.parse(savedState);
            // Asegurar que todas las listas existan en el objeto cargado
            state.metasActivas = state.metasActivas || [];
            state.metasCompletadas = state.metasCompletadas || [];
            state.comprasPendientes = state.comprasPendientes || [];
            state.comprasCompletadas = state.comprasCompletadas || [];
        } catch (e) {
            console.error("Error cargando el estado de localStorage", e);
        }
    }
}

// Guardar estado actual en localStorage y actualizar la interfaz
function saveAndRender() {
    localStorage.setItem('schopenhauer_state', JSON.stringify(state));
    render();
}

// Actualizar los contadores en las cabeceras
function updateCounters() {
    document.getElementById('meta-activa-count').textContent = state.metasActivas.length;
    document.getElementById('meta-completa-count').textContent = state.metasCompletadas.length;
    document.getElementById('compra-pendiente-count').textContent = state.comprasPendientes.length;
    document.getElementById('compra-completa-count').textContent = state.comprasCompletadas.length;
}

// Ajustar el comportamiento del péndulo de acuerdo a la filosofía
function updatePhilosophyPendulum() {
    const activeCount = state.metasActivas.length + state.comprasPendientes.length;
    const completedCount = state.metasCompletadas.length + state.comprasCompletadas.length;
    
    const pendulumArm = document.getElementById('pendulum-arm');
    const indDeseo = document.getElementById('ind-deseo');
    const indTedio = document.getElementById('ind-tedio');
    
    if (!pendulumArm) return;

    // Resetear clases y estilos
    pendulumArm.style.animationDuration = '4s';
    indDeseo.style.opacity = '0.15';
    indTedio.style.opacity = '0.15';
    
    if (activeCount === 0 && completedCount === 0) {
        // Estado vacío: oscilación normal
        pendulumArm.style.animationDuration = '4s';
    } else if (activeCount > completedCount) {
        // Muchos deseos activos = Alta tensión / Sufrimiento. Oscilación rápida.
        const speed = Math.max(1.8, 4 - (activeCount * 0.3));
        pendulumArm.style.animationDuration = `${speed}s`;
        indDeseo.style.opacity = '0.85';
        indDeseo.classList.add('animate-pulse');
        indTedio.classList.remove('animate-pulse');
    } else if (activeCount < completedCount) {
        // Deseos complacidos = Aburrimiento / Tedio. Oscilación lenta.
        const speed = Math.min(7.5, 4 + (completedCount * 0.4));
        pendulumArm.style.animationDuration = `${speed}s`;
        indTedio.style.opacity = '0.85';
        indTedio.classList.add('animate-pulse');
        indDeseo.classList.remove('animate-pulse');
    } else {
        // Empate: ciclo equilibrado
        pendulumArm.style.animationDuration = '4s';
        indDeseo.style.opacity = '0.4';
        indTedio.style.opacity = '0.4';
    }
}

// Formateador de moneda (Moneda local / dólares)
function formatPrice(value) {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(value);
}

// --- RENDERS DE COLUMNAS ---

// Renderizar Metas Activas (Columna 1)
function renderMetasActivas() {
    const container = document.getElementById('list-metas-activas');
    container.innerHTML = '';

    if (state.metasActivas.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-zinc-600 text-xs font-light italic">
                Sin metas activas. No hay deseos en este momento.
            </div>
        `;
        return;
    }

    state.metasActivas.forEach(meta => {
        const itemDiv = document.createElement('div');
        itemDiv.id = `meta-activa-${meta.id}`;
        itemDiv.className = 'glass-card border-l-2 border-rose-500 rounded-lg p-3 flex flex-col justify-between space-y-2 item-appear';
        
        itemDiv.innerHTML = `
            <div class="flex justify-between items-start space-x-2">
                <p class="text-sm font-light text-zinc-100 break-words flex-1 leading-relaxed" id="text-meta-${meta.id}">${escapeHTML(meta.text)}</p>
                <div class="flex items-center space-x-1 flex-shrink-0">
                    <button onclick="completarMeta('${meta.id}')" title="Completar Meta"
                        class="btn-action p-1 rounded hover:bg-emerald-500/10 text-zinc-500 hover:text-emerald-400">
                        <i data-lucide="check" class="h-4 w-4"></i>
                    </button>
                    <button onclick="habilitarEdicionMeta('${meta.id}')" title="Modificar"
                        class="btn-action p-1 rounded hover:bg-zinc-700 text-zinc-500 hover:text-zinc-200">
                        <i data-lucide="pencil" class="h-3.5 w-3.5"></i>
                    </button>
                    <button onclick="eliminarMetaActiva('${meta.id}')" title="Eliminar"
                        class="btn-action p-1 rounded hover:bg-rose-500/10 text-zinc-500 hover:text-rose-400">
                        <i data-lucide="trash" class="h-4 w-4"></i>
                    </button>
                </div>
            </div>
        `;
        container.appendChild(itemDiv);
    });
}

// Renderizar Metas Completadas (Columna 2)
function renderMetasCompletadas() {
    const container = document.getElementById('list-metas-completadas');
    container.innerHTML = '';

    if (state.metasCompletadas.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-zinc-600 text-xs font-light italic">
                El vacío de la satisfacción espera.
            </div>
        `;
        return;
    }

    state.metasCompletadas.forEach(meta => {
        const itemDiv = document.createElement('div');
        itemDiv.id = `meta-completa-${meta.id}`;
        itemDiv.className = 'glass-card border-l-2 border-emerald-500 bg-emerald-950/5 rounded-lg p-3 flex justify-between items-start space-x-2 item-appear';
        
        itemDiv.innerHTML = `
            <div class="flex-1">
                <p class="text-sm font-light text-zinc-400 line-through break-words leading-relaxed">${escapeHTML(meta.text)}</p>
                <span class="text-[9px] text-emerald-500/60 font-mono tracking-tighter">Satisfecho</span>
            </div>
            <button onclick="eliminarMetaCompletada('${meta.id}')" title="Eliminar definitivamente"
                class="btn-action p-1 rounded hover:bg-rose-500/10 text-zinc-500 hover:text-rose-400 flex-shrink-0">
                <i data-lucide="trash" class="h-4 w-4"></i>
            </button>
        `;
        container.appendChild(itemDiv);
    });
}

// Renderizar Cosas por Comprar (Columna 3)
function renderComprasPendientes() {
    const container = document.getElementById('list-compras-pendientes');
    container.innerHTML = '';

    if (state.comprasPendientes.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-zinc-600 text-xs font-light italic">
                Sin adquisiciones pendientes.
            </div>
        `;
        return;
    }

    state.comprasPendientes.forEach(compra => {
        const itemDiv = document.createElement('div');
        itemDiv.id = `compra-pendiente-${compra.id}`;
        itemDiv.className = 'glass-card border-l-2 border-amber-500 rounded-lg p-3 flex flex-col justify-between space-y-2 item-appear';
        
        itemDiv.innerHTML = `
            <div class="flex justify-between items-start space-x-2">
                <div class="flex-1">
                    <p class="text-sm font-medium text-zinc-100 break-words leading-snug" id="text-compra-${compra.id}">${escapeHTML(compra.nombre)}</p>
                    <div class="mt-1 flex items-center space-x-1 text-xs text-amber-400/90 font-mono">
                        <i data-lucide="tag" class="h-3 w-3"></i>
                        <span>${formatPrice(compra.minPrice)} - ${formatPrice(compra.maxPrice)}</span>
                    </div>
                </div>
                <div class="flex items-center space-x-1 flex-shrink-0">
                    <button onclick="completarCompra('${compra.id}')" title="Comprar"
                        class="btn-action p-1 rounded hover:bg-emerald-500/10 text-zinc-500 hover:text-emerald-400">
                        <i data-lucide="shopping-cart" class="h-4 w-4"></i>
                    </button>
                    <button onclick="habilitarEdicionCompra('${compra.id}')" title="Modificar"
                        class="btn-action p-1 rounded hover:bg-zinc-700 text-zinc-500 hover:text-zinc-200">
                        <i data-lucide="pencil" class="h-3.5 w-3.5"></i>
                    </button>
                    <button onclick="eliminarCompraPendiente('${compra.id}')" title="Eliminar"
                        class="btn-action p-1 rounded hover:bg-rose-500/10 text-zinc-500 hover:text-rose-400">
                        <i data-lucide="trash" class="h-4 w-4"></i>
                    </button>
                </div>
            </div>
        `;
        container.appendChild(itemDiv);
    });
}

// Renderizar Cosas Compradas (Columna 4)
function renderComprasCompletadas() {
    const container = document.getElementById('list-compras-completadas');
    container.innerHTML = '';

    if (state.comprasCompletadas.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-zinc-600 text-xs font-light italic">
                El tedio del consumo consumado.
            </div>
        `;
        return;
    }

    state.comprasCompletadas.forEach(compra => {
        const itemDiv = document.createElement('div');
        itemDiv.id = `compra-completa-${compra.id}`;
        itemDiv.className = 'glass-card border-l-2 border-emerald-500 bg-emerald-950/5 rounded-lg p-3 flex justify-between items-start space-x-2 item-appear';
        
        itemDiv.innerHTML = `
            <div class="flex-1">
                <p class="text-sm font-light text-zinc-400 line-through break-words leading-relaxed">${escapeHTML(compra.nombre)}</p>
                <div class="mt-1 flex items-center space-x-1 text-[10px] text-zinc-500 font-mono">
                    <i data-lucide="check" class="h-2.5 w-2.5 text-emerald-500"></i>
                    <span>Adquirido: ${formatPrice(compra.minPrice)} - ${formatPrice(compra.maxPrice)}</span>
                </div>
            </div>
            <button onclick="eliminarCompraCompletada('${compra.id}')" title="Eliminar definitivamente"
                class="btn-action p-1 rounded hover:bg-rose-500/10 text-zinc-500 hover:text-rose-400 flex-shrink-0">
                <i data-lucide="trash" class="h-4 w-4"></i>
            </button>
        `;
        container.appendChild(itemDiv);
    });
}

// Centralizar todos los renders
function render() {
    renderMetasActivas();
    renderMetasCompletadas();
    renderComprasPendientes();
    renderComprasCompletadas();
    updateCounters();
    updatePhilosophyPendulum();
    // Reinicializar los iconos dinámicos creados
    if (window.lucide) {
        lucide.createIcons();
    }
}


// --- OPERACIONES ---

// Animación helper antes de eliminar o cambiar de estado un elemento
function animateAction(elementId, callback) {
    const el = document.getElementById(elementId);
    if (el) {
        el.classList.remove('item-appear');
        el.classList.add('item-disappear');
        // Esperar a que termine la animación
        setTimeout(() => {
            callback();
        }, 280); // Ligeramente menor a 300ms de CSS para fluidez
    } else {
        callback();
    }
}

// 1. Metas Activas
function agregarMeta(text) {
    const cleanText = text.trim();
    if (!cleanText) return;

    state.metasActivas.push({
        id: Date.now().toString(),
        text: cleanText,
        timestamp: Date.now()
    });
    saveAndRender();
}

function eliminarMetaActiva(id) {
    animateAction(`meta-activa-${id}`, () => {
        state.metasActivas = state.metasActivas.filter(meta => meta.id !== id);
        saveAndRender();
    });
}

function completarMeta(id) {
    const meta = state.metasActivas.find(meta => meta.id === id);
    if (!meta) return;

    animateAction(`meta-activa-${id}`, () => {
        // Remover de activas
        state.metasActivas = state.metasActivas.filter(m => m.id !== id);
        // Añadir arriba de completadas
        state.metasCompletadas.unshift({
            ...meta,
            completedAt: Date.now()
        });
        saveAndRender();
    });
}

function habilitarEdicionMeta(id) {
    const meta = state.metasActivas.find(m => m.id === id);
    if (!meta) return;

    const card = document.getElementById(`meta-activa-${id}`);
    if (!card) return;

    card.classList.add('editing-card');
    card.innerHTML = `
        <div class="space-y-2">
            <label class="text-[10px] text-rose-400 font-semibold uppercase tracking-wider">Modificar Deseo</label>
            <input type="text" id="edit-meta-input-${id}" value="${escapeHTML(meta.text)}"
                class="w-full custom-input rounded-lg px-2 py-1.5 text-sm" required />
            <div class="flex justify-end space-x-1.5 pt-1">
                <button onclick="cancelarEdicionMeta()" 
                    class="btn-action px-2 py-1 text-xs rounded bg-zinc-800 text-zinc-300 hover:text-white flex items-center space-x-1">
                    <i data-lucide="x" class="h-3 w-3"></i>
                    <span>Cancelar</span>
                </button>
                <button onclick="guardarEdicionMeta('${id}')" 
                    class="btn-action px-2 py-1 text-xs rounded bg-rose-700 text-white flex items-center space-x-1 hover:bg-rose-600">
                    <i data-lucide="save" class="h-3 w-3"></i>
                    <span>Guardar</span>
                </button>
            </div>
        </div>
    `;
    lucide.createIcons();
}

function guardarEdicionMeta(id) {
    const input = document.getElementById(`edit-meta-input-${id}`);
    if (!input) return;

    const newText = input.value.trim();
    if (!newText) return;

    const meta = state.metasActivas.find(m => m.id === id);
    if (meta) {
        meta.text = newText;
        saveAndRender();
    }
}

function cancelarEdicionMeta() {
    renderMetasActivas();
    if (window.lucide) lucide.createIcons();
}

function eliminarMetaCompletada(id) {
    animateAction(`meta-completa-${id}`, () => {
        state.metasCompletadas = state.metasCompletadas.filter(meta => meta.id !== id);
        saveAndRender();
    });
}


// 2. Cosas Por Comprar
function agregarCompra(nombre, minPrice, maxPrice) {
    const cleanNombre = nombre.trim();
    const min = parseFloat(minPrice);
    const max = parseFloat(maxPrice);

    if (!cleanNombre || isNaN(min) || isNaN(max)) return;

    if (min > max) {
        // En lugar de alert, mostraremos un borde rojo temporal en los inputs
        const minInput = document.getElementById('input-compra-min');
        const maxInput = document.getElementById('input-compra-max');
        minInput.classList.add('border-rose-500', 'bg-rose-950/10');
        maxInput.classList.add('border-rose-500', 'bg-rose-950/10');
        
        setTimeout(() => {
            minInput.classList.remove('border-rose-500', 'bg-rose-950/10');
            maxInput.classList.remove('border-rose-500', 'bg-rose-950/10');
        }, 2000);
        return;
    }

    state.comprasPendientes.push({
        id: Date.now().toString(),
        nombre: cleanNombre,
        minPrice: min,
        maxPrice: max,
        timestamp: Date.now()
    });
    saveAndRender();
}

function eliminarCompraPendiente(id) {
    animateAction(`compra-pendiente-${id}`, () => {
        state.comprasPendientes = state.comprasPendientes.filter(c => c.id !== id);
        saveAndRender();
    });
}

function completarCompra(id) {
    const compra = state.comprasPendientes.find(c => c.id === id);
    if (!compra) return;

    animateAction(`compra-pendiente-${id}`, () => {
        state.comprasPendientes = state.comprasPendientes.filter(c => c.id !== id);
        state.comprasCompletadas.unshift({
            ...compra,
            completedAt: Date.now()
        });
        saveAndRender();
    });
}

function habilitarEdicionCompra(id) {
    const compra = state.comprasPendientes.find(c => c.id === id);
    if (!compra) return;

    const card = document.getElementById(`compra-pendiente-${id}`);
    if (!card) return;

    card.classList.add('editing-card');
    card.innerHTML = `
        <div class="space-y-2">
            <label class="text-[10px] text-amber-400 font-semibold uppercase tracking-wider">Modificar Artículo</label>
            <input type="text" id="edit-compra-nombre-${id}" value="${escapeHTML(compra.nombre)}"
                class="w-full custom-input rounded-lg px-2 py-1 text-xs" required />
            <div class="grid grid-cols-2 gap-2">
                <div class="relative">
                    <span class="absolute left-2 top-1.5 text-[10px] text-zinc-500">$</span>
                    <input type="number" id="edit-compra-min-${id}" value="${compra.minPrice}" min="0" step="any"
                        class="w-full custom-input rounded-lg pl-5 pr-1 py-1 text-xs" required />
                </div>
                <div class="relative">
                    <span class="absolute left-2 top-1.5 text-[10px] text-zinc-500">$</span>
                    <input type="number" id="edit-compra-max-${id}" value="${compra.maxPrice}" min="0" step="any"
                        class="w-full custom-input rounded-lg pl-5 pr-1 py-1 text-xs" required />
                </div>
            </div>
            <div id="edit-compra-error-${id}" class="text-[10px] text-rose-500 hidden font-light">El precio mínimo no puede superar al máximo.</div>
            <div class="flex justify-end space-x-1.5 pt-1">
                <button onclick="cancelarEdicionCompra()" 
                    class="btn-action px-2 py-1 text-xs rounded bg-zinc-800 text-zinc-300 hover:text-white flex items-center space-x-1">
                    <i data-lucide="x" class="h-3 w-3"></i>
                    <span>Cancelar</span>
                </button>
                <button onclick="guardarEdicionCompra('${id}')" 
                    class="btn-action px-2 py-1 text-xs rounded bg-amber-600 text-white flex items-center space-x-1 hover:bg-amber-500">
                    <i data-lucide="save" class="h-3 w-3"></i>
                    <span>Guardar</span>
                </button>
            </div>
        </div>
    `;
    lucide.createIcons();
}

function guardarEdicionCompra(id) {
    const nombreInput = document.getElementById(`edit-compra-nombre-${id}`);
    const minInput = document.getElementById(`edit-compra-min-${id}`);
    const maxInput = document.getElementById(`edit-compra-max-${id}`);
    const errorMsg = document.getElementById(`edit-compra-error-${id}`);

    if (!nombreInput || !minInput || !maxInput) return;

    const newNombre = nombreInput.value.trim();
    const newMin = parseFloat(minInput.value);
    const newMax = parseFloat(maxInput.value);

    if (!newNombre || isNaN(newMin) || isNaN(newMax)) return;

    if (newMin > newMax) {
        if (errorMsg) errorMsg.classList.remove('hidden');
        minInput.classList.add('border-rose-500');
        maxInput.classList.add('border-rose-500');
        return;
    }

    const compra = state.comprasPendientes.find(c => c.id === id);
    if (compra) {
        compra.nombre = newNombre;
        compra.minPrice = newMin;
        compra.maxPrice = newMax;
        saveAndRender();
    }
}

function cancelarEdicionCompra() {
    renderComprasPendientes();
    if (window.lucide) lucide.createIcons();
}

function eliminarCompraCompletada(id) {
    animateAction(`compra-completa-${id}`, () => {
        state.comprasCompletadas = state.comprasCompletadas.filter(c => c.id !== id);
        saveAndRender();
    });
}


// --- EVENT LISTENERS ---

document.addEventListener('DOMContentLoaded', () => {
    // 1. Cargar datos del estado
    loadState();
    
    // 2. Renderizar interfaz inicial
    render();

    // 3. Manejar Formulario de Metas
    const formMeta = document.getElementById('form-meta');
    formMeta.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('input-meta');
        const text = input.value;
        if (text.trim()) {
            agregarMeta(text);
            input.value = '';
        }
    });

    // 4. Manejar Formulario de Compras
    const formCompra = document.getElementById('form-compra');
    formCompra.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInput = document.getElementById('input-compra-nombre');
        const minInput = document.getElementById('input-compra-min');
        const maxInput = document.getElementById('input-compra-max');

        const nombre = nameInput.value;
        const min = minInput.value;
        const max = maxInput.value;

        if (nombre.trim() && min && max) {
            // Validar si min > max antes de proceder
            if (parseFloat(min) > parseFloat(max)) {
                minInput.classList.add('border-rose-500', 'bg-rose-950/10');
                maxInput.classList.add('border-rose-500', 'bg-rose-950/10');
                setTimeout(() => {
                    minInput.classList.remove('border-rose-500', 'bg-rose-950/10');
                    maxInput.classList.remove('border-rose-500', 'bg-rose-950/10');
                }, 2000);
                return;
            }

            agregarCompra(nombre, min, max);
            
            // Limpiar inputs
            nameInput.value = '';
            minInput.value = '';
            maxInput.value = '';
        }
    });
});

// Helper para prevenir ataques XSS al renderizar texto del usuario
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}
