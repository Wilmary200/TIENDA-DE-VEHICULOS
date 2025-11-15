
// Variable global para almacenar todos los datos de vehículos
let vehiclesData = [];
// Array para almacenar los ítems del carrito
let cart = [];
// URL del JSON de vehículos (CORREGIDA: Usando la URL directa de la rama 'main')
const API_URL = 'https://raw.githubusercontent.com/JUANCITOPENA/Pagina_Vehiculos_Ventas/main/vehiculos.json';

// Referencias a elementos del DOM
const productsContainer = document.getElementById('productsContainer');
const loadingSpinner = document.getElementById('loadingSpinner');
const searchInput = document.getElementById('searchInput');
const cartCountSpan = document.getElementById('cartCount');
const cartItemsContainer = document.getElementById('cartItems');
const cartTotalSpan = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');
// Referencia dinámica para el botón Añadir al Carrito del modal
let addToCartModalBtn = document.getElementById('addToCartBtn'); 
const quantityInput = document.getElementById('quantityInput');
const processPaymentBtn = document.getElementById('processPaymentBtn');
const emptyCartMessage = document.getElementById('emptyCartMessage');
const detailModalBody = document.getElementById('detailModalBody');

// Instancias de Modales de Bootstrap
let quantityModal;
let cartModal;
let paymentModal;
let detailModal;

// =========================================================================
// 1. GESTIÓN DE DATOS Y CARGA INICIAL
// =========================================================================

/**
 * Carga los datos de los vehículos desde la API JSON.
 */
async function loadVehicles() {
    try {
        // Mostrar spinner de carga
        loadingSpinner.style.display = 'block';
        productsContainer.innerHTML = ''; 

        const response = await fetch(API_URL);
        if (!response.ok) {
            // Maneja fallos de red o respuesta HTTP no 200
            throw new Error(`Error HTTP: ${response.status} - ${response.statusText}`);
        }
        
        vehiclesData = await response.json();

        // Verificación crítica: Asegurarse de que el JSON es un array.
        if (!Array.isArray(vehiclesData) || vehiclesData.length === 0) {
             throw new Error("El archivo JSON está vacío o no es un formato de array válido.");
        }
        
        // Inicializar Modales
        quantityModal = new bootstrap.Modal(document.getElementById('quantityModal'));
        cartModal = new bootstrap.Modal(document.getElementById('cartModal'));
        paymentModal = new bootstrap.Modal(document.getElementById('paymentModal'));
        detailModal = new bootstrap.Modal(document.getElementById('detailModal'));

        // Cargar carrito desde localStorage
        loadCartFromStorage();
        
        displayVehicles(vehiclesData);

    } catch (error) {
        console.error('Fallo en la carga de vehículos:', error);
        productsContainer.innerHTML = `
            <div class="col-12 alert alert-danger" role="alert">
                <h4 class="alert-heading">¡Error de Conexión!</h4>
                <p>No se pudieron cargar los datos de los vehículos. Por favor, verifica la URL del JSON o tu conexión a internet.</p>
                <hr>
                <p class="mb-0">Detalle: ${error.message}</p>
            </div>
        `;
    } finally {
        // Ocultar spinner de carga
        loadingSpinner.style.display = 'none';
    }
}

/**
 * Muestra las tarjetas de vehículos en el contenedor principal.
 * @param {Array<Object>} vehicles - Array de vehículos a mostrar.
 */
