import { openDB } from 'idb';

const DATABASE_NAME = 'storyapp-db';
const DATABASE_VERSION = 1;
const OBJECT_STORE_NAME = 'favorite-stories';

// Membuat atau membuka database
const dbPromise = openDB(DATABASE_NAME, DATABASE_VERSION, {
  upgrade(database) {
    // Membuat Object Store untuk menyimpan cerita favorit (Kriteria 4 Create)
    database.createObjectStore(OBJECT_STORE_NAME, { keyPath: 'id' }); 
  },
});

const IndexedDBUtils = {
  // Ambil semua cerita favorit (Kriteria 4 Read)
  async getAllFavorites() {
    return (await dbPromise).getAll(OBJECT_STORE_NAME);
  },

  // Ambil satu cerita favorit berdasarkan ID
  async getFavorite(id) {
    return (await dbPromise).get(OBJECT_STORE_NAME, id);
  },

  // Tambahkan cerita ke favorit (Kriteria 4 Create)
  async putFavorite(story) {
    return (await dbPromise).put(OBJECT_STORE_NAME, story);
  },

  // Hapus cerita dari favorit (Kriteria 4 Delete)
  async deleteFavorite(id) {
    return (await dbPromise).delete(OBJECT_STORE_NAME, id);
  },
};

export default IndexedDBUtils;