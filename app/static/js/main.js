// Main JavaScript for Airline Demand Analyzer
document.addEventListener('DOMContentLoaded', function() {
    // Initialize date pickers with min date as today
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const todayStr = today.toISOString().split('T')[0];
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    
    // Set min and default dates for departure
    const departureDateInput = document.getElementById('departure-date');
    if (departureDateInput) {
        departureDateInput.min = todayStr;
        departureDateInput.value = todayStr;
        
        // Update return date min date when departure date changes
        departureDateInput.addEventListener('change', function() {
            const returnDateInput = document.getElementById('return-date');
            if (returnDateInput) {
                const selectedDate = new Date(this.value);
                const nextDay = new Date(selectedDate);
                nextDay.setDate(selectedDate.getDate() + 1);
                const nextDayStr = nextDay.toISOString().split('T')[0];
                returnDateInput.min = nextDayStr;
                
                // If return date is before new min date, update it
                if (returnDateInput.value && returnDateInput.value < nextDayStr) {
                    returnDateInput.value = nextDayStr;
                }
            }
        });
    }
    
    // Set min date for return date
    const returnDateInput = document.getElementById('return-date');
    if (returnDateInput) {
        returnDateInput.min = tomorrowStr;
    }
    
    // Initialize airport autocomplete
    initAutocomplete('origin');
    initAutocomplete('destination');
    
    // Handle form submission
    const searchForm = document.getElementById('flight-search-form');
    if (searchForm) {
        searchForm.addEventListener('submit', handleSearch);
    }
    
    // Initialize tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
});

// Airport Autocomplete Functionality
function initAutocomplete(fieldId) {
    const input = document.getElementById(fieldId);
    const suggestionsDiv = document.getElementById(`${fieldId}-suggestions`);
    
    if (!input || !suggestionsDiv) return;
    
    // Show suggestions when input is focused
    input.addEventListener('focus', function() {
        if (this.value.length > 0) {
            fetchAirportSuggestions(this.value, suggestionsDiv, fieldId);
        }
    });
    
    // Handle input changes
    input.addEventListener('input', function() {
        const query = this.value.trim();
        if (query.length > 1) {
            fetchAirportSuggestions(query, suggestionsDiv, fieldId);
        } else {
            suggestionsDiv.style.display = 'none';
        }
    });
    
    // Handle clicks outside to close suggestions
    document.addEventListener('click', function(e) {
        if (e.target !== input) {
            suggestionsDiv.style.display = 'none';
        }
    });
}

// Fetch airport suggestions from the server
function fetchAirportSuggestions(query, container, fieldId) {
    fetch(`/api/airports?q=${encodeURIComponent(query)}`)
        .then(response => response.json())
        .then(data => {
            if (data && data.length > 0) {
                container.innerHTML = '';
                data.forEach(airport => {
                    const div = document.createElement('div');
                    div.textContent = `${airport.city} (${airport.code}) - ${airport.name}`;
                    div.dataset.code = airport.code;
                    div.addEventListener('click', function() {
                        // Set the input value to the airport code
                        document.getElementById(fieldId).value = airport.code;
                        container.style.display = 'none';
                    });
                    container.appendChild(div);
                });
                container.style.display = 'block';
            } else {
                container.style.display = 'none';
            }
        })
        .catch(error => {
            console.error('Error fetching airport suggestions:', error);
            container.style.display = 'none';
            
            // Fallback to static data if API fails
            if (query.length > 0) {
                const airports = [
                    { code: 'SYD', name: 'Sydney Airport', city: 'Sydney' },
                    { code: 'MEL', name: 'Melbourne Airport', city: 'Melbourne' },
                    { code: 'BNE', name: 'Brisbane Airport', city: 'Brisbane' },
                    { code: 'PER', name: 'Perth Airport', city: 'Perth' },
                    { code: 'ADL', name: 'Adelaide Airport', city: 'Adelaide' },
                    { code: 'CBR', name: 'Canberra Airport', city: 'Canberra' },
                    { code: 'HBA', name: 'Hobart Airport', city: 'Hobart' },
                    { code: 'DRW', name: 'Darwin International Airport', city: 'Darwin' },
                    { code: 'CNS', name: 'Cairns Airport', city: 'Cairns' },
                    { code: 'OOL', name: 'Gold Coast Airport', city: 'Gold Coast' }
                ];
                
                const filtered = airports.filter(airport => 
                    airport.code.toLowerCase().includes(query.toLowerCase()) ||
                    airport.city.toLowerCase().includes(query.toLowerCase()) ||
                    airport.name.toLowerCase().includes(query.toLowerCase())
                );
                
                container.innerHTML = '';
                filtered.forEach(airport => {
                    const div = document.createElement('div');
                    div.textContent = `${airport.city} (${airport.code}) - ${airport.name}`;
                    div.dataset.code = airport.code;
                    div.addEventListener('click', function() {
                        document.getElementById(fieldId).value = airport.code;
                        container.style.display = 'none';
                    });
                    container.appendChild(div);
                });
                
                if (filtered.length > 0) {
                    container.style.display = 'block';
                }
            }
        });
}

