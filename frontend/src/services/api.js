import axios from 'axios';

const api = axios.create({
<<<<<<< HEAD
  baseURL: 'http://localhost:3000',
  timeout: 10000,
=======
    baseURL: 'http://localhost:3000',
    timeout: 10000,
>>>>>>> eff0f5f066a9d3ae8eedcc29ca33b9924cfd6c4e
});

export default api;