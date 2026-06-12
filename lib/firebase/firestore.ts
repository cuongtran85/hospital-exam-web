import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
  arrayUnion,
} from "firebase/firestore";
import { db } from "./config";

// ─── Types ───────────────────────────────────────────────────────────────────

export type UserRole = "admin" | "user";
export type QuestionType = "checkbox" | "essay";
export type ExamStatus = "draft" | "published";
export type TargetType = "all" | "departments" | "users";

export interface Department {
  id: string;
  name: string;
  createdAt: Timestamp | Date | null;
}

export interface UserRecord {
  id: string;
  email: string;
  fullName: string;
  departmentId: string;
  departmentName: string;
  role: UserRole;
  createdAt: Timestamp | Date | null;
}

export interface QuestionOption {
  label: string;
  value: string;
}

export interface Question {
  id: string;
  content: string;
  type: QuestionType;
  options: QuestionOption[];
  correctAnswers: string[];
  createdAt: Timestamp | Date | null;
  createdBy: string;
}

export interface ExamQuestionSnapshot {
  questionId: string;
  content: string;
  type: QuestionType;
  options: QuestionOption[];
  correctAnswers: string[];
}

export interface Exam {
  id: string;
  title: string;
  dateString: string;
  status: ExamStatus;
  targetType: TargetType;
  targetDepartments: string[];
  targetUsers: string[];
  questions: ExamQuestionSnapshot[];
  createdAt: Timestamp | Date | null;
}

export interface AnswerData {
  selectedOptions: string[];
  essayText: string;
}

export interface Submission {
  id: string;
  examId: string;
  examTitle: string;
  userId: string;
  userEmail: string;
  userFullName: string;
  departmentId: string;
  departmentName: string;
  answers: Record<string, AnswerData>;
  score: number;
  totalMultiChoice: number;
  submittedAt: Timestamp | Date | null;
}

// ─── Departments ─────────────────────────────────────────────────────────────

export async function getDepartments(): Promise<Department[]> {
  const snap = await getDocs(collection(db, "departments"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Department));
}

export async function getDepartmentById(id: string): Promise<Department | null> {
  const d = await getDoc(doc(db, "departments", id));
  return d.exists() ? ({ id: d.id, ...d.data() } as Department) : null;
}

export async function createDepartment(name: string): Promise<string> {
  const ref = await addDoc(collection(db, "departments"), {
    name,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

// ─── Users ────────────────────────────────────────────────────────────────────

export async function getUserById(uid: string): Promise<UserRecord | null> {
  const d = await getDoc(doc(db, "users", uid));
  return d.exists() ? ({ id: d.id, ...d.data() } as UserRecord) : null;
}

export async function getUsers(): Promise<UserRecord[]> {
  const snap = await getDocs(collection(db, "users"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as UserRecord));
}

export async function updateUser(uid: string, data: Partial<UserRecord>): Promise<void> {
  await updateDoc(doc(db, "users", uid), data);
}

export async function deleteUser(uid: string): Promise<void> {
  await deleteDoc(doc(db, "users", uid));
}

// ─── Questions ────────────────────────────────────────────────────────────────

export async function getQuestions(): Promise<Question[]> {
  const snap = await getDocs(
    query(collection(db, "questions"), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Question));
}

export async function createQuestion(data: Omit<Question, "id" | "createdAt">): Promise<string> {
  const ref = await addDoc(collection(db, "questions"), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateQuestion(id: string, data: Partial<Question>): Promise<void> {
  await updateDoc(doc(db, "questions", id), data);
}

export async function deleteQuestion(id: string): Promise<void> {
  await deleteDoc(doc(db, "questions", id));
}

// ─── Exams ────────────────────────────────────────────────────────────────────

export async function getExams(): Promise<Exam[]> {
  const snap = await getDocs(
    query(collection(db, "exams"), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Exam));
}

export async function getExamById(id: string): Promise<Exam | null> {
  const d = await getDoc(doc(db, "exams", id));
  return d.exists() ? ({ id: d.id, ...d.data() } as Exam) : null;
}

export async function getPublishedExamForToday(): Promise<Exam | null> {
  const today = new Date().toISOString().split("T")[0];
  const snap = await getDocs(
    query(
      collection(db, "exams"),
      where("dateString", "==", today),
      where("status", "==", "published")
    )
  );
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() } as Exam;
}

export async function createExam(data: Omit<Exam, "id" | "createdAt">): Promise<string> {
  const ref = await addDoc(collection(db, "exams"), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function publishExam(id: string): Promise<void> {
  await updateDoc(doc(db, "exams", id), { status: "published" });
}

export async function unpublishExam(id: string): Promise<void> {
  await updateDoc(doc(db, "exams", id), { status: "draft" });
}

export async function deleteExam(id: string): Promise<void> {
  await deleteDoc(doc(db, "exams", id));
}

// ─── Submissions ─────────────────────────────────────────────────────────────

export async function getSubmission(examId: string, userId: string): Promise<Submission | null> {
  const snap = await getDocs(
    query(
      collection(db, "submissions"),
      where("examId", "==", examId),
      where("userId", "==", userId)
    )
  );
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() } as Submission;
}

export async function getSubmissionById(id: string): Promise<Submission | null> {
  const d = await getDoc(doc(db, "submissions", id));
  return d.exists() ? ({ id: d.id, ...d.data() } as Submission) : null;
}

export async function getSubmissionsByExam(examId: string): Promise<Submission[]> {
  const snap = await getDocs(
    query(
      collection(db, "submissions"),
      where("examId", "==", examId),
      orderBy("submittedAt", "desc")
    )
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Submission));
}

export async function createSubmission(
  data: Omit<Submission, "id" | "submittedAt">
): Promise<string> {
  const ref = await addDoc(collection(db, "submissions"), {
    ...data,
    submittedAt: serverTimestamp(),
  });
  return ref.id;
}

// ─── Statistics ───────────────────────────────────────────────────────────────

export async function getDepartmentStats(examId: string): Promise<
  {
    departmentId: string;
    departmentName: string;
    totalSubmissions: number;
    totalScore: number;
    totalMultiChoice: number;
    avgScore: number;
  }[]
> {
  const submissions = await getSubmissionsByExam(examId);
  const map: Record<
    string,
    {
      departmentName: string;
      totalSubmissions: number;
      totalScore: number;
      totalMultiChoice: number;
    }
  > = {};

  for (const s of submissions) {
    if (!map[s.departmentId]) {
      map[s.departmentId] = {
        departmentName: s.departmentName,
        totalSubmissions: 0,
        totalScore: 0,
        totalMultiChoice: 0,
      };
    }
    map[s.departmentId].totalSubmissions += 1;
    map[s.departmentId].totalScore += s.score;
    map[s.departmentId].totalMultiChoice += s.totalMultiChoice;
  }

  return Object.entries(map).map(([departmentId, v]) => ({
    departmentId,
    departmentName: v.departmentName,
    totalSubmissions: v.totalSubmissions,
    totalScore: v.totalScore,
    totalMultiChoice: v.totalMultiChoice,
    avgScore: v.totalMultiChoice > 0 ? (v.totalScore / v.totalMultiChoice) * 100 : 0,
  }));
}
