<h1 align="center">Ecommerce System (MERN)</h1>

<p align="center">
  Hệ thống bán hàng online với kiến trúc tách lớp Backend API + 2 Frontend (Customer/Admin),<br/>
  hỗ trợ JWT auth, quản lý đơn hàng và triển khai bằng Docker Compose.
</p>

<p align="center">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-16+-339933?logo=node.js&logoColor=white">
  <img alt="Express" src="https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-17.x-61DAFB?logo=react&logoColor=000">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white">
  <img alt="Docker" src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white">
  <img alt="License" src="https://img.shields.io/badge/License-Educational-blue">
</p>

---

## Tổng quan

Hệ thống gồm:
- **Backend**: Node.js + Express + MongoDB, cung cấp REST API cho users, products, categories, orders, upload.
- **Frontend Customer**: React + Redux, trải nghiệm mua hàng (đăng ký/đăng nhập, giỏ hàng, đặt hàng, thanh toán).
- **Frontend Admin**: React + Redux, quản trị danh mục, sản phẩm, người dùng, đơn hàng.
- **Triển khai**: Docker Compose để chạy đồng thời customer, admin, backend và nginx reverse proxy.

Vai trò hỗ trợ:
- `admin`
- `customer`

---

## Tính năng chính

- Xác thực JWT cho API và phân quyền `admin`.
- Đăng ký, đăng nhập, cập nhật hồ sơ người dùng.
- Đăng nhập Google OAuth (endpoint có sẵn).
- Quản lý sản phẩm, danh mục (CRUD cho admin).
- Đánh giá sản phẩm (review) cho người dùng đã đăng nhập.
- Quản lý đơn hàng: tạo đơn, xem đơn, cập nhật trạng thái thanh toán/giao hàng.
- Tích hợp PayPal client ID endpoint.
- Upload hình ảnh sản phẩm lên Cloudinary (admin).

---

## Công nghệ sử dụng

### Backend
- Node.js, Express
- MongoDB, Mongoose
- JWT, bcryptjs
- express-async-handler, cors, express-fileupload
- Passport Google OAuth 2.0
- Cloudinary upload

### Frontend (Customer + Admin)
- React (Create React App)
- Redux, Redux Thunk
- react-router-dom
- axios
- react-toastify

### DevOps
- Docker, Docker Compose
- Nginx reverse proxy

---

## Cấu trúc thư mục

```text
Ecommerce/
├─ server/
│  ├─ config/                 # MongoDB, Passport config
│  ├─ Middleware/             # Auth middleware, error handler
│  ├─ Models/                 # Mongoose models
│  ├─ Routes/                 # API routes
│  ├─ data/                   # Dữ liệu seed mẫu
│  ├─ utils/                  # Helper (JWT token)
│  ├─ DataImport.js           # API import seed users/products
│  ├─ server.js               # Entry point backend
│  └─ dockerfile
├─ Frontend/
│  ├─ customer/               # React app cho khách hàng
│  └─ admin/                  # React app cho quản trị viên
├─ nginx.conf
├─ docker-compose.yaml
└─ README.md
```

---

## Kiến trúc hệ thống

```text
[ Customer React App ] ----\
                            \
[ Admin React App ] ---------> [ Nginx ] --> [ Express API ] --> [ MongoDB ]
                              (optional gateway)
```

Luồng chính:
- Frontend gọi API qua `/api/*`.
- Backend xử lý route/controller + middleware JWT.
- MongoDB lưu users/products/categories/orders.
- Admin có thêm quyền quản trị tài nguyên hệ thống.

---

## Yêu cầu môi trường

- Node.js LTS (khuyến nghị 16+ hoặc 18+)
- npm
- MongoDB (nếu chạy local không dùng Docker Compose)
- Docker Desktop (nếu chạy bằng Docker Compose)

---

## Cấu hình môi trường

### 1) Backend `.env`

Tạo file `server/.env`:

```env
MONGO_URL=mongodb://localhost:27017/ecommerce
JWT_SECRET=your_strong_secret
PAYPAL_CLIENT_ID=your_paypal_client_id
CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret
PORT=5000
```

