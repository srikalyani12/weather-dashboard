const apiKey = 'a8dddff9ab8c5a2eb36f629d93db75be'; 
let unit = 'metric'; // Default unit is Celsius

//-- State → City Mapping --
const stateCityMap = {
    'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Tirupati'],
    'Arunachal Pradesh': ['Itanagar', 'Tawang', 'Ziro'],
    'Assam': ['Guwahati', 'Silchar', 'Dibrugarh', 'Jorhat'],
    'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur'],
    'Chhattisgarh': ['Raipur', 'Bilaspur', 'Durg', 'Korba'],
    'Delhi': ['New Delhi', 'Delhi Cantt', 'Dwarka', 'Rohini'],
    'Goa': ['Panaji', 'Margao', 'Vasco da Gama'],
    'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Gandhinagar'],
    'Haryana': ['Gurugram', 'Faridabad', 'Panipat', 'Karnal', 'Ambala'],
    'Himachal Pradesh': ['Shimla', 'Dharamshala', 'Kullu', 'Manali'],
    'Jammu & Kashmir': ['Srinagar', 'Jammu', 'Anantnag'],
    'Jharkhand': ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro'],
    'Karnataka': ['Bangalore', 'Mysore', 'Mangalore', 'Hubli', 'Belgaum', 'Kalaburagi'],
    'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Kollam', 'Thrissur', 'Alappuzha'],
    'Ladakh': ['Leh', 'Kargil'],
    'Madhya Pradesh': ['Indore', 'Bhopal', 'Gwalior', 'Jabalpur', 'Ujjain'],
    'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Thane', 'Solapur', 'Kolhapur'],
    'Manipur': ['Imphal', 'Thoubal', 'Churachandpur'],
    'Meghalaya': ['Shillong', 'Tura', 'Nongstoin'],
    'Mizoram': ['Aizawl', 'Lunglei', 'Saiha'],
    'Nagaland': ['Kohima', 'Dimapur', 'Mokokchung'],
    'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Puri', 'Sambalpur'],
    'Puducherry': ['Puducherry', 'Karaikal', 'Mahe', 'Yanam'],
    'Punjab': ['Chandigarh', 'Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala'],
    'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Ajmer', 'Bikaner', 'Kota'],
    'Sikkim': ['Gangtok', 'Namchi', 'Gyalshing'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Erode'],
    'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar'],
    'Tripura': ['Agartala', 'Udaipur', 'Ambassa'],
    'Uttarakhand': ['Dehradun', 'Haridwar', 'Rishikesh', 'Nainital'],
    'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra', 'Varanasi', 'Meerut', 'Ghaziabad'],
    'West Bengal': ['Kolkata', 'Darjeeling', 'Siliguri', 'Howrah', 'Durgapur']
};

// -- Populate City Dropdown --
document.getElementById('stateSelect').addEventListener('change', () => {
    const state = document.getElementById('stateSelect').value;
    const citySelect = document.getElementById('citySelect');
    citySelect.innerHTML = '<option value="">Select a City</option>';

    if (stateCityMap[state]) {
        stateCityMap[state].forEach(city => {
            const option = document.createElement('option');
            option.value = city;
            option.textContent = city;
            citySelect.appendChild(option);
        });
    }
});

//-- Event Listeners --
document.getElementById('searchBtn').addEventListener('click', () => {
    const city = document.getElementById('citySelect').value.trim();
    if (city) {
        fetchWeather(city);
    } else {
        showError('Please select a valid city.');
    }
});
document.getElementById('geolocationBtn').addEventListener('click', () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            async position => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;

                try {
                    // Reverse geocode to get exact city name
                    const geoResponse = await fetch(`https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${apiKey}`);
                    const geoData = await geoResponse.json();

                    if (geoData && geoData.length > 0) {
                        const city = geoData[0].name;
                        fetchWeather(city); // Fetch weather using exact city
                    } else {
                        showError('Unable to determine your city.');
                    }
                } catch (err) {
                    showError('Unable to fetch your location.');
                }
            },
            error => {
                if (error.code === error.PERMISSION_DENIED) {
                    showError('Location access denied.');
                } else {
                    showError('Unable to get your location.');
                }
            }
        );
    } else {
        showError('Geolocation not supported.');
    }
});


document.getElementById('geolocationBtn').addEventListener('click', () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(position => {
            fetchWeatherByCoords(position.coords.latitude, position.coords.longitude);
        }, () => showError('Location access denied.'));
    } else {
        showError('Geolocation not supported.');
    }
});

document.getElementById('toggleUnitBtn').addEventListener('click', () => {
    unit = unit === 'metric' ? 'imperial' : 'metric';
    const city = document.getElementById('citySelect').value.trim();
    if (city) fetchWeather(city);
});

// -- Error Handling --
function showError(message) {
    const errorMsg = document.getElementById('errorMsg');
    errorMsg.textContent = message;
    errorMsg.classList.remove('d-none');
}

function clearError() {
    document.getElementById('errorMsg').classList.add('d-none');
}