function displayVehicles(vehicles) {
    // Limpiar el contenido existente
    productsContainer.innerHTML = ''; 

    if (vehicles.length === 0) {
        productsContainer.innerHTML = `
            <div class="col-12 text-center my-5">
                <h3 class="text-muted">No se encontraron vehículos que coincidan con la búsqueda.</h3>
            </div>
        `;
        return;
    }

    // Iterar sobre el array de vehículos y construir el HTML
    vehicles.forEach(vehicle => {
        // Manejo de valores potencialmente undefined o null
        const cleanTipo = (vehicle.tipo || '').replace(/[\uD800-\uDBFF\uDC00-\uDFFF]/g, '').trim(); 
        
        // Uso de (variable || 0) para prevenir errores de 'undefined' antes de toLocaleString()
        const precioVenta = parseFloat(vehicle.precio_venta || 0);
        const millajeNumero = parseFloat(vehicle.millaje || 0);

        // Formatear el precio y millaje con valores seguros
        const formattedPrice = precioVenta.toLocaleString('es-DO', {
            style: 'currency',
            currency: 'DOP',
            minimumFractionDigits: 2
        });

        const formattedMillaje = millajeNumero.toLocaleString('es-DO');

        const cardHtml = `
            <div class="col-xl-4 col-lg-4 col-md-6 col-sm-12 mb-4" role="listitem">
                <div class="card h-100 shadow-sm">
                    <img 
                        src="${vehicle.imagen}" 
                        class="card-img-top viewDetailsBtn" 
                        alt="Imagen de ${vehicle.marca} ${vehicle.modelo}" 
                        data-codigo="${vehicle.codigo}"
                        loading="lazy" 
                        title="Haz clic para ver detalles"
                    >
                    <div class="card-body">
                        <h5 class="card-title" title="${vehicle.marca} ${vehicle.modelo}">
                            ${vehicle.marca} ${vehicle.modelo}
                        </h5>
                        <p class="card-text-category">
                            <span class="badge bg-secondary me-2" aria-label="Categoría">${vehicle.categoria || 'N/A'}</span>
                            <span class="badge bg-info text-dark" aria-label="Tipo de Vehículo">${cleanTipo || 'N/A'}</span>
                        </p>
                        
                        <ul class="list-unstyled small mb-3">
                            <li><i class="fas fa-gas-pump me-2 text-muted"></i> Combustible: ${vehicle.combustible || 'N/A'}</li>
                            <li><i class="fas fa-cogs me-2 text-muted"></i> Transmisión: ${vehicle.transmision || 'N/A'}</li>
                            <li><i class="fas fa-route me-2 text-muted"></i> Millaje: ${formattedMillaje}</li>
                        </ul>
                        
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <h4 class="text-success fw-bold" aria-label="Precio de Venta">${formattedPrice}</h4>
                            <button class="btn btn-outline-info btn-sm viewDetailsBtn" data-codigo="${vehicle.codigo}" aria-label="Ver detalles de ${vehicle.marca} ${vehicle.modelo}">
                                <i class="fas fa-info-circle me-1"></i> Ver Detalle
                            </button>
                        </div>
                    </div>
                    <div class="card-footer text-center">
                        <button class="btn btn-primary w-100 addToCartBtn" data-codigo="${vehicle.codigo}" aria-label="Añadir ${vehicle.marca} ${vehicle.modelo} al carrito">
                            <i class="fas fa-cart-plus me-2"></i> Añadir al Carrito
                        </button>
                    </div>
                </div>
            </div>
        `;
        productsContainer.insertAdjacentHTML('beforeend', cardHtml);
    });
}

// =========================================================================
// 2. FILTRADO Y BÚSQUEDA
// =========================================================================

/**
 * Filtra los vehículos según el texto de búsqueda y actualiza la vista.
 */
function filterVehicles() {
    const searchText = searchInput.value.toLowerCase().trim();

    const filtered = vehiclesData.filter(vehicle => {
        // Buscar coincidencia en marca, modelo o categoría
        return (vehicle.marca || '').toLowerCase().includes(searchText) ||
               (vehicle.modelo || '').toLowerCase().includes(searchText) ||
               (vehicle.categoria || '').toLowerCase().includes(searchText);
    });

    displayVehicles(filtered);
}

// =========================================================================
// 3. GESTIÓN DE EVENTOS DE INTERACCIÓN (DELEGACIÓN)
// =========================================================================

/**
 * Agrega el único oyente de clic al contenedor principal (#productsContainer)
 */
function addProductContainerListener() {
    productsContainer.addEventListener('click', (e) => {
        const target = e.target;
        // Buscar el botón más cercano o la imagen con la clase específica
        const addToCartButton = target.closest('.addToCartBtn');
        const viewDetailsButton = target.closest('.viewDetailsBtn');
        
        let codigo;
        let vehicle;

        if (addToCartButton) {
            // Lógica para AÑADIR AL CARRITO
            codigo = parseInt(addToCartButton.getAttribute('data-codigo'));
            vehicle = vehiclesData.find(v => v.codigo === codigo);
            if (vehicle) {
                showQuantityModal(vehicle);
            }
        } else if (viewDetailsButton) {
            // Lógica para VER DETALLE
            codigo = parseInt(viewDetailsButton.getAttribute('data-codigo'));
            vehicle = vehiclesData.find(v => v.codigo === codigo);
            if (vehicle) {
                showDetailModal(vehicle);
            }
        }
    });
}


// =========================================================================
// 4. GESTIÓN DE MODALES
// =========================================================================

/**
 * Muestra el modal de cantidad y prepara el botón de añadir.
 * @param {Object} vehicle - El objeto vehículo seleccionado.
 */
