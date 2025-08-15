## 1. Axios 介绍

Axios 是一个基于 Promise 的 HTTP 客户端，可以用于浏览器和 Node.js。它用于发送 HTTP 请求，如 GET、POST、PUT、DELETE 等，并支持拦截请求和响应、取消请求、自动转换 JSON 数据等功能。

在 Vue 项目中，Axios 是最常用的 HTTP 请求库之一。

## 2. 在 Vue 项目中使用 Axios

### 2.1 安装 Axios

在 Vue 3 项目中，可以通过 npm 或 yarn 安装 Axios：

```
# 使用 npm
npm install axios

# 或使用 yarn
yarn add axios
```

### 2.2 在 Vue 组件中使用 Axios

安装后，你可以在 Vue 组件中直接引入 Axios 并发送请求：

```
<script setup>
import axios from 'axios';
import { ref, onMounted } from 'vue';

const data = ref(null);
const error = ref(null);

onMounted(async () => {
  try {
    const response = await axios.get('https://jsonplaceholder.typicode.com/posts/1');
    data.value = response.data;
  } catch (err) {
    error.value = err;
  }
});
</script>

<template>
  <div>
    <h1>Axios 示例</h1>
    <p v-if="error">请求出错: {{ error.message }}</p>
    <p v-else-if="data">{{ data.title }}</p>
    <p v-else>加载中...</p>
  </div>
</template>
```

## 3. Axios 二次封装

在实际开发中，我们不推荐在每个组件中直接使用 `axios.get` 或 `axios.post`，而是进行二次封装，使其更易维护和复用。

### 3.1 创建 Axios 实例

在 `src/utils` 目录下创建 `request.js`，封装 Axios 实例：
```
import axios from 'axios';

const service = axios.create({
  baseURL: 'https://api.example.com', // 基础 API 地址
  timeout: 5000, // 请求超时时间
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器
service.interceptors.request.use(
  config => {
    // 这里可以添加 token
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// 响应拦截器
service.interceptors.response.use(
  response => {
    return response.data;
  },
  error => {
    console.error('请求错误:', error);
    return Promise.reject(error);
  }
);

export default service;
```

### 3.2 封装 API 请求

在 `src/api` 目录下创建 `user.js` 进行接口封装：

```
import request from '../utils/request';

export function getUserInfo(userId) {
  return request({
    url: `/user/${userId}`,
    method: 'get'
  });
}

export function login(data) {
  return request({
    url: '/auth/login',
    method: 'post',
    data
  });
}
```

### 3.3 在 Vue 组件中使用封装好的 API

```
<script setup>
import { ref, onMounted } from 'vue';
import { getUserInfo } from '@/api/user';

const userInfo = ref(null);
const error = ref(null);

onMounted(async () => {
  try {
    userInfo.value = await getUserInfo(1);
  } catch (err) {
    error.value = err;
  }
});
</script>

<template>
  <div>
    <h1>用户信息</h1>
    <p v-if="error">请求出错: {{ error.message }}</p>
    <p v-else-if="userInfo">{{ userInfo.name }}</p>
    <p v-else>加载中...</p>
  </div>
</template>
```

## 4. 总结

- 直接在 Vue 组件中使用 `axios` 发送 HTTP 请求。
    
- 创建 `request.js` 进行二次封装，添加 `baseURL`、请求拦截器、响应拦截器等。
    
- 在 `api` 目录下封装 API 调用，使代码更加清晰、易维护。
    

这样，整个 Vue 项目的网络请求就变得更清晰、模块化，提高了可维护性和开发效率。