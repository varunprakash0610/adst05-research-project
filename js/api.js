const MockParkAPI = {
    // Read (Get All)
    async getAllParks() {
        return new Promise((resolve) => {
            setTimeout(() => {
                let data = localStorage.getItem('dog_parks');
                if (!data) {
                    // Seed initial data points around Singapore coordinates
                    const initialData = [
                        { id: 1, name: "Sunnyvale Dog Run", lat: 1.3521, lng: 103.8198, amenity: "Fenced Area" },
                        { id: 2, name: "Bishan Bark Park", lat: 1.3600, lng: 103.8480, amenity: "Agility Course" }
                    ];
                    localStorage.setItem('dog_parks', JSON.stringify(initialData));
                    data = JSON.stringify(initialData);
                }
                resolve(JSON.parse(data));
            }, 200);
        });
    },

    // Create & Update
    async savePark(park) {
        return new Promise((resolve) => {
            let parks = JSON.parse(localStorage.getItem('dog_parks')) || [];
            if (park.id) {
                // Update existing record
                parks = parks.map(p => p.id === parseInt(park.id) ? { ...park, id: parseInt(park.id) } : p);
            } else {
                // Create brand new record
                park.id = Date.now();
                parks.push(park);
            }
            localStorage.setItem('dog_parks', JSON.stringify(parks));
            resolve(park);
        });
    },

    // Delete
    async deletePark(id) {
        return new Promise((resolve) => {
            let parks = JSON.parse(localStorage.getItem('dog_parks')) || [];
            parks = parks.filter(p => p.id !== parseInt(id));
            localStorage.setItem('dog_parks', JSON.stringify(parks));
            resolve({ success: true });
        });
    }
};