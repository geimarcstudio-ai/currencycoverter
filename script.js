const currencyFrom = document.getElementById('currency-from');
const currencyTo = document.getElementById('currency-to');
const amountFrom = document.getElementById('amount-from');
const amountTo = document.getElementById('amount-to');
const rateInfo = document.getElementById('rate-info');
const swapBtn = document.getElementById('swap-btn');
const loadingOverlay = document.getElementById('loading-overlay');

let conversionRates = {};

// Open Exchange Rates free endpoint (updated daily, no API key required for this specific public latest endpoint)
const API_URL = 'https://open.er-api.com/v6/latest/USD';

async function fetchRates() {
    try {
        const response = await fetch(API_URL);
        const data = await response.json();
        
        if (data.result === "success") {
            conversionRates = data.rates;
            populateDropdowns(Object.keys(conversionRates));
            
            // Set defaults to popular pair if available
            currencyFrom.value = "USD";
            currencyTo.value = "EUR";
            
            loadingOverlay.classList.add('hidden');
            calculateConversion();
        } else {
            throw new Error("Failed to load rates.");
        }
    } catch (error) {
        alert("Error fetching real-time currency rates. This could be due to network constraints.");
        rateInfo.textContent = "Offline Mode - Rates not available.";
        loadingOverlay.classList.add('hidden');
    }
}

function populateDropdowns(currencies) {
    // Top currencies we want to surface towards the top or just sort them alphabetically
    currencies.sort();
    
    let optionsHTML = '';
    currencies.forEach(currency => {
        optionsHTML += `<option value="${currency}">${currency}</option>`;
    });

    currencyFrom.innerHTML = optionsHTML;
    currencyTo.innerHTML = optionsHTML;
}

function calculateConversion() {
    if (Object.keys(conversionRates).length === 0) return;

    const fromRate = conversionRates[currencyFrom.value];
    const toRate = conversionRates[currencyTo.value];
    
    // Everything is relative to USD in this API payload
    const amountInUSD = parseFloat(amountFrom.value) / fromRate;
    const finalAmount = amountInUSD * toRate;
    
    if (isNaN(finalAmount)) {
        amountTo.value = "";
    } else {
        // Format to 2 decimal places for currencies, or standard representation
        amountTo.value = finalAmount.toFixed(2);
    }

    // Display the single conversion rate cleanly at the bottom
    const singleUnitValue = (1 / fromRate) * toRate;
    rateInfo.textContent = `1 ${currencyFrom.value} = ${singleUnitValue.toFixed(4)} ${currencyTo.value}`;
}

function swapCurrencies() {
    // Trigger CSS animation
    swapBtn.classList.remove('rotate-anim'); // reset
    void swapBtn.offsetWidth; // trigger reflow
    swapBtn.classList.add('rotate-anim');

    // Swap logic
    const tempCurrency = currencyFrom.value;
    currencyFrom.value = currencyTo.value;
    currencyTo.value = tempCurrency;
    
    calculateConversion();
}

// Attach Event Listeners
amountFrom.addEventListener('input', calculateConversion);
currencyFrom.addEventListener('change', calculateConversion);
currencyTo.addEventListener('change', calculateConversion);
swapBtn.addEventListener('click', swapCurrencies);

// Initialize App
fetchRates();
