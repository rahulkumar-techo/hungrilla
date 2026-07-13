# 🔐 Hungrilla — Demo Login Credentials

> **Android Developer ke liye testing credentials**
> Ye credentials backend start hone par automatically seed ho jaate hain.

---

## ✅ READY-TO-USE CREDENTIALS

### 👤 Admin Account
| Field | Value |
|---|---|
| **Username** | `admin` |
| **Password** | `admin123` |
| **Role** | `admin` |
| **Kya kar sakta hai** | Sab kuch — orders, users, restaurants, menu |

### 🚴 Delivery Partner Account
| Field | Value |
|---|---|
| **Username** | `delivery1` |
| **Password** | `delivery123` |
| **Role** | `delivery` |
| **Phone** | `9999999999` |
| **Kya kar sakta hai** | Orders accept karna, status update, GPS bhejne |

### 👥 Customer Account
> Customer ka koi pre-seeded account nahi hai.
> **Signup karo** ek naya account banane ke liye:

```
POST /api/auth/signup
{
  "name": "Test Customer",
  "username": "testcustomer1",
  "password": "test1234",
  "role": "customer",
  "phone": "9876543210"
}
```

---

## 📱 LOGIN API — Quick Reference

### Request
```
POST http://10.0.2.2:5000/api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}
```

### Response (200 OK)
```json
{
  "user": {
    "id": "admin-1",
    "name": "Admin",
    "username": "admin",
    "role": "admin",
    "phone": null,
    "currentLocation": null
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

> ✅ **Ye `token` save karo** — sab authenticated API calls mein chahiye:
> `Authorization: Bearer <token>`

---

## 🧪 DEMO TEST FLOW (Step by Step)

### Step 1 — Customer Flow Test
```
1. POST /api/auth/signup  → Naya customer account banao
2. POST /api/auth/login   → Login, token lo
3. GET  /api/menu         → Menu dekho (no auth)
4. POST /api/orders       → Order place karo (COD)
5. GET  /api/orders/user/:userId → Apna order dekho
```

### Step 2 — Delivery Flow Test
```
1. POST /api/auth/login   → username: delivery1, password: delivery123
2. GET  /api/orders       → Available orders dekho
3. PATCH /api/orders/:id/assign → Order accept karo
4. PATCH /api/orders/:id/status → { "status": "out_for_delivery" }
5. POST /api/orders/:id/delivery-verification/request → OTP generate karo
6. POST /api/orders/:id/delivery-verification/confirm → { "code": "OTP" }
```

### Step 3 — Health Check
```
GET http://10.0.2.2:5000/api/health
Response: { "ok": true }
```

---

## 🔄 TOKEN EXPIRY

| | Value |
|---|---|
| **Token Validity** | 7 days |
| **After expiry** | Re-login karna padega |
| **Refresh endpoint** | `POST /api/auth/refresh` *(future sprint)* |

---

## ⚠️ IMPORTANT NOTES

1. **Customer signup zaruri hai** — pre-made customer account nahi hai
2. **Admin se customer order nahi** — `expectedRole: "customer"` pass karo login mein
3. **Token securely store karo** — Android `EncryptedSharedPreferences` use karo
4. **Ye test credentials hain** — Production mein change hone chahiye

---

## 🌐 URL Reference

| Environment | API URL | WebSocket |
|---|---|---|
| Android Emulator | `http://10.0.2.2:5000/api` | `ws://10.0.2.2:5000` |
| Real Device (Same WiFi) | `http://192.168.X.X:5000/api` | `ws://192.168.X.X:5000` |
| Production | `https://yourdomain.com/api` | `wss://yourdomain.com` |

---

*Hungrilla Engineering — Internal Testing Document*
