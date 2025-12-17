import 'regenerator-runtime';
import '../styles/styles.css'; 
import routes from './routes/routes';
import StoryApi from './data/story-api'; 

const urlBase64ToUint8Array = (base64String) => {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
};


const app = {
  drawerButton: document.getElementById('drawer-button'),
  navigationDrawer: document.getElementById('navigation-drawer'),
  contentContainer: document.getElementById('content'),
  mainContent: document.getElementById('mainContent'),
  logoutBtn: document.getElementById('logoutBtn'),
  loginLink: document.getElementById('loginLink'),
  registerLink: document.getElementById('registerLink'),
  logoutLink: document.getElementById('logoutLink'),
  
  _registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js')
        .then((registration) => {
          console.log('Service Worker registered successfully:', registration);
          this._setupPushNotification(registration); 
        })
        .catch((error) => {
          console.error('Service Worker registration failed:', error);
        });
    }
  },
  
  async _togglePushSubscription(registration, isSubscribed) {
    const publicVapidKey = StoryApi.getVapidPublicKey();
    const subscribeOptions = {
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicVapidKey),
    };

    try {
        let subscription = await registration.pushManager.getSubscription();

        if (isSubscribed) {
            if (subscription) {
                await subscription.unsubscribe();
                await StoryApi.deleteSubscription(subscription);
                alert('Notification turned OFF.');
                return false; 
            }
        } else {
            if (!subscription) {
                subscription = await registration.pushManager.subscribe(subscribeOptions);
                await StoryApi.saveSubscription(subscription);
                alert('Notification turned ON!');
                return true; 
            }
        }
        return isSubscribed; 
    } catch (error) {
        console.error('Push subscription failed:', error);
        alert(`Failed to change notification subscription: ${error.message}`);
        return isSubscribed;
    }
  },

  async _setupPushNotification(registration) {
    const pushToggle = document.getElementById('pushToggle');
    if (!pushToggle || !('PushManager' in window)) return;
    
    let subscription = await registration.pushManager.getSubscription();
    let isSubscribed = !!subscription;

    if (!isSubscribed && localStorage.getItem('userToken')) {
        isSubscribed = await this._togglePushSubscription(registration, false);
    }
    
    pushToggle.checked = isSubscribed;

    pushToggle.addEventListener('change', async (e) => {
        pushToggle.disabled = true; 
        
        const newStatus = await this._togglePushSubscription(registration, !e.target.checked);
        
        pushToggle.checked = newStatus;
        pushToggle.disabled = false;
    });
  },

  updateNavVisibility() {
    if (!this.loginLink || !this.registerLink || !this.logoutLink) {
        return;
    }
    
    const isLoggedIn = localStorage.getItem('userToken');
    if (isLoggedIn) {
      this.loginLink.style.display = 'none';
      this.registerLink.style.display = 'none';
      this.logoutLink.style.display = 'list-item'; 
    } else {
      this.loginLink.style.display = 'list-item';
      this.registerLink.style.display = 'list-item';
      this.logoutLink.style.display = 'none';
    }
  },
  
  async renderPage() {
    this.updateNavVisibility(); 

    const url = window.location.hash.slice(1).toLowerCase();
    const path = url || '/'; 
    const page = routes[path];

    if (page) {
      const renderContent = async () => {
        this.contentContainer.innerHTML = await page.render(); 
        
        if (page.afterRender) {
            page.afterRender();
        }
      };
      
      if (document.startViewTransition) {
        document.startViewTransition(renderContent);
      } else {
        await renderContent();
      }
    } else {
      this.contentContainer.innerHTML = `
        <div class="container" style="text-align: center; padding-top: 50px;">
          <h1>404</h1>
          <p>Halaman tidak ditemukan.</p>
          <a href="#/">Kembali ke Beranda</a>
        </div>
      `;
    }
    
    this.navigationDrawer.classList.remove('open');
  },

  async handleLogout(e) {
    e.preventDefault();
    localStorage.removeItem('userToken');
    alert('Logout berhasil!');
    window.location.hash = '#/login'; 
  },

  init() {
    this._registerServiceWorker(); 

    window.addEventListener('hashchange', () => this.renderPage()); 
    window.addEventListener('load', () => this.renderPage()); 

    if (this.drawerButton) {
        this.drawerButton.addEventListener('click', () => {
            this.navigationDrawer.classList.toggle('open');
        });
    }
    
    if (this.logoutBtn) {
        this.logoutBtn.addEventListener('click', this.handleLogout.bind(this));
    }
    
    this.updateNavVisibility(); 
  },
};

app.init();
export default app;