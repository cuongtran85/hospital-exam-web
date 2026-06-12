# Hệ Thống Thi Trắc Nghiệm Bệnh Viện

## Mục lục
- [Tổng quan](#tổng-quan)
- [Hướng dẫn cài đặt](#hướng-dẫn-cài-đặt)
- [Cấu hình Firebase](#cấu-hình-firebase)
- [Cấu trúc dữ liệu Firestore](#cấu-trúc-dữ-liệu-firestore)
- [Cấu trúc dự án](#cấu-trúc-dự-án)
- [Tính năng chính](#tính-năng-chính)
- [Đường dẫn trang](#đường-dẫn-trang)

---

## Tổng quan

Ứng dụng web quản lý và thi trắc nghiệm hàng ngày dành cho nhân viên y tế bệnh viện.

**Công nghệ sử dụng:**
- Next.js 14 (App Router)
- Firebase Authentication + Cloud Firestore
- Tailwind CSS + shadcn/ui
- React Hook Form + Zod
- Recharts (biểu đồ thống kê)

---

## Hướng dẫn cài đặt

### 1. Clone và cài đặt dependencies

```bash
cd e:/WebExams
npm install
```

### 2. Tạo project Firebase

1. Truy cập [Firebase Console](https://console.firebase.google.com/)
2. Tạo project mới
3. Bật **Authentication** → Enable **Email/Password**
4. Tạo **Cloud Firestore** Database (chế độ test)
5. Cài đặt rules Firestore:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### 3. Cấu hình biến môi trường

```bash
cp .env.local.example .env.local
```

Điền thông tin Firebase vào `.env.local`:

```
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
```

### 4. Chạy ứng dụng

```bash
npm run dev
```

Mở trình duyệt tại: `http://localhost:3000`

### 5. Tạo tài khoản Admin đầu tiên

1. Đăng ký tài khoản thông thường
2. Mở Firestore Console → Collection `users` → Tìm document của bạn
3. Sửa field `role` từ `"user"` thành `"admin"`

---

## Cấu trúc dữ liệu Firestore

### Collection: `departments`
| Field | Type | Mô tả |
|-------|------|-------|
| `name` | string | Tên khoa/phòng |
| `createdAt` | timestamp | Ngày tạo |

### Collection: `users`
| Field | Type | Mô tả |
|-------|------|-------|
| `email` | string | Email người dùng |
| `fullName` | string | Họ tên đầy đủ |
| `departmentId` | string | ID khoa/phòng |
| `departmentName` | string | Tên khoa (denormalized) |
| `role` | string | `"admin"` \| `"user"` |
| `createdAt` | timestamp | Ngày tạo |

### Collection: `questions`
| Field | Type | Mô tả |
|-------|------|-------|
| `content` | string | Nội dung câu hỏi |
| `type` | string | `"checkbox"` \| `"essay"` |
| `options` | array | Danh sách đáp án |
| `correctAnswers` | array | Index đáp án đúng |
| `createdAt` | timestamp | Ngày tạo |
| `createdBy` | string | UID người tạo |

### Collection: `exams`
| Field | Type | Mô tả |
|-------|------|-------|
| `title` | string | Tiêu đề bộ đề |
| `dateString` | string | Ngày thi (YYYY-MM-DD) |
| `status` | string | `"draft"` \| `"published"` |
| `targetType` | string | `"all"` \| `"departments"` \| `"users"` |
| `targetDepartments` | array | Danh sách departmentId |
| `targetUsers` | array | Danh sách UID |
| `questions` | array | Snapshot câu hỏi |
| `createdAt` | timestamp | Ngày tạo |

### Collection: `submissions`
| Field | Type | Mô tả |
|-------|------|-------|
| `examId` | string | ID bài thi |
| `examTitle` | string | Tiêu đề (denormalized) |
| `userId` | string | UID người nộp |
| `userEmail` | string | Email |
| `userFullName` | string | Họ tên |
| `departmentId` | string | ID khoa |
| `departmentName` | string | Tên khoa |
| `answers` | map | Câu trả lời |
| `score` | number | Số câu đúng |
| `totalMultiChoice` | number | Tổng câu trắc nghiệm |
| `submittedAt` | timestamp | Thời gian nộp |

---

## Cấu trúc dự án

```
e:/WebExams/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   ├── register/
│   │   └── forgot-password/
│   ├── (user)/
│   │   └── dashboard/
│   │       ├── exam/
│   │       └── result/
│   ├── (admin)/
│   │   └── admin/
│   │       ├── users/
│   │       ├── questions/
│   │       ├── exams/
│   │       ├── results/
│   │       └── departments/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── layout/
│   │   ├── auth-loader.tsx
│   │   └── user-nav.tsx
│   └── ui/
│       ├── button.tsx
│       ├── card.tsx
│       ├── checkbox.tsx
│       ├── dialog.tsx
│       ├── input.tsx
│       ├── label.tsx
│       ├── textarea.tsx
│       ├── select.tsx
│       ├── tabs.tsx
│       ├── table.tsx
│       ├── progress.tsx
│       ├── toast.tsx
│       ├── toaster.tsx
│       ├── alert-dialog.tsx
│       ├── alert.tsx
│       ├── badge.tsx
│       ├── avatar.tsx
│       ├── skeleton.tsx
│       ├── dropdown-menu.tsx
│       └── separator.tsx
├── contexts/
│   └── auth-context.tsx
├── hooks/
│   └── use-toast.ts
├── lib/
│   ├── firebase/
│   │   ├── config.ts
│   │   ├── auth.ts
│   │   └── firestore.ts
│   ├── utils.ts
│   └── validations.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── .env.local.example
```

---

## Tính năng chính

### Người dùng (Nhân viên / Y bác sĩ)
- **Dashboard**: Xem bộ đề hôm nay, trạng thái nộp bài
- **Làm bài thi**: Trả lời trắc nghiệm (checkbox) và tự luận
- **Xem kết quả**: Biết điểm số, đáp án đúng/sai ngay sau khi nộp

### Quản trị viên
- **Tổng quan**: Thống kê số người dùng, câu hỏi, bộ đề, lượt nộp
- **Quản lý Khoa/Phòng**: Thêm, xóa khoa/phòng
- **Quản lý Người dùng**: Xem, sửa, xóa tài khoản; phân quyền admin/user
- **Quản lý Câu hỏi**: Tạo câu trắc nghiệm (chọn đáp án đúng) và tự luận
- **Quản lý Bộ đề**: Tạo bộ đề, chọn câu hỏi, gán đối tượng (tất cả/theo khoa/theo người), công bố bài thi
- **Kết quả & Thống kê**:
  - Danh sách người đã nộp và điểm số
  - Xem chi tiết từng bài nộp (với nút **Quay lại** và **Thoát**)
  - Biểu đồ cột thống kê tỷ lệ đúng theo khoa/phòng

---

## Đường dẫn trang

| Trang | Đường dẫn | Vai trò |
|-------|-----------|---------|
| Trang chủ | `/` | Redirect → /login |
| Đăng nhập | `/login` | Công khai |
| Đăng ký | `/register` | Công khai |
| Quên mật khẩu | `/forgot-password` | Công khai |
| Dashboard | `/dashboard` | User |
| Làm bài thi | `/dashboard/exam` | User |
| Kết quả của tôi | `/dashboard/result` | User |
| Trang quản trị | `/admin` | Admin |
| Quản lý người dùng | `/admin/users` | Admin |
| Quản lý câu hỏi | `/admin/questions` | Admin |
| Quản lý bộ đề | `/admin/exams` | Admin |
| Kết quả & Thống kê | `/admin/results` | Admin |
| Quản lý khoa/phòng | `/admin/departments` | Admin |
