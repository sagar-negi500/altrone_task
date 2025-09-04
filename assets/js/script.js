$(document).ready(function () {
    let products = [];
    let cart = [];
    let productsPerPage = 8;
    let currentPage = 1;

   
    $.ajax({
        url: 'products.json',
        dataType: 'json',
        success: function(data) {
            products = data;
            renderProducts(products);
        },
        error: function(jqXHR, textStatus, errorThrown) {
            console.error("Error fetching products: ", textStatus, errorThrown);
           
            showMessage('Error loading products. Please try again later.', 'danger');
        }
    });

    function renderProducts(productsToRender) {
        const productGrid = $('#product-grid');
        productGrid.empty();

        const startIndex = (currentPage - 1) * productsPerPage;
        const endIndex = startIndex + productsPerPage;
        const productsToDisplay = productsToRender.slice(startIndex, endIndex);

        productsToDisplay.forEach(product => {
            const productCard = `
                <div class="col-md-4 mb-4 product-card-wrapper">
                    <div class="card product-card">
                        <img src="${product.image}" class="card-img-top" alt="${product.name}" data-bs-toggle="modal" data-bs-target="#productModal" data-id="${product.id}">
                        <div class="card-body">
                            <h5 class="card-title">${product.name}</h5>
                            <p class="card-text">${product.price}</p>
                            <button class="btn btn-primary add-to-cart" data-id="${product.id}">Add to Cart</button>
                        </div>
                    </div>
                </div>
            `;
            productGrid.append(productCard);
        });
        if (productsToDisplay?.length ==0) {
            const pageNotFound = `<div style="display:flex;justify-content:center;align-items:center;width:100%;height:100%">Product not found</div>`
            productGrid.append(pageNotFound)
        }
        renderPagination(productsToRender.length);
    }

    function renderPagination(totalProducts) {
        const totalPages = Math.ceil(totalProducts / productsPerPage);
        const paginationContainer = $('#pagination-container');
        paginationContainer.empty();

        if (totalPages > 1) {
            const paginationHtml = `
                <nav aria-label="Product pagination">
                    <ul class="pagination justify-content-center">
                        <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                            <a class="page-link" href="#" data-page="${currentPage - 1}">Previous</a>
                        </li>
                        ${Array.from({ length: totalPages }, (_, i) => `
                            <li class="page-item ${currentPage === i + 1 ? 'active' : ''}">
                                <a class="page-link" href="#" data-page="${i + 1}">${i + 1}</a>
                            </li>
                        `).join('')}
                        <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                            <a class="page-link" href="#" data-page="${currentPage + 1}">Next</a>
                        </li>
                    </ul>
                </nav>
            `;
            paginationContainer.append(paginationHtml);
        }
    }

    $('#pagination-container').on('click', '.page-link', function (e) {
        e.preventDefault();
        const newPage = parseInt($(this).data('page'));
        if (newPage > 0 && newPage <= Math.ceil(products.length / productsPerPage)) {
            currentPage = newPage;
            renderProducts(products);
        }
    });

    $('#search').on('keyup', function () {
        const searchTerm = $(this).val().toLowerCase();
        const filteredProducts = products.filter(product => {
            return product.name.toLowerCase().includes(searchTerm);
        });
        currentPage = 1; 
        renderProducts(filteredProducts);
    });

    $('#product-grid').on('click', '.add-to-cart', function () {
        const productId = $(this).data('id');
        const product = products.find(p => p.id === productId);
        const cartItem = cart.find(item => item.product.id === productId);

        if (cartItem) {
            cartItem.quantity++;
        } else {
            cart.push({ product: product, quantity: 1 });
        }
        updateCart();
        showMessage('Product successfully added to cart!', 'success');
    });

    function showMessage(message, type) {
        const messageContainer = $('#message-container');
        const alertHtml = `
            <div class="alert alert-${type} alert-dismissible fade show" role="alert">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        `;
        messageContainer.append(alertHtml);
        setTimeout(() => {
            messageContainer.find('.alert').first().alert('close');
        }, 3000);
    }

    function updateCart() {
        const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
        $('.cart-count').text(`(${cartCount})`);

        const cartItemsContainer = $('#cart-items');
        cartItemsContainer.empty();

        let total = 0;

        cart.forEach(item => {
            const itemTotal = item.product.price * item.quantity;
            total += itemTotal;
            const cartItem = `
                <div class="cart-item mb-3">
                    <div class="row">
                        <div class="col-md-3">
                            <img src="${item.product.image}" class="img-fluid" alt="${item.product.name}">
                        </div>
                        <div class="col-md-9">
                            <h5>${item.product.name}</h5>
                            <p>Price: ${item.product.price}</p>
                            <div class="d-flex align-items-center">
                                <button class="btn btn-sm btn-primary decrease-quantity" data-id="${item.product.id}">-</button>
                                <span class="mx-2">${item.quantity}</span>
                                <button class="btn btn-sm btn-primary increase-quantity" data-id="${item.product.id}">+</button>
                                <button class="btn btn-sm btn-danger remove-from-cart ms-auto" data-id="${item.product.id}" style="background-color: #ff4c68; border-color: #ff4c68;">Remove</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            cartItemsContainer.append(cartItem);
        });

        $('#cart-total').text(total.toFixed(2));
    }

    $('#cart-items').on('click', '.increase-quantity', function () {
        const productId = $(this).data('id');
        const cartItem = cart.find(item => item.product.id === productId);
        if (cartItem) {
            cartItem.quantity++;
        }
        updateCart();
    });

    $('#cart-items').on('click', '.decrease-quantity', function () {
        const productId = $(this).data('id');
        const cartItem = cart.find(item => item.product.id === productId);
        if (cartItem && cartItem.quantity > 1) {
            cartItem.quantity--;
        }
        updateCart();
    });



    $('#cart-items').on('click', '.remove-from-cart', function () {
        const productId = $(this).data('id');
        cart = cart.filter(item => item.product.id !== productId);
        updateCart();
        showMessage('Product successfully removed from cart!', 'danger');
    });

    $('#productModal').on('show.bs.modal', function (event) {
        const button = $(event.relatedTarget);
        const productId = button.data('id');
        const product = products.find(p => p.id === productId);

        if (product) {
            $('#modal-product-name').text(product.name);
            $('#modal-product-price').text(`${product.price}`);
            $('#modal-product-description').text(product.description);
            $('#modal-product-image').attr('src', product.image);
        }
    });

    $('.modal-footer').on('click', '.btn-primary', function () {
        alert('Checkout functionality is not implemented yet.');
    });

    $('.nav-link[href="#"]').click(function (e) {
        if ($(this).text().includes('Cart')) {
            e.preventDefault();
            $('#cartModal').modal('show');
        }
    });
});
