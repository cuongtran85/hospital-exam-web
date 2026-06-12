import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : (date as Date);
  return d.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : (date as Date);
  return d.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function calculateScore(
  answers: Record<string, { selectedOptions: string[]; essayText: string }>,
  questions: { questionId: string; type: string; correctAnswers: string[] }[]
): { score: number; totalMultiChoice: number } {
  let score = 0;
  let totalMultiChoice = 0;

  for (const q of questions) {
    if (q.type === "checkbox") {
      totalMultiChoice += 1;
      const userAnswer = answers[q.questionId]?.selectedOptions ?? [];
      const correct = q.correctAnswers;

      if (
        userAnswer.length === correct.length &&
        userAnswer.every((v) => correct.includes(v))
      ) {
        score += 1;
      }
    }
  }

  return { score, totalMultiChoice };
}

export function getFirebaseErrorMessage(code: string): string {
  const messages: Record<string, string> = {
    "auth/email-already-in-use": "Email này đã được đăng ký.",
    "auth/invalid-email": "Địa chỉ email không hợp lệ.",
    "auth/weak-password": "Mật khẩu phải có ít nhất 6 ký tự.",
    "auth/user-not-found": "Không tìm thấy tài khoản với email này.",
    "auth/wrong-password": "Mật khẩu không đúng.",
    "auth/invalid-credential": "Email hoặc mật khẩu không đúng.",
    "auth/too-many-requests": "Quá nhiều yêu cầu. Vui lòng thử lại sau.",
    "auth/network-request-failed": "Lỗi kết nối mạng. Vui lòng kiểm tra internet.",
  };
  return messages[code] || "Đã xảy ra lỗi. Vui lòng thử lại.";
}

export function getTodayString(): string {
  return new Date().toISOString().split("T")[0];
}
