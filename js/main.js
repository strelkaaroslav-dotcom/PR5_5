'use strict';

const buttonAuth = document.querySelector('.button-auth');
const buttonOut = document.querySelector('.button-out');
const modalAuth = document.querySelector('.modal-auth');
const closeAuth = document.querySelector('.close-auth');
const logInForm = document.querySelector('#logInForm');
const loginInput = document.querySelector('#login');
const passwordInput = document.querySelector('#password');
const userName = document.querySelector('.user-name');
const logo = document.querySelector('.logo');
const containerPromo = document.querySelector('.container-promo');
const restaurantsSection = document.querySelector('.restaurants');
const menu = document.querySelector('.menu');
const cardsRestaurants = document.querySelector('.cards-restaurants');
const cardsMenu = document.querySelector('.cards-menu');
const restaurantTitle = menu.querySelector('.restaurant-title');
const restaurantRating = menu.querySelector('.rating');
const restaurantPrice = menu.querySelector('.price');
const restaurantCategory = menu.querySelector('.category');
const cartButton = document.querySelector('#cart-button');
const modalCart = document.querySelector('.modal-cart');
const closeCart = modalCart.querySelector('.close');
const modalBody = modalCart.querySelector('.modal-body');
const modalPrice = modalCart.querySelector('.modal-pricetag');
const clearCart = modalCart.querySelector('.clear-cart');

let login = localStorage.getItem('deliveryLogin');
let cart = JSON.parse(localStorage.getItem('deliveryCart')) || [];

function toggleModalAuth() {
    modalAuth.classList.toggle('is-open');

    if (modalAuth.classList.contains('is-open')) {
        disableScroll();
    } else {
        enableScroll();
    }

    loginInput.classList.remove('input-error');
    passwordInput.classList.remove('input-error');
    logInForm.reset();
}

function onFieldInput(event) {
    event.target.classList.remove('input-error');
}

function onOverlayClick(event) {
    if (event.target === modalAuth) {
        toggleModalAuth();
    }
}

function authorized() {
    function logOut() {
        login = null;
        localStorage.removeItem('deliveryLogin');

        userName.textContent = '';
        userName.style.display = 'none';
        buttonOut.style.display = 'none';
        buttonAuth.style.display = 'flex';
        cartButton.style.display = 'none';

        buttonOut.removeEventListener('click', logOut);
        showRestaurants();
        checkAuth();
    }

    userName.textContent = login;
    userName.style.display = 'inline';
    buttonOut.style.display = 'flex';
    buttonAuth.style.display = 'none';
    cartButton.style.display = 'flex';

    buttonOut.addEventListener('click', logOut);
}

function notAuthorized() {
    cartButton.style.display = 'none';

    function logIn(event) {
        event.preventDefault();

        const value = loginInput.value.trim();
        const password = passwordInput.value;

        loginInput.classList.toggle('input-error', !value);
        passwordInput.classList.toggle('input-error', !password);

        if (!value || !password) {
            (!value ? loginInput : passwordInput).focus();
            return;
        }

        login = value;
        localStorage.setItem('deliveryLogin', login);

        toggleModalAuth();

        buttonAuth.removeEventListener('click', toggleModalAuth);
        closeAuth.removeEventListener('click', toggleModalAuth);
        modalAuth.removeEventListener('click', onOverlayClick);
        logInForm.removeEventListener('submit', logIn);
        loginInput.removeEventListener('input', onFieldInput);
        passwordInput.removeEventListener('input', onFieldInput);

        checkAuth();
    }

    buttonAuth.addEventListener('click', toggleModalAuth);
    closeAuth.addEventListener('click', toggleModalAuth);
    modalAuth.addEventListener('click', onOverlayClick);
    logInForm.addEventListener('submit', logIn);
    loginInput.addEventListener('input', onFieldInput);
    passwordInput.addEventListener('input', onFieldInput);
}

function checkAuth() {
    if (login) {
        authorized();
    } else {
        notAuthorized();
    }
}