function showQuantityModal(vehicle) {
    // 1. Limpiar/Resetear el input de cantidad
    quantityInput.value = 1;

    // 2. Remover cualquier listener anterior del botón 'Añadir' del modal
    const oldAddToCartBtn = document.getElementById('addToCartBtn');
    const newAddToCartBtn = oldAddToCartBtn.cloneNode(true);
    oldAddToCartBtn.parentNode.replaceChild(newAddToCartBtn, oldAddToCartBtn);
    addToCartModalBtn = newAddToCartBtn; // Reasignar la referencia global
    
    // 3. Asignar el nuevo listener con el vehículo y la cantidad
    addToCartModalBtn.addEventListener('click', () => {
        const quantity = parseInt(quantityInput.value);
        if (quantity > 0) {
            addItemToCart(vehicle, quantity);
            quantityModal.hide(); // Ocultar el modal
        } else {
            alert('Por favor, ingresa una cantidad válida mayor a 0.');
        }
    });
    
    // 4. Mostrar el modal
    quantityModal.show();
}

/**
 * Muestra el modal de detalle del vehículo.
 * @param {Object} vehicle - El objeto vehículo seleccionado.
 */
function showDetailModal(vehicle) {
    const cleanTipo = (vehicle.tipo || '').replace(/[\uD800-\uDBFF\uDC00-\uDFFF]/g, '').trim(); 
    const formattedPrice = parseFloat(vehicle.precio_venta || 0).toLocaleString('es-DO', {
        style: 'currency',
        currency: 'DOP',
        minimumFractionDigits: 2
    });
    const formattedMillaje = parseFloat(vehicle.millaje || 0).toLocaleString('es-DO');


    detailModalBody.innerHTML = `
        <div class="row">
            <div class="col-md-7">
                <img src="${vehicle.imagen}" class="img-fluid rounded shadow-sm" alt="Detalle de ${vehicle.marca} ${vehicle.modelo}">
            </div>
            <div class="col-md-5">
                <h3 class="fw-bold">${vehicle.marca || 'N/A'} ${vehicle.modelo || 'N/A'}</h3>
                <h4 class="text-success mb-4">${formattedPrice}</h4>
                
                <ul class="list-group list-group-flush mb-4">
                    <li class="list-group-item d-flex justify-content-between">
                        <strong><i class="fas fa-tag me-2"></i>Categoría:</strong> <span>${vehicle.categoria || 'N/A'}</span>
                    </li>
                    <li class="list-group-item d-flex justify-content-between">
                        <strong><i class="fas fa-car-side me-2"></i>Tipo:</strong> <span>${cleanTipo || 'N/A'}</span>
                    </li>
                    <li class="list-group-item d-flex justify-content-between">
                        <strong><i class="fas fa-calendar-alt me-2"></i>Año:</strong> <span>${vehicle.anio || 'N/A'}</span>
                    </li>
                    <li class="list-group-item d-flex justify-content-between">
                        <strong><i class="fas fa-gas-pump me-2"></i>Combustible:</strong> <span>${vehicle.combustible || 'N/A'}</span>
                    </li>
                    <li class="list-group-item d-flex justify-content-between">
                        <strong><i class="fas fa-cogs me-2"></i>Transmisión:</strong> <span>${vehicle.transmision || 'N/A'}</span>
                    </li>
                    <li class="list-group-item d-flex justify-content-between">
                        <strong><i class="fas fa-route me-2"></i>Millaje:</strong> <span>${formattedMillaje}</span>
                    </li>
                    <li class="list-group-item d-flex justify-content-between">
                        <strong><i class="fas fa-globe me-2"></i>País:</strong> <span>${vehicle.pais_origen || 'N/A'}</span>
                    </li>
                    <li class="list-group-item d-flex justify-content-between">
                        <strong><i class="fas fa-shield-alt me-2"></i>Garantía:</strong> <span>${vehicle.garantia ? 'Sí' : 'No'}</span>
                    </li>
                </ul>

                <button class="btn btn-primary btn-lg w-100" data-codigo="${vehicle.codigo}" id="detailAddToCartBtn">
                    <i class="fas fa-cart-plus me-2"></i> Añadir al Carrito
                </button>
            </div>
        </div>
    `;

    // Asignar listener al botón "Añadir al Carrito" dentro del modal de detalle
    document.getElementById('detailAddToCartBtn').addEventListener('click', () => {
        detailModal.hide(); // Ocultar el modal de detalle
        showQuantityModal(vehicle); // Abrir el modal de cantidad
    });

    detailModal.show();
}

// =========================================================================
// 5. GESTIÓN DEL CARRITO
// =========================================================================

/**
 * Añade o actualiza un ítem en el carrito.
 * @param {Object} vehicle - El vehículo a añadir.
 * @param {number} quantity - La cantidad a añadir.
 */
