import axios from 'axios';


const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';


const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});


api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);


export const getProducts = (params = {}) => {
  return api.get('/products', { params });
};

export const searchProducts = (query, category = null) => {
  const params = { name: query };
  if (category && category !== 'All') {
    params.category = category;
  }
  return api.get('/products/search', { params });
};

export const getProduct = (id) => {
  return api.get(`/products/${id}`);
};

export const createProduct = (productData) => {
  return api.post('/products', productData);
};

export const updateProduct = (id, productData) => {
  return api.put(`/products/${id}`, productData);
};

export const deleteProduct = (id) => {
  return api.delete(`/products/${id}`);
};



export const importCSV = (file) => {
  const formData = new FormData();
  formData.append('csvFile', file);
  
  return api.post('/products/import', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

export const exportCSV = () => {
  return api.get('/products/export', {
    responseType: 'blob',
  });
};



export const getInventoryHistory = (id) => {
  return api.get(`/products/${id}/history`);
};

export default api;