> Lưu ý bảo mật: không commit secret thật lên GitHub.

### 2) Frontend Admin `.env` (tùy chọn)

Trong code hiện có file `Frontend/admin/.env`:

```env
REACT_APP_API_URL=http://localhost
```

Bạn có thể chỉnh lại theo domain API thật nếu cần.

### 3) Google OAuth (tùy chọn)

Hiện thông tin Google OAuth đang hard-code trong `server/config/PassPort.js`.  
Trước khi deploy thật, nên chuyển sang biến môi trường:
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_CALLBACK_URL`

---

## Chạy dự án (Local Development)

### Bước 1: Cài dependencies

```bash
cd server
npm install

cd ../Frontend/customer
npm install

cd ../admin
npm install
```

### Bước 2: Chạy backend

```bash
cd server
npm start
```

Backend chạy tại: `http://localhost:5000`

### Bước 3: Chạy frontend customer

```bash
cd Frontend/customer
npm start
```

Customer app chạy tại: `http://localhost:3000`

### Bước 4: Chạy frontend admin

```bash
cd Frontend/admin
npm start
```

Admin app chạy tại: `http://localhost:4000`

---

## Chạy bằng Docker Compose

Từ thư mục gốc project:

```bash
docker compose -f docker-compose.yaml up -d --build
```

Sau khi chạy:
- Customer: `http://localhost:3000`
- Admin: `http://localhost:4000`
- Backend API: `http://localhost:5000/api`
- Nginx gateway: `http://localhost`

Dừng hệ thống:

```bash
docker compose -f docker-compose.yaml down
```

---

## Seed dữ liệu mẫu

Backend có API import dữ liệu trong `server/DataImport.js`:

- `POST /api/import/user`
- `POST /api/import/products`

### Tài khoản test (sau khi import users)
- `admin@example.com` (admin)
- `user@example.com` (customer)

Mật khẩu mặc định: `123456`

---

## API chính

Base URL: `/api`

### Users
- `POST /users/login`
- `POST /users` (register)
- `GET /users/profile` (protect)
- `PUT /users/profile` (protect)
- `GET /users` (admin)
- `GET /users/google`
- `GET /users/google/callback`

### Products
- `GET /products`
- `GET /products/all` (admin)
- `GET /products/:id`
- `POST /products/:id/review` (protect)
- `POST /products` (admin)
- `PUT /products/:id` (admin)
- `DELETE /products/:id` (admin)

### Categories
- `GET /categories`
- `GET /categories/all` (admin)
- `GET /categories/:id` (admin)
- `POST /categories` (admin)
- `PUT /categories/:id` (admin)
- `DELETE /categories/:id` (admin)

### Orders
- `POST /orders` (protect)
- `GET /orders` (protect)
- `GET /orders/all` (admin)
- `GET /orders/:id` (protect)
- `PUT /orders/:id/pay` (protect)
- `PUT /orders/:id/delivered` (protect)

### Upload / Config
- `POST /upload` (admin)
- `POST /upload/destroy` (admin)
- `GET /config/paypal`

---

## Scripts hữu ích

### Backend (`server/package.json`)
- `npm start`: chạy server với nodemon
- `npm run server`: alias của `npm start`

### Frontend Customer (`Frontend/customer/package.json`)
- `npm start`: chạy dev server
- `npm run build`: build production
- `npm test`: chạy test

### Frontend Admin (`Frontend/admin/package.json`)
- `npm start`: chạy dev server ở port 4000
- `npm run build`: build production
- `npm test`: chạy test

---

## Roadmap

- [ ] Viết tài liệu API đầy đủ bằng Swagger/OpenAPI.
- [ ] Thêm test tự động cho backend routes và frontend flows.
- [ ] Chuẩn hóa cấu hình môi trường cho OAuth/Cloudinary (không hard-code).
- [ ] Bổ sung CI/CD (lint, test, build, deploy).
- [ ] Tăng cường bảo mật và logging cho production.
- [ ] Ảnh demo.
