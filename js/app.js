let map;
let markerLayerGroup;
const bootstrapModal = new bootstrap.Modal(document.getElementById('parkModal'));

document.addEventListener('DOMContentLoaded', async () => {
    initMap();
    await refreshApp();
    setupEventListeners();
});

// Initialize Leaflet Map
function initMap() {
    // Standard map load coordinates
    map = L.map('map').setView([1.3521, 103.8198], 12);
    
    // Load standard highly stable OpenStreetMap layer tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    markerLayerGroup = L.layerGroup().addTo(map);
}

// Fetch from API layer and render data
async function refreshApp() {
    try {
        const parks = await MockParkAPI.getAllParks();
        renderSidebar(parks);
        renderMarkers(parks);
    } catch (error) {
        console.error("Application rendering error:", error);
    }
}

// Render Map Markers
function renderMarkers(parks) {
    markerLayerGroup.clearLayers();
    
    parks.forEach(park => {
        const marker = L.marker([park.lat, park.lng]);
        
        // Popup contains interactive Update and Delete buttons
        const popupContent = `
            <div>
                <h6>${park.name}</h6>
                <p class="text-muted mb-1">⭐ ${park.amenity}</p>
                <button class="btn btn-warning btn-sm me-1" onclick="editParkUI(${park.id})">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="deleteParkUI(${park.id})">Delete</button>
            </div>
        `;
        marker.bindPopup(popupContent);
        markerLayerGroup.addLayer(marker);
    });
}

// Render Sidebar List items
function renderSidebar(parks) {
    const listContainer = document.getElementById('park-list');
    listContainer.innerHTML = '';

    parks.forEach(park => {
        const item = document.createElement('div');
        item.className = 'list-group-item list-group-item-action p-2 border-bottom';
        item.innerHTML = `<h6>${park.name}</h6><small class="text-secondary">${park.amenity}</small>`;
        
        // Clicking a sidebar item pans the map smoothly to the location
        item.addEventListener('click', () => {
            map.setView([park.lat, park.lng], 15);
        });
        listContainer.appendChild(item);
    });
}

// Open modal and pre-fill form data for editing
window.editParkUI = async function(id) {
    const parks = await MockParkAPI.getAllParks();
    const park = parks.find(p => p.id === id);
    if(park) {
        document.getElementById('park-id').value = park.id;
        document.getElementById('park-name').value = park.name;
        document.getElementById('park-lat').value = park.lat;
        document.getElementById('park-lng').value = park.lng;
        document.getElementById('park-amenities').value = park.amenity;
        bootstrapModal.show();
    }
};

// Delete record confirmation routing
window.deleteParkUI = async function(id) {
    if(confirm("Are you sure you want to delete this park profile location?")) {
        await MockParkAPI.deletePark(id);
        await refreshApp();
        map.closePopup();
    }
};

// Form Processing Submissions & Real-Time Search Filtering
function setupEventListeners() {
    const form = document.getElementById('park-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const parkData = {
            id: document.getElementById('park-id').value || null,
            name: document.getElementById('park-name').value,
            lat: parseFloat(document.getElementById('park-lat').value),
            lng: parseFloat(document.getElementById('park-lng').value),
            amenity: document.getElementById('park-amenities').value
        };

        await MockParkAPI.savePark(parkData);
        form.reset();
        document.getElementById('park-id').value = '';
        bootstrapModal.hide();
        await refreshApp();
    });

    document.getElementById('btn-add-park').addEventListener('click', () => {
        form.reset();
        document.getElementById('park-id').value = '';
    });

    // Handle real-time searching inputs
    document.getElementById('search-input').addEventListener('input', async (e) => {
        const query = e.target.value.toLowerCase();
        const allParks = await MockParkAPI.getAllParks();
        const filtered = allParks.filter(p => p.name.toLowerCase().includes(query));
        renderSidebar(filtered);
        renderMarkers(filtered);
    });
}