function addItemToCart(vehicle, quantity) {
    const existingItem = cart.find(item => item.codigo === vehicle.codigo);

    if (existingItem) {
        // Si existe, incrementar la cantidad
        existingItem.quantity += quantity;
    } else {
        // Si no existe, añadir un nuevo ítem
        const newItem = {
            codigo: vehicle.codigo,
            marca: vehicle.marca,
            modelo: vehicle.modelo,
            precio: parseFloat(vehicle.precio_venta || 0), // Asegurar que el precio sea numérico
            imagen: vehicle.imagen,
            logo: vehicle.logo,
            quantity: quantity
        };
        cart.push(newItem);
    }

    // Almacenar en localStorage y actualizar la interfaz
    saveCartToStorage();
    updateCartUI();
    // Mostrar un Toast de Bootstrap (o un simple alert)
    alert(`Se añadieron ${quantity}x ${vehicle.marca} ${vehicle.modelo} al carrito.`);
}

/**
 * Elimina un ítem del carrito.
 * @param {number} codigo - El código del vehículo a eliminar.
 */
function removeItemFromCart(codigo) {
    cart = cart.filter(item => item.codigo !== codigo);
    saveCartToStorage();
    updateCartUI();
}

/**
 * Actualiza la interfaz del carrito (contador, lista de ítems, total).
 */
function updateCartUI() {
    // 1. Limpiar el contenedor y preparar el total
    cartItemsContainer.innerHTML = '';
    let total = 0;
    let totalItemsCount = 0;

    if (cart.length === 0) {
        // Mostrar mensaje de carrito vacío
        emptyCartMessage.style.display = 'block';
        checkoutBtn.disabled = true; // Desactivar botón de pagar
    } else {
        emptyCartMessage.style.display = 'none';
        checkoutBtn.disabled = false; // Activar botón de pagar
        
        // 2. Iterar sobre los ítems del carrito
        cart.forEach(item => {
            const subtotal = item.precio * item.quantity;
            total += subtotal;
            totalItemsCount += item.quantity;

            const formattedPrice = item.precio.toLocaleString('es-DO', { style: 'currency', currency: 'DOP', minimumFractionDigits: 2 });
            const formattedSubtotal = subtotal.toLocaleString('es-DO', { style: 'currency', currency: 'DOP', minimumFractionDigits: 2 });
            
            // Construir el HTML del ítem
            const itemHtml = `
                <div class="cart-item d-flex align-items-center mb-3 p-2 border rounded shadow-sm" role="listitem">
                    <img src="${item.imagen}" alt="${item.marca} ${item.modelo}" class="img-thumbnail me-3">
                    <div class="cart-item-details flex-grow-1">
                        <h6 class="mb-1 fw-bold">${item.marca} ${item.modelo}</h6>
                        <p class="mb-0 small text-muted">Precio U.: ${formattedPrice}</p>
                        <p class="mb-0 small">Cantidad: <span class="fw-bold">${item.quantity}</span></p>
                    </div>
                    <div class="text-end me-3">
                        <p class="mb-0 fw-bold text-primary">${formattedSubtotal}</p>
                    </div>
                    <button class="btn btn-outline-danger btn-sm cart-item-remove" data-codigo="${item.codigo}" aria-label="Eliminar ${item.marca} ${item.modelo} del carrito">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            `;
            cartItemsContainer.insertAdjacentHTML('beforeend', itemHtml);
        });

        // 3. Añadir listeners a los botones de eliminar
        cartItemsContainer.querySelectorAll('.cart-item-remove').forEach(button => {
            button.addEventListener('click', (e) => {
                const codigo = parseInt(e.currentTarget.getAttribute('data-codigo'));
                removeItemFromCart(codigo);
            });
        });
    }

    // 4. Actualizar total y contador
    const formattedTotal = total.toLocaleString('es-DO', { style: 'currency', currency: 'DOP', minimumFractionDigits: 2 });
    cartTotalSpan.textContent = formattedTotal;
    cartCountSpan.textContent = totalItemsCount;
}

/**
 * Guarda el estado del carrito en el localStorage del navegador.
 */
function saveCartToStorage() {
    try {
        localStorage.setItem('ecommerceCart', JSON.stringify(cart));
    } catch (e) {
        console.error('Error al guardar el carrito en localStorage:', e);
    }
}

/**
 * Carga el estado del carrito desde el localStorage.
 */