// -- Fetch Weather --
function fetchWeather(city) {
    clearError();
    fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=${unit}`)
        .then(response => {
            if (!response.ok) throw new Error('City not found. Please check spelling.');
            return response.json();
        })
        .then(data => {
            displayWeather(data);
            fetchForecast(data.coord.lat, data.coord.lon);
            addToFavorites(data.name);
        })
        .catch(err => showError(err.message));
}

function fetchWeatherByCoords(lat, lon) {
    clearError();
    fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=${unit}`)
        .then(response => {
            if (!response.ok) throw new Error('Location weather not available');
            return response.json();
        })
        .then(data => {
            displayWeather(data);
            fetchForecast(lat, lon);
            addToFavorites(data.name);
        })
        .catch(err => showError(err.message));
}

// -- Convert UNIX timestamp to local time --
function convertTime(timestamp, timezoneOffset) {
    const date = new Date((timestamp + timezoneOffset) * 1000);
    const hours = date.getUTCHours().toString().padStart(2, '0');
    const minutes = date.getUTCMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
}

// -- Display Weather --
function displayWeather(data) {
    const weatherDisplay = document.getElementById('weatherDisplay');
    const timezoneOffset = data.timezone;

    const sunrise = convertTime(data.sys.sunrise, timezoneOffset);
    const sunset = convertTime(data.sys.sunset, timezoneOffset);

    weatherDisplay.innerHTML = `
        <div class="card p-3 text-center">
            <h2>${data.name}</h2>
            <p><strong>Temperature:</strong> ${data.main.temp}° ${unit === 'metric' ? 'C' : 'F'}</p>
            <p><strong>Humidity:</strong> ${data.main.humidity}%</p>
            <p><strong>Wind Speed:</strong> ${data.wind.speed} ${unit === 'metric' ? 'm/s' : 'mph'}</p>
            <p><strong>Condition:</strong> ${data.weather[0].description}</p>
            <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png" class="weather-icon"/>
            <p><strong>Sunrise:</strong> ${sunrise} | <strong>Sunset:</strong> ${sunset}</p>
        </div>
    `;
}

// ------------------ Fetch Forecast ------------------
function fetchForecast(lat, lon) {
    fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=${unit}`)
        .then(response => response.json())
        .then(data => displayForecast(data))
        .catch(() => showError('Forecast not available'));
}

// ------------------ Display Forecast (5 Days with Day & Date) ------------------
function displayForecast(data) {
    const forecastDisplay = document.getElementById('forecastDisplay');
    forecastDisplay.innerHTML = '';

    const days = {};
    data.list.forEach(forecast => {
        const date = forecast.dt_txt.split(' ')[0];
        if (!days[date] && Object.keys(days).length < 5) {
            days[date] = forecast;
        }
    });

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    Object.values(days).forEach(forecast => {
        const dateObj = new Date(forecast.dt * 1000);
        const dayName = dayNames[dateObj.getDay()];
        const day = dateObj.getDate().toString().padStart(2, '0');
        const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
        const year = dateObj.getFullYear();
        const formattedDate = `${day}/${month}/${year}`;

        const iconUrl = `https://openweathermap.org/img/wn/${forecast.weather[0].icon}.png`;
        const temp = forecast.main.temp;

        const card = document.createElement('div');
        card.className = 'card forecast-card text-center p-3';
        card.innerHTML = `
            <h5>${dayName} | ${formattedDate}</h5>
            <div class="icon-container" style="background-color: rgba(255,255,255,0.2); border-radius: 50%; padding: 10px;">
                <img src="${iconUrl}" alt="icon" style="width:60px; height:60px;">
            </div>
            <p>${forecast.weather[0].description}</p>
            <p>${temp}° ${unit === 'metric' ? 'C' : 'F'}</p>
        `;
        forecastDisplay.appendChild(card);
    });
}

// ------------------ Favorites ------------------
function addToFavorites(city) {
    let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    if (!favorites.includes(city)) {
        favorites.push(city);
        localStorage.setItem('favorites', JSON.stringify(favorites));
    }
    displayFavorites();
}

function displayFavorites() {
    const favoritesDisplay = document.getElementById('favoritesDisplay');
    favoritesDisplay.innerHTML = '';
    const favorites = JSON.parse(localStorage.getItem('favorites')) || [];

    favorites.forEach(city => {
        const btn = document.createElement('button');
        btn.className = 'btn btn-info';
        btn.textContent = city;
        btn.onclick = () => fetchWeather(city);

        const removeBtn = document.createElement('button');
        removeBtn.className = 'btn btn-danger ms-2';
        removeBtn.textContent = 'Remove';
        removeBtn.onclick = () => {
            const newFavorites = favorites.filter(fav => fav !== city);
            localStorage.setItem('favorites', JSON.stringify(newFavorites));
            displayFavorites();
        };

        const container = document.createElement('div');
        container.className = 'd-flex align-items-center mb-2';
        container.appendChild(btn);
        container.appendChild(removeBtn);

        favoritesDisplay.appendChild(container);
    });
}

// ------------------ On Page Load ------------------
window.onload = () => displayFavorites();
