import L from 'leaflet'; 
import StoryApi from '../../data/story-api';
import 'leaflet/dist/leaflet.css'; 

const AddStory = {
  selectedLocation: { lat: null, lon: null }, 
  map: null,
  marker: null,

  async render() {
    return `
      <section class="container" style="view-transition-name: page-header;">
        <h1>Bagikan Cerita Lokasi Baru</h1>
        <form id="addStoryForm">
          
          <div class="form-group">
            <label for="description">Deskripsi Cerita</label>
            <textarea id="description" required rows="5"></textarea>
          </div>

          <div class="form-group">
            <label for="photoFile">Unggah Foto</label>
            <input type="file" id="photoFile" required accept="image/*">
          </div>
          
          <h2>Pilih Lokasi</h2>
          <p style="margin-bottom: 10px;">Klik pada peta untuk menentukan lokasi cerita Anda.</p>
          
          <div id="add-map" style="height: 400px; width: 100%;"></div> 
          
          <p id="location-status" style="margin-top: 10px; font-weight: bold;">Lokasi: Belum dipilih</p>

          <p id="message-status" style="color: red; margin-bottom: 15px; margin-top: 15px;"></p>
          <button type="submit">Unggah Cerita</button>
        </form>
      </section>
    `;
  },

  async afterRender() {
    if (!localStorage.getItem('userToken')) {
        window.location.hash = '#/login';
        return;
    }
    
    // --- Logika peta ---
    const locationStatus = document.getElementById('location-status');
    // ... (map init logic) ...
    // ... (map event listeners) ...
    
    // --- Logika Submit Form ---
    const form = document.getElementById('addStoryForm');
    const messageStatus = document.getElementById('message-status');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      messageStatus.textContent = '';
      
      const description = document.getElementById('description').value;
      const photoFile = document.getElementById('photoFile').files[0]; // ID diperbarui di sini

      if (!this.selectedLocation.lat || !this.selectedLocation.lon) {
        messageStatus.textContent = 'Mohon pilih lokasi pada peta.';
        return;
      }

      if (!photoFile) {
        messageStatus.textContent = 'Mohon unggah file foto.';
        return;
      }
      
      try {
        messageStatus.textContent = 'Mengunggah cerita...';
        
        await StoryApi.addNewStory({
          description: description,
          lat: this.selectedLocation.lat,
          lon: this.selectedLocation.lon,
          photo: photoFile, 
        });

        alert('Cerita berhasil diunggah!');
        window.location.hash = '#/'; 
      } catch (error) {
        messageStatus.textContent = `Gagal mengunggah cerita: ${error.message}`;
      }
    });
  },
};

export default AddStory;