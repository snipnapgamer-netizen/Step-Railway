

const API_BASE = 'https://railway.stepprojects.ge/api';

const fallbackStations = [
  { id: '35e636e4-067f-46a9-946e-e460e6db732e', name: 'თბილისი', stationNumber: '1' },
  { id: '6b5870e8-b4ac-4c9a-a48d-39284c76bbb9', name: 'ბათუმი', stationNumber: '2' },
  { id: '6cde1ee9-17a1-4378-80ee-ec45c0114361', name: 'ფოთი', stationNumber: '3' }
];

const fallbackTrains = [
  { id: 'train-1', number: 812, from: 'თბილისი', to: 'ბათუმი', departure: '08:00', arrive: '13:20', duration: '5სთ 20წთ' },
  { id: 'train-2', number: 804, from: 'თბილისი', to: 'ბათუმი', departure: '17:20', arrive: '22:35', duration: '5სთ 15წთ' },
  { id: 'train-3', number: 872, from: 'თბილისი', to: 'ფოთი', departure: '09:10', arrive: '13:30', duration: '4სთ 20წთ' },
  { id: 'train-4', number: 873, from: 'ბათუმი', to: 'თბილისი', departure: '10:45', arrive: '16:05', duration: '5სთ 20წთ' },
  { id: 'train-5', number: 645, from: 'ფოთი', to: 'თბილისი', departure: '14:15', arrive: '18:35', duration: '4სთ 20წთ' },
  { id: 'train-6', number: 901, from: 'ბათუმი', to: 'ფოთი', departure: '12:00', arrive: '14:05', duration: '2სთ 05წთ' }
];

const WAGON_CLASSES = [
  { key: 'business', label: 'Business Class', wagonNumber: 1, price: 90 },
  { key: 'first', label: 'First Class', wagonNumber: 2, price: 70 },
  { key: 'second', label: 'Second Class', wagonNumber: 3, price: 35 }
];

function safeFetch(url, options) {
  return fetch(url, options || {})
    .then(function (response) {
      if (!response.ok) {
        throw new Error('Request failed');
      }
      return response.json();
    })
    .catch(function () {
      return null;
    });
}

function getStations() {
  return safeFetch(API_BASE + '/stations').then(function (data) {
    return Array.isArray(data) && data.length ? data : fallbackStations;
  });
}

function getTrains() {
  return safeFetch(API_BASE + '/trains').then(function (data) {
    if (Array.isArray(data) && data.length) {
      return data.map(function (train, index) {
        return {
          id: train.id || ('api-train-' + index),
          number: train.number || train.trainNumber || 800 + index,
          from: train.from || train.fromName || train.departureStation || 'თბილისი',
          to: train.to || train.toName || train.arriveStation || 'ბათუმი',
          departure: train.departure || train.departureTime || '08:00',
          arrive: train.arrive || train.arrival || train.arriveTime || '13:20',
          duration: train.duration || '5სთ 20წთ'
        };
      });
    }

    return fallbackTrains;
  });
}

function saveSearch(searchData) {
  localStorage.setItem('railwaySearch', JSON.stringify(searchData));
}

function getSearch() {
  return JSON.parse(localStorage.getItem('railwaySearch') || 'null');
}

function saveSelectedTrain(train) {
  localStorage.setItem('selectedTrain', JSON.stringify(train));
}

function getSelectedTrain() {
  return JSON.parse(localStorage.getItem('selectedTrain') || 'null');
}

function getStoredTickets() {
  return JSON.parse(localStorage.getItem('railwayTickets') || '[]');
}

function saveStoredTickets(tickets) {
  localStorage.setItem('railwayTickets', JSON.stringify(tickets));
}

function getStoredUser() {
  return JSON.parse(localStorage.getItem('railwayUser') || 'null');
}

function saveStoredUser(user) {
  localStorage.setItem('railwayUser', JSON.stringify(user));
}

function clearStoredUser() {
  localStorage.removeItem('railwayUser');
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return String(date.getDate()).padStart(2, '0') + '.'
    + String(date.getMonth() + 1).padStart(2, '0') + '.'
    + date.getFullYear();
}

function createTicketId() {
  return 'TKT-' + Math.floor(100000 + Math.random() * 900000);
}

function getInitials(name, surname) {
  const first = name ? name.charAt(0).toUpperCase() : '';
  const second = surname ? surname.charAt(0).toUpperCase() : '';
  return first + second;
}

function getWagonClassData(classKey) {
  return WAGON_CLASSES.find(function (item) {
    return item.key === classKey;
  }) || null;
}

function getSeatMap() {
  const seats = [];
  const rows = 10;
  const letters = ['A', 'B', 'C', 'D'];

  for (let i = 1; i <= rows; i += 1) {
    for (let j = 0; j < letters.length; j += 1) {
      seats.push(i + letters[j]);
    }
  }

  return seats;
}

function renderHeaderAuth() {
  const authArea = document.getElementById('auth-area');
  const authModal = document.getElementById('auth-modal');
  const authForm = document.getElementById('auth-form');

  if (!authArea) return;

  const user = getStoredUser();

  if (user) {
    authArea.innerHTML = `
      <div class="profile-chip">
        <div class="profile-avatar">${getInitials(user.name, user.surname)}</div>
        <div class="profile-meta">
          <strong>${user.name} ${user.surname}</strong>
        </div>
      </div>
    `;
    return;
  }

  authArea.innerHTML = `
    <button type="button" class="header-action register-btn" id="open-auth-btn">რეგისტრაცია</button>
  `;

  const openBtn = document.getElementById('open-auth-btn');

  if (openBtn && authModal) {
    openBtn.addEventListener('click', function () {
      authModal.classList.remove('hidden');
    });
  }

  if (authModal) {
    authModal.addEventListener('click', function (event) {
      if (event.target === authModal || event.target.classList.contains('auth-close')) {
        authModal.classList.add('hidden');
      }
    });
  }

  if (authForm) {
    authForm.addEventListener('submit', function (event) {
      event.preventDefault();

      const formData = new FormData(authForm);
      const userData = {
        name: String(formData.get('reg-name') || '').trim(),
        surname: String(formData.get('reg-surname') || '').trim(),
        email: String(formData.get('reg-email') || '').trim(),
        password: String(formData.get('reg-password') || '').trim()
      };

      if (!userData.name || !userData.surname || !userData.email || !userData.password) {
        alert('გთხოვთ შეავსოთ ყველა ველი');
        return;
      }

      saveStoredUser(userData);
      authModal.classList.add('hidden');
      renderHeaderAuth();
    });
  }
}