async function getData(url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Помилка за адресою ${url}, статус помилки ${response.status}`);
    }

    return await response.json();
}

function showError(container, error) {
    console.error(error);
    container.textContent = 'Помилка завантаження даних';
}

function createCardRestaurant(restaurant) {
    const { image, kitchen, name, price, products, stars, time_of_delivery: timeOfDelivery } = restaurant;
    const card = document.createElement('a');

    card.className = 'card card-restaurant';
    card.dataset.products = products;
    card.restaurant = restaurant;

    card.insertAdjacentHTML('beforeend', `
        <img src="${image}" alt="${name}" class="card-image" />
        <div class="card-text">
            <div class="card-heading">
                <h3 class="card-title">${name}</h3>
                <span class="card-tag tag">${timeOfDelivery} хвилин</span>
            </div>
            <div class="card-info">
                <div class="rating">${stars}</div>
                <div class="price">От ${price} ₴</div>
                <div class="category">${kitchen}</div>
            </div>
        </div>
    `);

    cardsRestaurants.insertAdjacentElement('beforeend', card);
}

function createCardGood({ description, id, image, name, price }) {
    const card = document.createElement('div');

    card.className = 'card';
    card.id = id;

    card.insertAdjacentHTML('beforeend', `
        <img src="${image}" alt="${name}" class="card-image" />
        <div class="card-text">
            <div class="card-heading">
                <h3 class="card-title card-title-reg">${name}</h3>
            </div>
            <div class="card-info">
                <div class="ingredients">${description}</div>
            </div>
            <div class="card-buttons">
                <button class="button button-primary button-add-cart">
                    <span class="button-card-text">У кошик</span>
                    <span class="button-cart-svg"></span>
                </button>
                <strong class="card-price card-price-bold">${price} ₴</strong>
            </div>
        </div>
    `);

    cardsMenu.insertAdjacentElement('beforeend', card);
}

function showRestaurants() {
    containerPromo.classList.remove('hide');
    restaurantsSection.classList.remove('hide');
    menu.classList.add('hide');
}

function openGoods(event) {
    const target = event.target;
    const card = target.closest('.card-restaurant');

    if (!card) {
        return;
    }

    if (!login) {
        toggleModalAuth();
        return;
    }

    const { name, stars, price, kitchen, products } = card.restaurant;

    restaurantTitle.textContent = name;
    restaurantRating.textContent = stars;
    restaurantPrice.textContent = `От ${price} ₴`;
    restaurantCategory.textContent = kitchen;

    cardsMenu.textContent = '';

    containerPromo.classList.add('hide');
    restaurantsSection.classList.add('hide');
    menu.classList.remove('hide');

    getData(`./db/${products}`)
        .then((data) => data.forEach(createCardGood))
        .catch((error) => showError(cardsMenu, error));
}

function saveCart() {
    localStorage.setItem('deliveryCart', JSON.stringify(cart));
}

function toggleModalCart() {
    modalCart.classList.toggle('is-open');

    if (modalCart.classList.contains('is-open')) {
        disableScroll();
    } else {
        enableScroll();
    }
}

function addToCart(event) {
    const target = event.target;
    const buttonAddToCart = target.closest('.button-add-cart');

    if (!buttonAddToCart) {
        return;
    }

    const card = target.closest('.card');
    const title = card.querySelector('.card-title-reg').textContent;
    const cost = card.querySelector('.card-price').textContent;
    const id = card.id;

    const food = cart.find((item) => item.id === id);

    if (food) {
        food.count += 1;
    } else {
        cart.push({ id, title, cost, count: 1 });
    }

    saveCart();
}

function renderCart() {
    modalBody.textContent = '';

    if (!cart.length) {
        modalBody.textContent = 'Кошик порожній';
    }

    cart.forEach(({ id, title, cost, count }) => {
        const itemCart = `
            <div class="food-row">
                <span class="food-name">${title}</span>
                <strong class="food-price">${cost}</strong>
                <div class="food-counter">
                    <button class="counter-button counter-minus" data-id="${id}">-</button>
                    <span class="counter">${count}</span>
                    <button class="counter-button counter-plus" data-id="${id}">+</button>
                </div>
            </div>
        `;

        modalBody.insertAdjacentHTML('beforeend', itemCart);
    });

    const totalPrice = cart.reduce((result, item) => result + parseFloat(item.cost) * item.count, 0);

    modalPrice.textContent = `${totalPrice} ₴`;
}

function changeCount(event) {
    const target = event.target;
    const isMinus = target.classList.contains('counter-minus');
    const isPlus = target.classList.contains('counter-plus');

    if (!isMinus && !isPlus) {
        return;
    }

    const food = cart.find((item) => item.id === target.dataset.id);

    if (isPlus) {
        food.count++;
    } else {
        food.count--;
    }

    if (food.count <= 0) {
        cart = cart.filter((item) => item.id !== food.id);
    }

    saveCart();
    renderCart();
}

function clearCartList() {
    cart.length = 0;

    saveCart();
    renderCart();
}

function onCartOverlayClick(event) {
    if (event.target === modalCart) {
        toggleModalCart();
    }
}

function init() {
    getData('./db/partners.json')
        .then((data) => data.forEach(createCardRestaurant))
        .catch((error) => showError(cardsRestaurants, error));

    cardsRestaurants.addEventListener('click', openGoods);
    cardsMenu.addEventListener('click', addToCart);
    logo.addEventListener('click', showRestaurants);

    cartButton.addEventListener('click', () => {
        renderCart();
        toggleModalCart();
    });
    closeCart.addEventListener('click', toggleModalCart);
    modalCart.addEventListener('click', onCartOverlayClick);
    modalBody.addEventListener('click', changeCount);
    clearCart.addEventListener('click', clearCartList);

    checkAuth();
}

init();