function loadCartFromStorage() {
    try {
        const storedCart = localStorage.getItem('ecommerceCart');
        if (storedCart) {
            cart = JSON.parse(storedCart);
            updateCartUI(); // Asegurar que la UI se actualice al cargar
        }
    } catch (e) {
        console.error('Error al cargar el carrito de localStorage:', e);
    }
}


// =========================================================================
// 6. PROCESO DE PAGO Y FACTURACIÓN (jsPDF)
// =========================================================================

/**
 * Simula el proceso de pago.
 */
function handlePayment() {
    const fullName = document.getElementById('fullName').value;
    const cardNumber = document.getElementById('cardNumber').value;
    const expiryDate = document.getElementById('expiryDate').value;
    const cvv = document.getElementById('cvv').value;

    // Validación simple del formulario de pago
    if (!fullName || !cardNumber || !expiryDate || !cvv) {
        alert('Por favor, completa todos los campos de pago.');
        return;
    }
    
    // Simulación de transacción exitosa
    alert(`¡Pago Exitoso!\nGracias por tu compra, ${fullName}.\nSe generará tu factura.`);

    // 1. Generar la Factura PDF
    generateInvoice(fullName);

    // 2. Vaciar el carrito
    cart = [];
    saveCartToStorage();
    updateCartUI();

    // 3. Ocultar los modales
    const currentPaymentModal = bootstrap.Modal.getInstance(document.getElementById('paymentModal'));
    const currentCartModal = bootstrap.Modal.getInstance(document.getElementById('cartModal'));
    if (currentPaymentModal) currentPaymentModal.hide();
    if (currentCartModal) currentCartModal.hide();

    // Opcional: limpiar el formulario
    document.getElementById('paymentForm').reset();
}

/**
 * Genera y descarga una factura en PDF con los detalles de la compra.
 * Utiliza la librería jsPDF.
 * @param {string} customerName - Nombre del cliente.
 */
function generateInvoice(customerName) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    let y = 15; // Posición inicial Y

    // Título de la Factura
    doc.setFontSize(22);
    doc.text('FACTURA DE COMPRA - GARAGEONLINE', 105, y, null, null, 'center');
    y += 10;
    
    // Información del Cliente y Fecha
    doc.setFontSize(12);
    doc.text(`Cliente: ${customerName}`, 15, y);
    y += 7;
    doc.text(`Fecha: ${new Date().toLocaleDateString('es-DO')}`, 15, y);
    y += 15;

    // Encabezados de la tabla
    doc.setFontSize(10);
    doc.setFillColor(200, 200, 200);
    doc.rect(14, y - 5, 182, 7, 'F'); // Fondo para el encabezado
    doc.text('Ítem', 15, y);
    doc.text('Cantidad', 100, y);
    doc.text('Precio Unit.', 130, y);
    doc.text('Subtotal', 175, y);
    y += 10;
    
    let total = 0;
    doc.setFontSize(10);
    
    // Detalles de los Ítems
    // Usar la copia del carrito *antes* de vaciarlo
    const itemsToInvoice = JSON.parse(localStorage.getItem('ecommerceCart') || '[]');

    itemsToInvoice.forEach(item => {
        const subtotal = item.precio * item.quantity;
        total += subtotal;

        doc.text(`${item.marca} ${item.modelo}`, 15, y);
        doc.text(`${item.quantity}`, 105, y, null, null, 'center');
        doc.text(`${item.precio.toLocaleString('es-DO')}`, 145, y, null, null, 'right');
        doc.text(`${subtotal.toLocaleString('es-DO')}`, 188, y, null, null, 'right');
        y += 7;
    });

    // Separador
    doc.line(15, y, 197, y);
    y += 5;

    // Total
    doc.setFontSize(14);
    doc.text('TOTAL A PAGAR:', 130, y);
    doc.text(`${total.toLocaleString('es-DO', { style: 'currency', currency: 'DOP' })}`, 188, y, null, null, 'right');
    y += 10;
    
    doc.setFontSize(10);
    doc.text('Gracias por su preferencia.', 15, y + 10);

    // Guardar el PDF
    doc.save(`Factura_GarageOnline_${Date.now()}.pdf`);
}


// =========================================================================
// 7. LISTENERS PRINCIPALES (DOMContentLoaded)
// =========================================================================

document.addEventListener('DOMContentLoaded', () => {
    // 1. Cargar los datos de los vehículos
    loadVehicles();

    // 2. Event Listener para la búsqueda
    searchInput.addEventListener('input', filterVehicles);

    // 3. Event Listener para el botón de Pagar del modal de Checkout
    processPaymentBtn.addEventListener('click', handlePayment);

    // 4. Delegación de eventos para las tarjetas de vehículos (Ver Detalle / Añadir)
    addProductContainerListener();
});