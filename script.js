function updateDateTime() {
    const now = new Date();
    
    // Formatting local date
    const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const formattedDate = now.toLocaleDateString('en-US', dateOptions);
    
    // Split into Day and Date for styling
    const parts = formattedDate.split(', ');
    const dayName = parts[0];
    const restOfDate = parts.slice(1).join(', ');
    
    const timeOptions = {
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit', 
        hour12: false 
    };
    const localTime = now.toLocaleTimeString('en-US', timeOptions);
    
    const dateDisplay = document.getElementById('date-display');
    if (dateDisplay) {
        dateDisplay.innerHTML = `<strong>${dayName}</strong> ${restOfDate} ${localTime}`;
    }
}

// Initial call to avoid delay
updateDateTime();

// Update every second
setInterval(updateDateTime, 1000);

// Fetch exchange rates
async function fetchExchangeRates() {
    const exchangeRatesEl = document.getElementById('exchange-rates');
    if (!exchangeRatesEl) return;

    try {
        const response = await fetch('https://api.exchangerate-api.com/v4/latest/JPY');
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        
        // Calculate rates based on JPY base
        const jpyToUsd = (1 / data.rates.USD).toFixed(2);
        const jpyToCny = (1 / data.rates.CNY).toFixed(2);
        const jpyToVnd = data.rates.VND.toFixed(2); // 1 JPY = X VND is more standard
        
        exchangeRatesEl.innerHTML = `
            <div class="exchange-item" title="US Dollar">
                <span class="exchange-label">USD/JPY</span>
                <span class="exchange-value">¥${jpyToUsd}</span>
            </div>
            <div class="exchange-item" title="Chinese Yuan">
                <span class="exchange-label">CNY/JPY</span>
                <span class="exchange-value">¥${jpyToCny}</span>
            </div>
            <div class="exchange-item" title="Vietnamese Dong">
                <span class="exchange-label">JPY/VND</span>
                <span class="exchange-value">₫${jpyToVnd}</span>
            </div>
        `;
    } catch (error) {
        console.error('Error fetching exchange rates:', error);
        exchangeRatesEl.innerHTML = `<span class="exchange-label" style="color: #f87171;">Failed to load rates</span>`;
    }
}

// Fetch rates on load
fetchExchangeRates();
// Refresh rates every hour
setInterval(fetchExchangeRates, 3600000);
