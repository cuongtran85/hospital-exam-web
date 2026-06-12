import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
});

export const registerSchema = z.object({
  fullName: z.string().min(2, "Họ tên phải có ít nhất 2 ký tự"),
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
  confirmPassword: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
  departmentId: z.string().min(1, "Vui lòng chọn khoa/phòng"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Mật khẩu không khớp",
  path: ["confirmPassword"],
});

export const questionSchema = z.object({
  content: z.string().min(5, "Nội dung câu hỏi phải có ít nhất 5 ký tự"),
  type: z.enum(["checkbox", "essay"]),
  options: z.array(z.object({
    label: z.string().min(1, "Nhãn đáp án không được trống"),
    value: z.string(),
  })).optional(),
  correctAnswers: z.array(z.string()),
}).refine(
  (data) => {
    if (data.type === "checkbox") {
      return data.options && data.options.length >= 2 && data.correctAnswers.length >= 1;
    }
    return true;
  },
  {
    message: "Câu hỏi checkbox cần ít nhất 2 đáp án và chọn ít nhất 1 đáp án đúng",
    path: ["options"],
  }
);

export const examSchema = z.object({
  title: z.string().min(3, "Tiêu đề bộ đề phải có ít nhất 3 ký tự"),
  dateString: z.string().min(1, "Vui lòng chọn ngày"),
  targetType: z.enum(["all", "departments", "users"]),
  targetDepartments: z.array(z.string()).optional(),
  targetUsers: z.array(z.string()).optional(),
  questionIds: z.array(z.string()).min(1, "Phải chọn ít nhất 1 câu hỏi"),
});

export const userEditSchema = z.object({
  fullName: z.string().min(2, "Họ tên phải có ít nhất 2 ký tự"),
  departmentId: z.string().min(1, "Vui lòng chọn khoa/phòng"),
  role: z.enum(["admin", "user"]),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type QuestionInput = z.infer<typeof questionSchema>;
export type ExamInput = z.infer<typeof examSchema>;
export type UserEditInput = z.infer<typeof userEditSchema>;