// Handle flight search form submission
function handleSearch(e) {
    e.preventDefault();
    
    // Show loading spinner
    const loadingSpinner = document.getElementById('loading-spinner');
    const resultsSection = document.getElementById('results');
    const flightResults = document.getElementById('flight-results');
    
    if (loadingSpinner) loadingSpinner.classList.remove('d-none');
    if (flightResults) flightResults.innerHTML = '';
    if (resultsSection) resultsSection.classList.remove('d-none');
    
    // Get form data
    const origin = document.getElementById('origin').value;
    const destination = document.getElementById('destination').value;
    const formData = {
        origin: origin,
        destination: destination,
        start_date: document.getElementById('departure-date').value,
        end_date: document.getElementById('return-date').value || '',
        adults: 1  // Default to 1 adult
    };
    
    // Validate form
    if (!formData.origin || !formData.destination || !formData.start_date) {
        showAlert('Please fill in all required fields', 'danger');
        if (loadingSpinner) loadingSpinner.classList.add('d-none');
        return;
    }
    
    // Build API URL with query parameters
    const params = new URLSearchParams({
        origin: formData.origin,
        destination: formData.destination,
        start_date: formData.start_date,
        end_date: formData.end_date || ''
    });
    
    // Fetch flight data
    fetch(`/api/flights?${params.toString()}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            if (loadingSpinner) loadingSpinner.classList.add('d-none');
            
            // Process and display the data
            if (data.data && data.data.length > 0) {
                displayFlightResults(data.data);
                updatePriceFilters(data.data);
                updateAirlineFilters(data.data);
                
                // Refresh the trends chart with updated search data
                loadTrendCharts();
            } else {
                showAlert('No flights found for the selected criteria. Please try different dates or routes.', 'info');
            }
        })
        .catch(error => {
            console.error('Error fetching flight data:', error);
            if (loadingSpinner) loadingSpinner.classList.add('d-none');
            
            // Show mock data in case of API failure
            showMockData();
            
            // Show error message
            showAlert('Unable to fetch live flight data. Showing sample data for demonstration purposes.', 'warning');
        });
}

// Display flight results
function displayFlightResults(flights) {
    const flightResults = document.getElementById('flight-results');
    if (!flightResults) return;
    
    // Clear previous results
    flightResults.innerHTML = '';
    
    // Sort flights by price (lowest first)
    flights.sort((a, b) => a.price - b.price);
    
    // Create flight cards
    flights.forEach(flight => {
        const flightCard = document.createElement('div');
        flightCard.className = 'flight-card d-flex justify-content-between align-items-center mb-3 p-3';
        
        // Format price
        const price = new Intl.NumberFormat('en-AU', {
            style: 'currency',
            currency: 'AUD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(flight.price);
        
        // Format time
        const formatTime = (dateTimeStr) => {
            if (!dateTimeStr) return 'N/A';
            const date = new Date(dateTimeStr);
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        };
        
        // Calculate duration
        const calculateDuration = (departure, arrival) => {
            if (!departure || !arrival) return 'N/A';
            
            const depTime = new Date(departure);
            const arrTime = new Date(arrival);
            
            // Calculate duration in minutes
            const durationMs = arrTime - depTime;
            const durationMins = Math.floor(durationMs / (1000 * 60));
            
            // Convert to hours and minutes
            const hours = Math.floor(durationMins / 60);
            const mins = durationMins % 60;
            
            return `${hours}h ${mins}m`;
        };
        
        const departureTime = formatTime(flight.departure.scheduled);
        const arrivalTime = formatTime(flight.arrival.scheduled);
        const duration = calculateDuration(flight.departure.scheduled, flight.arrival.scheduled);
        
        // Create flight card HTML
        flightCard.innerHTML = `
            <div class="d-flex align-items-center">
                <div class="airline-logo me-3">
                    <i class="fas fa-plane fa-2x text-primary"></i>
                </div>
                <div>
                    <div class="d-flex align-items-center">
                        <h5 class="mb-0 me-2">${flight.airline}</h5>
                        <span class="badge bg-secondary">${flight.flight_number}</span>
                    </div>
                    <div class="text-muted small">${flight.departure.airport} (${flight.departure.iata}) → ${flight.arrival.airport} (${flight.arrival.iata})</div>
                </div>
            </div>
            <div class="text-center">
                <div class="flight-time">${departureTime} - ${arrivalTime}</div>
                <div class="flight-duration">${duration}</div>
                <div class="small text-muted">${flight.status}</div>
            </div>
            <div class="text-end">
                <div class="flight-price">${price}</div>
                <div class="text-muted small">${flight.return_date ? 'Return' : 'One way'}</div>
                <button class="btn btn-sm btn-outline-primary mt-2">Select</button>
            </div>
        `;
        
        flightResults.appendChild(flightCard);
    });
}

// Update price range filter based on flight data
function updatePriceFilters(flights) {
    if (!flights || flights.length === 0) return;
    
    // Get min and max prices
    const prices = flights.map(flight => flight.price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    
    // Update price range display
    const priceMinElement = document.getElementById('price-min');
    const priceMaxElement = document.getElementById('price-max');
    
    if (priceMinElement) {
        priceMinElement.textContent = `$${Math.floor(minPrice)}`;
    }
    
    if (priceMaxElement) {
        priceMaxElement.textContent = `$${Math.ceil(maxPrice)}`;
    }
    
    // Initialize price range slider (if using a library like noUiSlider)
    // This is a placeholder - you would need to implement the actual slider functionality
    // or integrate with a library of your choice
}

// Update airline filters based on available flights
function updateAirlineFilters(flights) {
    const airlineFilters = document.getElementById('airline-filters');
    if (!airlineFilters) return;
    
    // Get unique airlines
    const airlines = [...new Set(flights.map(flight => flight.airline))];
    
    // Clear previous filters
    airlineFilters.innerHTML = '';
    
    // Add checkboxes for each airline
    airlines.forEach(airline => {
        const div = document.createElement('div');
        div.className = 'form-check';
        div.innerHTML = `
            <input class="form-check-input airline-filter" type="checkbox" value="${airline}" id="filter-${airline}" checked>
            <label class="form-check-label" for="filter-${airline}">
                ${airline}
            </label>
        `;
        airlineFilters.appendChild(div);
    });
    
    // Add event listeners to airline filters
    document.querySelectorAll('.airline-filter').forEach(checkbox => {
        checkbox.addEventListener('change', applyFilters);
    });
}

// Apply filters to flight results
function applyFilters() {
    // Get selected airlines
    const selectedAirlines = [];
    document.querySelectorAll('.airline-filter:checked').forEach(checkbox => {
        selectedAirlines.push(checkbox.value.trim().toLowerCase());
    });
    
    // Get direct flights only filter
    const directOnly = document.getElementById('direct-only')?.checked || false;
    
    // Get all flight cards
    const flightCards = document.querySelectorAll('.flight-card');
    
    // If no filters are selected, show all flights
    if (selectedAirlines.length === 0 && !directOnly) {
        flightCards.forEach(card => {
            card.style.display = 'flex';
        });
        return;
    }
    
    // Apply filters to each flight card
    flightCards.forEach(card => {
        // Get airline name from the card
        const airlineElement = card.querySelector('.airline-name');
        const airline = airlineElement ? airlineElement.textContent.trim().toLowerCase() : '';
        
        // Check if flight is direct
        const isDirect = card.getAttribute('data-direct') === 'true';
        
        // Check if card matches all active filters
        const matchesAirline = selectedAirlines.length === 0 || 
                             selectedAirlines.some(a => airline.includes(a));
        const matchesDirectFilter = !directOnly || isDirect;
        
        // Show or hide the card based on filters
        card.style.display = (matchesAirline && matchesDirectFilter) ? 'flex' : 'none';
    });
}

// Show mock data for demonstration
function showMockData() {
    const mockFlights = [
        {
            airline: 'Qantas',
            flight_number: 'QF400',
            departure: {
                airport: 'Sydney Airport',
                iata: 'SYD',
                scheduled: new Date(Date.now() + 3600000 * 2).toISOString(),
                terminal: '3',
                gate: '15'
            },
            arrival: {
                airport: 'Melbourne Airport',
                iata: 'MEL',
                scheduled: new Date(Date.now() + 3600000 * 3.5).toISOString(),
                terminal: '1',
                gate: '24'
            },
            status: 'Scheduled',
            price: 199,
            currency: 'AUD',
            duration: '1h 30m'
        },
        {
            airline: 'Virgin Australia',
            flight_number: 'VA800',
            departure: {
                airport: 'Sydney Airport',
                iata: 'SYD',
                scheduled: new Date(Date.now() + 3600000 * 4).toISOString(),
                terminal: '2',
                gate: '32'
            },
            arrival: {
                airport: 'Melbourne Airport',
                iata: 'MEL',
                scheduled: new Date(Date.now() + 3600000 * 5.5).toISOString(),
                terminal: '3',
                gate: '18'
            },
            status: 'Scheduled',
            price: 175,
            currency: 'AUD',
            duration: '1h 30m'
        },
        {
            airline: 'Jetstar',
            flight_number: 'JQ500',
            departure: {
                airport: 'Sydney Airport',
                iata: 'SYD',
                scheduled: new Date(Date.now() + 3600000 * 6).toISOString(),
                terminal: '2',
                gate: '45'
            },
            arrival: {
                airport: 'Melbourne Airport',
                iata: 'MEL',
                scheduled: new Date(Date.now() + 3600000 * 7.5).toISOString(),
                terminal: '4',
                gate: '12'
            },
            status: 'Scheduled',
            price: 149,
            currency: 'AUD',
            duration: '1h 30m'
        }
    ];
    
    displayFlightResults(mockFlights);
    updatePriceFilters(mockFlights);
    updateAirlineFilters(mockFlights);
}

// Show alert message
function showAlert(message, type = 'info') {
    // Create alert element
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.role = 'alert';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    
    // Add to the top of the results section
    const resultsSection = document.getElementById('results');
    if (resultsSection) {
        resultsSection.insertBefore(alertDiv, resultsSection.firstChild);
    } else {
        // If no results section, add to the top of the page
        const container = document.querySelector('.container');
        if (container) {
            container.insertBefore(alertDiv, container.firstChild);
        } else {
            document.body.insertBefore(alertDiv, document.body.firstChild);
        }
    }
    
    // Auto-remove alert after 5 seconds
    setTimeout(() => {
        const alert = bootstrap.Alert.getOrCreateInstance(alertDiv);
        alert.close();
    }, 5000);
}

// Initialize tooltips when document is ready
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
});
